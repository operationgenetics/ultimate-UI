import type { Address, Hex, Log, PublicClient } from "viem";
import { getServerClient } from "./chain";
import { getDb, getMeta, setMeta } from "./db";
import { CONTRACT_LIST, contractKeyByAddress, type ContractKey } from "./contracts";
import { decodeLog } from "./abi-utils";
import { decodeGovernanceLog } from "./governance";

/**
 * Event indexer: pulls every log emitted by the 11 contracts, decodes it with
 * the recovered ABIs and stores it in SQLite.
 *
 * It is safe to call from anywhere (API routes, a cron, or `pnpm indexer`):
 * concurrent callers share a single in-flight pass.
 */

/** Verified with archive eth_getCode: no contract had code at block 534,500,000,
 * and the earliest known deployment is ~534.6M (OBS initial mint 534,631,598). */
export const START_BLOCK = 534_500_000n;
const DEFAULT_CHUNK = 20_000n;
/** Blocks rewound when the indexed tip hash no longer matches the chain. */
const REORG_REWIND = 128n;

export const ADDRESSES = CONTRACT_LIST.map((c) => c.address) as Address[];

export interface SyncResult {
  from: bigint;
  to: bigint;
  scanned: number;
  logs: number;
  cursor: bigint;
  latest: bigint;
  durationMs: number;
}

export interface SyncOpts {
  /** eth_getLogs window size (bisected automatically when the RPC refuses). */
  chunk?: bigint;
  /** Hard cap on blocks scanned in one pass; 0 = unlimited (backfill script). */
  maxBlocks?: bigint;
}

let inFlight: Promise<SyncResult> | null = null;

export function sync(opts: SyncOpts = {}): Promise<SyncResult> {
  if (inFlight) return inFlight;
  inFlight = runSync(opts).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

/** Delete everything indexed above a block (used by the reorg guard). */
function purgeAbove(block: bigint) {
  const db = getDb();
  const n = Number(block);
  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM events WHERE block_number > ?").run(n);
    db.prepare("DELETE FROM transfers WHERE block_number > ?").run(n);
    db.prepare("DELETE FROM votes WHERE block_number > ?").run(n);
    db.prepare("DELETE FROM proposals WHERE created_block > ?").run(n);
    db.prepare("DELETE FROM blocks WHERE number > ?").run(n);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** Stable fingerprint of the contract address set this DB was built for. */
function contractSetId(): string {
  return ADDRESSES.map((a) => a.toLowerCase()).sort().join(",");
}

/** Wipe every indexed row and restart from START_BLOCK (fresh-DB equivalent). */
function purgeAll() {
  const db = getDb();
  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM events");
    db.exec("DELETE FROM transfers");
    db.exec("DELETE FROM votes");
    db.exec("DELETE FROM proposals");
    db.exec("DELETE FROM blocks");
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  setMeta("skippedRanges", "[]");
}

async function runSync({ chunk = DEFAULT_CHUNK, maxBlocks = 200_000n }: SyncOpts = {}): Promise<SyncResult> {
  const started = Date.now();
  const client = getServerClient();
  const latest = await client.getBlockNumber();

  const cursorRaw = getMeta("cursor");
  let cursor = cursorRaw ? BigInt(cursorRaw) : START_BLOCK - 1n;
  if (cursor > latest) cursor = latest;

  // Address-set change (e.g. pointing the UI at a redeployment): the global
  // cursor may already sit past the new contracts' first events, so a plain
  // incremental pass would silently skip their early history. Detect the
  // change and rebuild from START_BLOCK instead. Legacy DBs written before
  // set tracking are detected by rows naming foreign addresses.
  const setId = contractSetId();
  const storedSet = getMeta("contractSet");
  let staleSet = storedSet !== null && storedSet !== setId;
  if (!staleSet && storedSet === null && cursorRaw) {
    const placeholders = ADDRESSES.map(() => "?").join(",");
    const foreign = getDb()
      .prepare(`SELECT 1 FROM events WHERE lower(address) NOT IN (${placeholders}) LIMIT 1`)
      .get(...ADDRESSES.map((a) => a.toLowerCase())) as { 1: number } | undefined;
    staleSet = !!foreign;
  }
  if (staleSet) {
    purgeAll();
    cursor = START_BLOCK - 1n;
    setMeta("cursor", cursor.toString());
    console.warn("[indexer] contract address set changed; purged index and rescanning from", START_BLOCK.toString());
  }
  setMeta("contractSet", setId);

  // Reorg guard: compare the stored tip hash with the canonical chain. Rare on
  // Arbitrum, but possible before L1 finality; rewind a small window and re-scan.
  if (cursorRaw && cursor >= START_BLOCK) {
    const stored = getDb()
      .prepare("SELECT hash FROM blocks WHERE number = ?")
      .get(Number(cursor)) as { hash: string | null } | undefined;
    if (stored?.hash) {
      try {
        const canonical = await client.getBlock({ blockNumber: cursor });
        if (canonical.hash && canonical.hash.toLowerCase() !== stored.hash.toLowerCase()) {
          const floor = START_BLOCK - 1n;
          const rewind = cursor - REORG_REWIND < floor ? floor : cursor - REORG_REWIND;
          purgeAbove(rewind);
          cursor = rewind;
          setMeta("cursor", cursor.toString());
          setMeta("lastReorgAt", Date.now().toString());
          console.warn(`[indexer] reorg detected at ${cursorRaw}; rewound to ${rewind}`);
        }
      } catch {
        /* hash check is best-effort */
      }
    }
  }

  let scanned = 0;
  let inserted = 0;

  while (cursor < latest && (maxBlocks <= 0n || BigInt(scanned) < maxBlocks)) {
    const from = cursor + 1n;
    let to = from + chunk - 1n;
    if (to > latest) to = latest;
    if (maxBlocks > 0n && to - from + 1n > maxBlocks - BigInt(scanned)) {
      to = from + (maxBlocks - BigInt(scanned)) - 1n;
    }

    const logs = await fetchLogs(from, to);
    inserted += await ingest(logs);
    scanned += Number(to - from) + 1;
    cursor = to;
    setMeta("cursor", cursor.toString());
  }

  setMeta("lastSyncAt", Date.now().toString());
  setMeta("lastSyncBlock", cursor.toString());

  return {
    from: START_BLOCK,
    to: cursor,
    scanned,
    logs: inserted,
    cursor,
    latest,
    durationMs: Date.now() - started,
  };
}

/** Record a range the RPC would not return, so gaps are visible instead of silent. */
function recordSkippedRange(from: bigint, to: bigint) {
  try {
    const raw = getMeta("skippedRanges");
    const list = raw ? (JSON.parse(raw) as Array<[string, string]>) : [];
    list.push([from.toString(), to.toString()]);
    setMeta("skippedRanges", JSON.stringify(list.slice(-100)));
    console.warn(`[indexer] skipped oversized log range ${from}-${to}`);
  } catch {
    /* meta write is best-effort */
  }
}

/**
 * eth_getLogs rejects oversized ranges / result sets — bisect until it fits.
 *
 * The public RPC does not accept an array of addresses (it silently drops
 * logs), so each contract address is queried separately and the results are
 * merged and de-duplicated.
 */
async function fetchLogs(from: bigint, to: bigint): Promise<Log[]> {
  const client = getServerClient();
  const logs: Log[] = [];
  for (const addr of ADDRESSES) {
    try {
      const batch = (await client.getLogs({
        address: addr,
        fromBlock: from,
        toBlock: to,
      })) as Log[];
      logs.push(...batch);
    } catch (e) {
      const msg = String((e as Error).message ?? e);
      if (!/exceeds limit|spans \d+ blocks|query returned more than|limit of \d+/i.test(msg)) throw e;
      if (from === to) {
        recordSkippedRange(from, to);
        continue;
      }
      const mid = from + (to - from) / 2n;
      logs.push(...(await fetchLogsForAddress(client, addr, from, mid)));
      logs.push(...(await fetchLogsForAddress(client, addr, mid + 1n, to)));
    }
  }
  return dedupeLogs(logs);
}

async function fetchLogsForAddress(client: PublicClient, addr: Address, from: bigint, to: bigint): Promise<Log[]> {
  try {
    return (await client.getLogs({
      address: addr,
      fromBlock: from,
      toBlock: to,
    })) as Log[];
  } catch (e) {
    const msg = String((e as Error).message ?? e);
    if (!/exceeds limit|spans \d+ blocks|query returned more than|limit of \d+/i.test(msg)) throw e;
    if (from === to) {
      recordSkippedRange(from, to);
      return [];
    }
    const mid = from + (to - from) / 2n;
    return [
      ...(await fetchLogsForAddress(client, addr, from, mid)),
      ...(await fetchLogsForAddress(client, addr, mid + 1n, to)),
    ];
  }
}

function dedupeLogs(logs: Log[]): Log[] {
  const seen = new Set<string>();
  return logs.filter((l) => {
    const key = `${l.address}:${l.blockNumber}:${l.transactionHash}:${l.logIndex}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function jsonSafe(v: unknown): string {
  return JSON.stringify(v, (_, x) => (typeof x === "bigint" ? x.toString() : x));
}

async function ingest(logs: Log[]): Promise<number> {
  if (!logs.length) return 0;
  const db = getDb();

  const insertEvent = db.prepare(`
    INSERT OR IGNORE INTO events
      (contract, name, topic0, tx_hash, block_number, log_index, address, args)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertTransfer = db.prepare(`
    INSERT OR IGNORE INTO transfers
      (token, from_addr, to_addr, value, tx_hash, block_number, log_index)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertProposal = db.prepare(`
    INSERT OR IGNORE INTO proposals
      (contract, proposal_id, proposer, created_block, created_tx, created_at, description, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'open')
  `);
  const insertVote = db.prepare(`
    INSERT OR IGNORE INTO votes
      (contract, proposal_id, voter, support, weight, tx_hash, block_number, log_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertBlock = db.prepare(
    "INSERT OR IGNORE INTO blocks (number, hash, timestamp) VALUES (?, ?, ?)",
  );

  // distinct blocks -> timestamps + hashes (relative times and the reorg guard)
  const blocks = [...new Set(logs.map((l) => Number(l.blockNumber)))].sort((a, b) => a - b);
  const timestamps = new Map<number, number>();
  const hashes = new Map<number, string>();
  const client = getServerClient();
  await Promise.all(
    blocks.slice(0, 64).map(async (b) => {
      try {
        const blk = await client.getBlock({ blockNumber: BigInt(b) });
        timestamps.set(b, Number(blk.timestamp) * 1000);
        if (blk.hash) hashes.set(b, blk.hash);
      } catch {
        /* block fetch is best-effort */
      }
    }),
  );

  let inserted = 0;
  db.exec("BEGIN");
  try {
    for (const log of logs) {
      // Isolate each log: one poison entry must not stall the whole cursor.
      try {
        const decoded = decodeLog(log);
        // Topic-based governance decode works even when the ABI lacks the
        // event or its inputs (see src/lib/governance.ts).
        const logContract = contractKeyByAddress(String(log.address));
        const gov = logContract ? decodeGovernanceLog(log, logContract) : null;
        if (!decoded && !gov) continue;

        if (decoded) {
          const res = insertEvent.run(
            decoded.contract,
            decoded.name,
            decoded.topic0,
            decoded.transactionHash,
            Number(decoded.blockNumber),
            decoded.logIndex,
            decoded.address,
            jsonSafe(decoded.args),
          );
          inserted += Number(res.changes);

          if (decoded.name === "Transfer" && decoded.contract === "obs") {
            insertTransfer.run(
              "obs",
              String(decoded.args.from ?? ""),
              String(decoded.args.to ?? ""),
              String(decoded.args.value ?? "0"),
              decoded.transactionHash,
              Number(decoded.blockNumber),
              decoded.logIndex,
            );
          }
        } else if (gov) {
          // Governance log the ABI cannot decode: still record it in the feed.
          const contract = contractKeyByAddress(String(log.address)) ?? "unknown";
          const res = insertEvent.run(
            contract,
            `Event_${gov.topic0.slice(2)}`,
            gov.topic0,
            log.transactionHash,
            Number(log.blockNumber),
            log.logIndex,
            String(log.address),
            jsonSafe(gov.args),
          );
          inserted += Number(res.changes);
        }

        if (gov?.kind === "proposal") {
          insertProposal.run(
            contractKeyByAddress(String(log.address)) ?? "unknown",
            gov.proposalId,
            gov.proposer,
            Number(log.blockNumber),
            log.transactionHash,
            timestamps.get(Number(log.blockNumber)) ?? null,
            null,
          );
        } else if (decoded) {
          const proposalId = firstOf(decoded.args, ["proposalId", "id", "proposal", "_proposalId"]);
          if (proposalId !== undefined && /Proposal(Created|Initialized|Queued)/.test(decoded.name)) {
            const proposer = firstOf(decoded.args, ["proposer", "sender", "creator", "owner"]);
            const description = firstOf(decoded.args, ["description", "metadata", "reason", "title"]);
            insertProposal.run(
              decoded.contract,
              String(proposalId),
              proposer ? String(proposer) : null,
              Number(decoded.blockNumber),
              decoded.transactionHash,
              timestamps.get(Number(decoded.blockNumber)) ?? null,
              description ? String(description) : null,
            );
          }
        }

        if (gov?.kind === "vote") {
          insertVote.run(
            contractKeyByAddress(String(log.address)) ?? "unknown",
            gov.proposalId,
            gov.voter,
            gov.support,
            gov.weight,
            log.transactionHash,
            Number(log.blockNumber),
            log.logIndex,
          );
        } else if (decoded) {
          const proposalId = firstOf(decoded.args, ["proposalId", "id", "proposal", "_proposalId"]);
          if (/^Voted$|VoteCast|ProposalVoted/.test(decoded.name) && proposalId !== undefined) {
            const voter = firstOf(decoded.args, ["voter", "sender", "account", "member"]);
            const support = firstOf(decoded.args, ["support", "approved", "for", "direction", "approve"]);
            const weight = firstOf(decoded.args, ["weight", "votes", "votingPower", "amount"]);
            insertVote.run(
              decoded.contract,
              String(proposalId),
              voter ? String(voter) : null,
              support === undefined ? null : String(support),
              weight === undefined ? null : String(weight),
              decoded.transactionHash,
              Number(decoded.blockNumber),
              decoded.logIndex,
            );
          }
        }
      } catch (e) {
        console.warn(
          `[indexer] skipped log ${log.transactionHash ?? "?"}#${log.logIndex ?? "?"}:`,
          String((e as Error).message ?? e).slice(0, 200),
        );
      }
    }
    for (const [number, ts] of timestamps) {
      insertBlock.run(number, hashes.get(number) ?? null, ts);
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }

  return inserted;
}

function firstOf(args: Record<string, unknown>, names: string[]): unknown {
  for (const n of names) if (args[n] !== undefined) return args[n];
  return undefined;
}

/** Indexer status for the dashboard. */
export function indexerStatus() {
  const db = getDb();
  const events = (db.prepare("SELECT COUNT(*) AS n FROM events").get() as { n: number }).n;
  const transfers = (db.prepare("SELECT COUNT(*) AS n FROM transfers").get() as { n: number }).n;
  const proposals = (db.prepare("SELECT COUNT(*) AS n FROM proposals").get() as { n: number }).n;
  const votes = (db.prepare("SELECT COUNT(*) AS n FROM votes").get() as { n: number }).n;
  const cursor = getMeta("cursor");
  const lastSyncAt = getMeta("lastSyncAt");
  const lastEvent = db
    .prepare(
      "SELECT contract, name, block_number, tx_hash, args FROM events ORDER BY block_number DESC, log_index DESC LIMIT 1",
    )
    .get() as
    | { contract: string; name: string; block_number: number; tx_hash: string; args: string }
    | undefined;

  return {
    cursor: cursor ? Number(cursor) : null,
    lastSyncAt: lastSyncAt ? Number(lastSyncAt) : null,
    counts: { events, transfers, proposals, votes },
    lastEvent: lastEvent
      ? { ...lastEvent, args: JSON.parse(lastEvent.args) as unknown }
      : null,
    contracts: CONTRACT_LIST.length,
  };
}

/**
 * If the store is stale, run a BOUNDED sync pass — used by API routes so the
 * UI is always fresh without a request ever waiting for a full backfill.
 * Routes call `await connection()` first, so this never runs during prerender.
 * Initial backfill belongs to `pnpm indexer` (scripts/indexer.ts) or a cron.
 */
export async function ensureFresh(maxAgeMs = 15_000, maxBlocks = 100_000n): Promise<void> {
  const last = getMeta("lastSyncAt");
  if (last && Date.now() - Number(last) < maxAgeMs) return;
  try {
    await sync({ chunk: 20_000n, maxBlocks });
  } catch (e) {
    console.error("[indexer] sync failed:", e);
  }
}

export const contractKeys = CONTRACT_LIST.map((c) => c.key as ContractKey);
export type { Hex };
