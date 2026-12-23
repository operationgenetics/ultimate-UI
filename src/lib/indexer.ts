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
  setMeta("tipHash", "");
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
  // The tip hash is persisted every pass (below), because the blocks table only
  // has rows for log-bearing blocks and the tip usually emits no log.
  if (cursorRaw && cursor >= START_BLOCK) {
    const storedTip = getMeta("tipHash");
    const storedRow = storedTip
      ? { hash: storedTip }
      : (getDb()
          .prepare("SELECT hash FROM blocks WHERE number = ?")
          .get(Number(cursor)) as { hash: string | null } | undefined);
    if (storedRow?.hash) {
      try {
        const canonical = await client.getBlock({ blockNumber: cursor });
        if (canonical.hash && canonical.hash.toLowerCase() !== storedRow.hash.toLowerCase()) {
          const floor = START_BLOCK - 1n;
          const rewind = cursor - REORG_REWIND < floor ? floor : cursor - REORG_REWIND;
          purgeAbove(rewind);
          cursor = rewind;
          setMeta("cursor", cursor.toString());
          setMeta("tipHash", "");
          setMeta("lastReorgAt", Date.now().toString());
          console.warn(`[indexer] reorg detected at ${cursorRaw}; rewound to ${rewind}`);
        }
      } catch {
        /* hash check is best-effort */
      }
    }
  }

  // One-time status rebuild from already-indexed lifecycle events, then retry
  // any ranges a previous pass could not fetch before scanning forward.
  reconcileProposalStatuses();
  await replaySkippedRanges();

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
  setMeta("chainHead", latest.toString());
  // Canonical hash of the new tip for the next pass's reorg guard.
  if (cursor >= START_BLOCK) {
    try {
      const tip = await client.getBlock({ blockNumber: cursor });
      if (tip.hash) setMeta("tipHash", tip.hash);
    } catch {
      /* best-effort: the blocks-table fallback still covers log-bearing blocks */
    }
  }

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

/** Record a range the RPC would not return, so gaps are visible and replayable. */
function recordSkippedRange(from: bigint, to: bigint) {
  const list = readSkippedRanges();
  const pair: [string, string] = [from.toString(), to.toString()];
  if (!list.some(([f, t]) => f === pair[0] && t === pair[1])) list.push(pair);
  setMeta("skippedRanges", JSON.stringify(list.slice(-100)));
  console.warn(`[indexer] skipped oversized log range ${from}-${to}`);
}

/**
 * Gaps recorded by recordSkippedRange. A corrupt meta value is reset instead of
 * being silently kept as an unparseable string (which used to lose every gap).
 */
export function readSkippedRanges(): Array<[string, string]> {
  const raw = getMeta("skippedRanges");
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("not an array");
    return parsed.filter(
      (x): x is [string, string] =>
        Array.isArray(x) &&
        x.length === 2 &&
        /^\d+$/.test(String(x[0])) &&
        /^\d+$/.test(String(x[1])),
    );
  } catch {
    setMeta("skippedRanges", "[]");
    return [];
  }
}

/** Attempts per pass, so a permanently refused range cannot make every pass slow. */
const MAX_GAP_REPLAY = 20;

/**
 * Replay recorded gaps before scanning forward. The cursor still advances past
 * a refused range in the pass that hit it, but the range is retried on every
 * later pass until the RPC serves it, so a gap is never permanent event loss.
 */
async function replaySkippedRanges(): Promise<void> {
  const ranges = readSkippedRanges();
  if (!ranges.length) return;
  const remaining: Array<[string, string]> = [];
  let attempted = 0;
  for (const [fromRaw, toRaw] of ranges) {
    if (attempted >= MAX_GAP_REPLAY) {
      remaining.push([fromRaw, toRaw]);
      continue;
    }
    attempted++;
    const from = BigInt(fromRaw);
    const to = BigInt(toRaw);
    try {
      const logs = await fetchLogs(from, to);
      const inserted = await ingest(logs);
      console.info(`[indexer] replayed skipped range ${fromRaw}-${toRaw}: ${logs.length} logs, ${inserted} rows`);
    } catch (e) {
      remaining.push([fromRaw, toRaw]);
      console.warn(
        `[indexer] skipped-range replay failed ${fromRaw}-${toRaw}:`,
        String((e as Error).message ?? e).slice(0, 200),
      );
    }
  }
  setMeta("skippedRanges", JSON.stringify(remaining));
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

export async function ingest(
  logs: Log[],
  client: Pick<PublicClient, "getBlock"> = getServerClient(),
): Promise<number> {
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
    INSERT INTO proposals
      (contract, proposal_id, proposer, created_block, created_tx, created_at, description, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'open')
    ON CONFLICT(contract, proposal_id) DO UPDATE SET
      description = COALESCE(proposals.description, excluded.description),
      proposer    = COALESCE(proposals.proposer, excluded.proposer),
      created_at  = COALESCE(proposals.created_at, excluded.created_at)
  `);
  const insertVote = db.prepare(`
    INSERT OR IGNORE INTO votes
      (contract, proposal_id, voter, support, weight, tx_hash, block_number, log_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertBlock = db.prepare(
    "INSERT OR IGNORE INTO blocks (number, hash, timestamp) VALUES (?, ?, ?)",
  );
  // Status lifecycle: terminal governance events move a proposal off 'open'.
  // status_block guards against out-of-order logs overwriting a newer state
  // with an older one (logs from different contracts are concatenated, not
  // globally sorted).
  const updateProposalStatus = db.prepare(`
    UPDATE proposals SET status = ?, status_block = ?
     WHERE contract = ? AND proposal_id = ? AND status_block <= ?
  `);

  // distinct blocks -> timestamps + hashes (relative times and the reorg guard)
  const blocks = [...new Set(logs.map((l) => Number(l.blockNumber)))].sort((a, b) => a - b);
  const timestamps = new Map<number, number>();
  const hashes = new Map<number, string>();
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
        // Transfer is decoded from the raw log shape, not the recovered ABI:
        // the ABI can mark from/to non-indexed (or lose their names) while the
        // real chain log indexes them in topics.
        const transfer =
          logContract === "obs" &&
          (log.topics?.[0] ?? "").toLowerCase() === TRANSFER_TOPIC
            ? decodeTransfer(log)
            : null;
        if (!decoded && !gov && !transfer) continue;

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
        } else if (transfer) {
          // Canonical Transfer the recovered ABI failed to decode: keep it in
          // the feed with the values decoded from the raw log.
          const res = insertEvent.run(
            "obs",
            "Transfer",
            TRANSFER_TOPIC,
            log.transactionHash,
            Number(log.blockNumber),
            log.logIndex,
            String(log.address),
            jsonSafe(transfer),
          );
          inserted += Number(res.changes);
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

        if (transfer) {
          const res = insertTransfer.run(
            "obs",
            transfer.from,
            transfer.to,
            transfer.value,
            log.transactionHash,
            Number(log.blockNumber),
            log.logIndex,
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
          const proposalId = proposalIdFrom(decoded.args, decoded.argsArray);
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
          const proposalId = proposalIdFrom(decoded.args, decoded.argsArray);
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
        if (decoded) {
          const status = proposalStatusFor(decoded.name);
          if (status) {
            const proposalId = proposalIdFrom(decoded.args, decoded.argsArray);
            if (proposalId !== undefined && proposalId !== null) {
              updateProposalStatus.run(
                status,
                Number(decoded.blockNumber),
                decoded.contract,
                String(proposalId),
                Number(decoded.blockNumber),
              );
            }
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

/**
 * Proposal id from a decoded event. Recovered ABI entries often have unnamed
 * inputs (arg0, arg1…); every proposal lifecycle event we ship takes the id
 * first, so a numeric first argument is the id when no named field exists.
 */
function proposalIdFrom(args: Record<string, unknown>, argsArray?: unknown[]): unknown {
  const named = firstOf(args, ["proposalId", "id", "proposal", "_proposalId"]);
  if (named !== undefined && named !== null) return named;
  const positional = argsArray?.[0] ?? firstOf(args, ["arg0"]);
  if (typeof positional === "bigint" || typeof positional === "number") return positional;
  if (typeof positional === "string" && /^\d+$/.test(positional)) return positional;
  return undefined;
}

/**
 * Map a governance event name to the proposal status it implies. Only
 * terminal/lifecycle events match; creation and vote events return null.
 * Names are matched case-insensitively because recovered ABI entries mix
 * conventions (ProposalExecuted, ProposalFinalized, ProposalCanceled, ...).
 */
function proposalStatusFor(name: string): string | null {
  if (/executed/i.test(name)) return "executed";
  if (/finali[sz]ed/i.test(name)) return "finalized";
  if (/queued/i.test(name)) return "queued";
  if (/cancel/i.test(name)) return "canceled";
  if (/(timed?\s*out|timeout|expired)/i.test(name)) return "expired";
  return null;
}

/** ERC-20 Transfer(address,address,uint256) topic0. */
const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

/**
 * Transfer values from the raw log shape, covering both layouts: canonical
 * indexed (from/to in topics 1/2, value in data word 0) and fully non-indexed
 * (all three words in data). Returns null when the log fits neither.
 */
function decodeTransfer(log: Log): { from: string; to: string; value: string } | null {
  const topics = log.topics ?? [];
  const data = (log.data ?? "0x").slice(2);
  const toDecimal = (hex: string): string | null => {
    try {
      return BigInt(`0x${hex}`).toString();
    } catch {
      return null;
    }
  };
  const t1 = topics[1];
  const t2 = topics[2];
  if (t1 && t2 && t1.length === 66 && t2.length === 66) {
    const value = data.length >= 64 ? toDecimal(data.slice(0, 64)) : "0";
    if (value === null) return null;
    return {
      from: `0x${t1.slice(26)}`.toLowerCase(),
      to: `0x${t2.slice(26)}`.toLowerCase(),
      value,
    };
  }
  if (data.length >= 192) {
    const value = toDecimal(data.slice(128, 192));
    if (value === null) return null;
    return {
      from: `0x${data.slice(24, 64)}`.toLowerCase(),
      to: `0x${data.slice(88, 128)}`.toLowerCase(),
      value,
    };
  }
  return null;
}

const PROPOSAL_STATUS_VERSION = "1";
/**
 * One-time migration: rebuild proposals.status from terminal events that were
 * indexed before status tracking existed. Ingest keeps it current afterwards.
 */
function reconcileProposalStatuses(): void {
  if (getMeta("proposalStatusVersion") === PROPOSAL_STATUS_VERSION) return;
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT contract, name, block_number AS blockNumber, args FROM events
        WHERE name LIKE '%xecut%' OR name LIKE '%inaliz%' OR name LIKE '%ueued%'
           OR name LIKE '%ancel%' OR name LIKE '%imeout%' OR name LIKE '%imedOut%'
           OR name LIKE '%xpired%'
        ORDER BY block_number ASC, id ASC`,
    )
    .all() as Array<{ contract: string; name: string; blockNumber: number; args: string }>;
  const update = db.prepare(`
    UPDATE proposals SET status = ?, status_block = ?
     WHERE contract = ? AND proposal_id = ? AND status_block <= ?
  `);
  let updated = 0;
  db.exec("BEGIN");
  try {
    for (const row of rows) {
      const status = proposalStatusFor(row.name);
      if (!status) continue;
      let args: Record<string, unknown>;
      try {
        args = JSON.parse(row.args) as Record<string, unknown>;
      } catch {
        continue;
      }
      const proposalId = proposalIdFrom(args);
      if (proposalId === undefined || proposalId === null) continue;
      updated += Number(
        update.run(status, row.blockNumber, row.contract, String(proposalId), row.blockNumber).changes,
      );
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  setMeta("proposalStatusVersion", PROPOSAL_STATUS_VERSION);
  if (rows.length) {
    console.info(`[indexer] proposal status reconcile: ${updated} rows updated from ${rows.length} lifecycle events`);
  }
}

/** Indexer status for the dashboard. */
export function indexerStatus() {
  const db = getDb();
  const events = (db.prepare("SELECT COUNT(*) AS n FROM events").get() as { n: number }).n;
  const transfers = (db.prepare("SELECT COUNT(*) AS n FROM transfers").get() as { n: number }).n;
  const proposals = (db.prepare("SELECT COUNT(*) AS n FROM proposals").get() as { n: number }).n;
  const votes = (db.prepare("SELECT COUNT(*) AS n FROM votes").get() as { n: number }).n;
  const cursor = getMeta("cursor");
  const lastSyncBlock = getMeta("lastSyncBlock");
  const chainHead = getMeta("chainHead");
  const lagBlocks =
    chainHead && cursor ? Math.max(0, Number(chainHead) - Number(cursor)) : null;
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
    lastSyncBlock: lastSyncBlock ? Number(lastSyncBlock) : null,
    chainHead: chainHead ? Number(chainHead) : null,
    lagBlocks,
    lastSyncError: getMeta("lastSyncError") || null,
    skippedRanges: readSkippedRanges(),
    counts: { events, transfers, proposals, votes },
    lastEvent: lastEvent
      ? {
          ...lastEvent,
          args: (() => {
            try {
              return JSON.parse(lastEvent.args) as unknown;
            } catch {
              return null; // one corrupt row must not 500 /api/status
            }
          })(),
        }
      : null,
    contracts: CONTRACT_LIST.length,
  };
}

/**
 * If the store is stale, run a BOUNDED sync pass — used by API routes so the
 * UI is always fresh without a request ever waiting for a full backfill.
 * Routes call `await connection()` first, so this never runs during prerender.
 * Initial backfill belongs to `pnpm indexer` (scripts/indexer.ts) or a cron.
 *
 * Failure backoff: a dead RPC used to be retried by every request (each retry
 * paying viem's own retries/timeouts) because lastSyncAt never updated. After a
 * failed attempt the next ones are skipped for RETRY_COOLDOWN_MS.
 */
const RETRY_COOLDOWN_MS = 60_000;

export async function ensureFresh(maxAgeMs = 15_000, maxBlocks = 100_000n): Promise<void> {
  const last = getMeta("lastSyncAt");
  if (last && Date.now() - Number(last) < maxAgeMs) return;
  // Never queue an API request behind an already-running pass (a full backfill
  // from the script can hold `inFlight` for a long time); it refreshes the same
  // data anyway.
  if (inFlight) return;
  const lastAttempt = getMeta("lastSyncAttempt");
  if (
    getMeta("lastSyncError") &&
    lastAttempt &&
    Date.now() - Number(lastAttempt) < RETRY_COOLDOWN_MS
  ) {
    return;
  }
  setMeta("lastSyncAttempt", Date.now().toString());
  try {
    await sync({ chunk: 20_000n, maxBlocks });
    setMeta("lastSyncError", "");
  } catch (e) {
    const message = String((e as Error).message ?? e).slice(0, 300);
    setMeta("lastSyncError", message);
    console.error("[indexer] sync failed:", e);
  }
}

export const contractKeys = CONTRACT_LIST.map((c) => c.key as ContractKey);
export type { Hex };
