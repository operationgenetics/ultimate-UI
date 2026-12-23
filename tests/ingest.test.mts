#!/usr/bin/env node
/**
 * Indexer ingest() regression tests: event/transfer/proposal/vote rows,
 * governance topic decoding, proposal status lifecycle and poison-log
 * isolation, against a throwaway SQLite database and a stubbed RPC client.
 *
 * Run:
 *   node --experimental-strip-types --test tests/ingest.test.ts
 */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { encodeAbiParameters, encodeEventTopics, type Abi, type Log } from "viem";

// db.ts reads INDEXER_DB at import time: set it before importing the app code.
process.env.INDEXER_DB = join(mkdtempSync(join(tmpdir(), "ultimate-ingest-")), "indexer.db");

const { ingest } = await import("../src/lib/indexer.ts");
const { getDb } = await import("../src/lib/db.ts");
const { CONTRACTS } = await import("../src/lib/contracts.ts");
const { forestAbi } = await import("../src/lib/abis/forest.ts");

const A = "0x1111111111111111111111111111111111111111" as const;
const B = "0x2222222222222222222222222222222222222222" as const;
const TX = (n: number) => `0x${n.toString(16).padStart(64, "0")}` as const;
const addrWord = (a: string) => `0x${"0".repeat(24)}${a.slice(2).toLowerCase()}` as const;
const uintWord = (n: bigint) => `0x${n.toString(16).padStart(64, "0")}` as const;

let logIndex = 0;
function makeLog(opts: {
  address: string;
  topics: readonly string[];
  data?: string;
  blockNumber?: bigint;
  tx?: number;
}): Log {
  const n = opts.tx ?? 1;
  return {
    address: opts.address as `0x${string}`,
    topics: opts.topics as unknown as [] | [signature: `0x${string}`, ...args: `0x${string}`[]],
    data: (opts.data ?? "0x") as `0x${string}`,
    blockNumber: opts.blockNumber ?? 100n,
    blockHash: `0x${"00".repeat(32)}`,
    transactionHash: TX(n),
    transactionIndex: 0,
    logIndex: logIndex++,
    removed: false,
  } as Log;
}

// Stub RPC: only the block fetch ingest performs. `fail` exercises the
// best-effort path (ingest must still store the event).
const okClient = {
  getBlock: async () => ({ timestamp: 1_700_000_000n, hash: `0x${"11".repeat(32)}` }),
} as never;
const failClient = {
  getBlock: async () => {
    throw new Error("rpc down");
  },
} as never;

const count = (sql: string, ...params: string[]) =>
  (getDb().prepare(sql).get(...params) as { n: number }).n;

const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef" as const;

// Canonical indexed ERC-20 Transfer: from/to in topics, value in data.
const obsTransfer = (value: bigint, to: `0x${string}` = B, tx = 1) =>
  makeLog({
    address: CONTRACTS.obs.address,
    topics: [TRANSFER_TOPIC, addrWord(A), addrWord(to)],
    data: uintWord(value),
    tx,
  });

// Fully non-indexed Transfer (all three values in data).
const obsTransferNonIndexed = (value: bigint, tx = 10) =>
  makeLog({
    address: CONTRACTS.obs.address,
    topics: [TRANSFER_TOPIC],
    data: `0x${addrWord(A).slice(2)}${addrWord(B).slice(2)}${uintWord(value).slice(2)}` as `0x${string}`,
    tx,
  });

// grow proposal-creation topic (verified from bytecode; see governance.ts).
const growCreated = (id: bigint, proposer: string, tx = 2) =>
  makeLog({
    address: CONTRACTS.grow.address,
    topics: [`0x6c98a8c9${"0".repeat(56)}`, uintWord(id), addrWord(proposer)],
    tx,
  });

// dac vote topic: data word 0 = support, word 1 = weight.
const dacVote = (id: bigint, voter: string, support: bigint, weight: bigint, tx = 3) =>
  makeLog({
    address: CONTRACTS.dac.address,
    topics: [`0x7c2de587${"0".repeat(56)}`, uintWord(id), addrWord(voter)],
    data: `0x${uintWord(support).slice(2)}${uintWord(weight).slice(2)}` as `0x${string}`,
    tx,
  });

// forest creation topic + the recovered ProposalExecuted(uint256 arg0) event.
const forestCreated = (id: bigint, tx = 4) =>
  makeLog({
    address: CONTRACTS.forest.address,
    topics: [`0x963980e3${"0".repeat(56)}`, uintWord(id), addrWord(A)],
    tx,
  });
const forestExecuted = (id: bigint, tx = 5) => {
  const topics = encodeEventTopics({ abi: forestAbi as Abi, eventName: "ProposalExecuted" });
  return makeLog({
    address: CONTRACTS.forest.address,
    topics: topics as unknown as string[],
    data: encodeAbiParameters([{ name: "arg0", type: "uint256" }], [id]),
    tx,
  });
};

test("ingest stores decoded events, transfers and governance rows", async (t) => {
  const big = 1n << 128n;

  await t.test("OBS Transfer keeps the exact uint256 value", async () => {
    await ingest([obsTransfer(big)], okClient);
    assert.equal(count("SELECT COUNT(*) AS n FROM events WHERE contract = 'obs' AND name = 'Transfer'"), 1);
    const row = getDb().prepare("SELECT from_addr, to_addr, value FROM transfers").get() as {
      from_addr: string;
      to_addr: string;
      value: string;
    };
    assert.equal(row.from_addr, A.toLowerCase());
    assert.equal(row.to_addr, B.toLowerCase());
    assert.equal(row.value, big.toString());
  });

  await t.test("non-indexed Transfer layout still indexes", async () => {
    await ingest([obsTransferNonIndexed(77n)], okClient);
    const row = getDb().prepare("SELECT from_addr, value FROM transfers WHERE tx_hash = ?").get(TX(10)) as {
      from_addr: string;
      value: string;
    };
    assert.equal(row.from_addr, A.toLowerCase());
    assert.equal(row.value, "77");
  });

  await t.test("governance proposal topic creates a proposal with timestamp", async () => {
    await ingest([growCreated(7n, A)], okClient);
    const row = getDb()
      .prepare("SELECT proposal_id, proposer, status, created_at FROM proposals WHERE contract = 'grow'")
      .get() as { proposal_id: string; proposer: string; status: string; created_at: number };
    assert.equal(row.proposal_id, "7");
    assert.equal(row.proposer, A.toLowerCase());
    assert.equal(row.status, "open");
    assert.equal(row.created_at, 1_700_000_000_000);
  });

  await t.test("vote topic stores support and weight", async () => {
    await ingest([dacVote(3n, B, 1n, 500n)], okClient);
    const row = getDb()
      .prepare("SELECT proposal_id, voter, support, weight FROM votes WHERE contract = 'dac'")
      .get() as { proposal_id: string; voter: string; support: string; weight: string };
    assert.equal(row.proposal_id, "3");
    assert.equal(row.voter, B.toLowerCase());
    assert.equal(row.support, "true");
    assert.equal(row.weight, "500");
  });

  await t.test("terminal event moves the proposal off open", async () => {
    await ingest([forestCreated(11n), forestExecuted(11n)], okClient);
    const row = getDb()
      .prepare("SELECT status, status_block FROM proposals WHERE contract = 'forest' AND proposal_id = '11'")
      .get() as { status: string; status_block: number };
    assert.equal(row.status, "executed");
    assert.equal(row.status_block, 100);
  });

  await t.test("re-ingesting the same batch is idempotent", async () => {
    const batch = [obsTransfer(123n, B, 20), growCreated(21n, A, 21), dacVote(22n, B, 0n, 42n, 22)];
    await ingest(batch, okClient);
    const before = [
      count("SELECT COUNT(*) AS n FROM events"),
      count("SELECT COUNT(*) AS n FROM transfers"),
      count("SELECT COUNT(*) AS n FROM proposals"),
      count("SELECT COUNT(*) AS n FROM votes"),
    ];
    await ingest(batch, okClient);
    const after = [
      count("SELECT COUNT(*) AS n FROM events"),
      count("SELECT COUNT(*) AS n FROM transfers"),
      count("SELECT COUNT(*) AS n FROM proposals"),
      count("SELECT COUNT(*) AS n FROM votes"),
    ];
    assert.deepEqual(after, before);
  });

  await t.test("a poison log does not block later good logs", async () => {
    const poison = makeLog({
      address: CONTRACTS.obs.address,
      // Transfer topic but neither a valid indexed pair nor three data words.
      topics: [TRANSFER_TOPIC],
      data: "0x12" as `0x${string}`,
      tx: 6,
    });
    await ingest([poison, obsTransfer(5n, A, 7)], okClient);
    assert.equal(count("SELECT COUNT(*) AS n FROM transfers WHERE tx_hash = ?", TX(7)), 1);
  });

  await t.test("unknown topic inserts nothing", async () => {
    const before = count("SELECT COUNT(*) AS n FROM events");
    await ingest(
      [makeLog({ address: CONTRACTS.obs.address, topics: [`0x${"ab".repeat(32)}`], tx: 8 })],
      okClient,
    );
    assert.equal(count("SELECT COUNT(*) AS n FROM events"), before);
  });

  await t.test("block fetch failure is best-effort, not a data loss", async () => {
    await ingest([obsTransfer(9n, A, 9)], failClient);
    assert.equal(count("SELECT COUNT(*) AS n FROM transfers WHERE tx_hash = ?", TX(9)), 1);
  });
});
