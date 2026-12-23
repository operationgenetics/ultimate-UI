#!/usr/bin/env node
/**
 * Regression tests for the OBS transfer queries used by /api/transfers.
 *
 * Run:
 *   node --experimental-strip-types --test tests/transfers.test.ts
 *
 * Uses a throwaway SQLite database, never the live chain or the local index.
 */
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Must be set before src/lib/db.ts is imported (it reads INDEXER_DB on load).
const dir = mkdtempSync(join(tmpdir(), "ultimate-transfers-"));
process.env.INDEXER_DB = join(dir, "indexer.db");

const { getDb } = await import("../src/lib/db.ts");
const { queryTransfers } = await import("../src/lib/transfers.ts");

after(() => rmSync(dir, { recursive: true, force: true }));

const A = "0x1111111111111111111111111111111111111111";
const B = "0x2222222222222222222222222222222222222222";
const ZERO = "0x0000000000000000000000000000000000000000";
// 2^128: larger than a JS safe integer and than what CAST AS REAL can hold exactly.
const HUGE = "340282366920938463463374607431768211456";

function seed() {
  const db = getDb();
  db.exec("DELETE FROM transfers");
  const ins = db.prepare(
    `INSERT INTO transfers (token, from_addr, to_addr, value, tx_hash, block_number, log_index)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  ins.run("0xaaaa", ZERO, A, HUGE, "0xtx1", 100, 0);
  ins.run("0xaaaa", A, B, "1000000000000000000", "0xtx2", 101, 0);
  ins.run("0xaaaa", B, A, "3", "0xtx3", 102, 1);
  return db;
}

test("transfer history parses and keeps from/to keys", () => {
  const db = seed();
  const page = queryTransfers(db, { limit: 10, offset: 0 });
  assert.equal(page.total, 3);
  assert.equal(page.items.length, 3);
  // Newest block first.
  assert.equal(page.items[0].txHash, "0xtx3");
  assert.equal(page.items[0].from, B);
  assert.equal(page.items[0].to, A);
  assert.equal(page.items[0].value, "3");
});

test("transfer history honours address filter, limit and offset", () => {
  const db = seed();
  const filtered = queryTransfers(db, { address: A.toLowerCase(), limit: 10, offset: 0 });
  assert.equal(filtered.total, 3);
  const paged = queryTransfers(db, { limit: 1, offset: 1 });
  assert.equal(paged.total, 3);
  assert.equal(paged.items.length, 1);
  assert.equal(paged.items[0].txHash, "0xtx2");
});

test("holder leaderboard uses exact uint256 math", () => {
  const db = seed();
  const { leaderboard } = queryTransfers(db, { limit: 10, offset: 0 });
  const byAddr = new Map(leaderboard.map((h) => [h.addr, h]));
  // A: in HUGE + 3, out 1e18; B: in 1e18, out 3; ZERO: out HUGE.
  assert.equal(byAddr.get(A)?.inflow, (BigInt(HUGE) + 3n).toString());
  assert.equal(byAddr.get(A)?.outflow, "1000000000000000000");
  assert.equal(byAddr.get(A)?.net, (BigInt(HUGE) + 3n - 1000000000000000000n).toString());
  assert.equal(byAddr.get(B)?.net, (1000000000000000000n - 3n).toString());
  assert.equal(byAddr.get(ZERO)?.net, (-BigInt(HUGE)).toString());
  // Sorted by net descending.
  assert.equal(leaderboard[0].addr, A);
});

function seedRows(rows: Array<[string, string, string]>) {
  const db = getDb();
  db.exec("DELETE FROM transfers");
  const ins = db.prepare(
    `INSERT INTO transfers (token, from_addr, to_addr, value, tx_hash, block_number, log_index)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  rows.forEach(([from, to, value], i) => ins.run("0xaaaa", from, to, value, `0xtx${i}`, 100 + i, 0));
  return db;
}

test("leaderboard carries across 9-digit limbs", () => {
  // Two 999999999 inflows = 1999999998: the low limb overflows into the next.
  const db = seedRows([
    [ZERO, A, "999999999"],
    [ZERO, A, "999999999"],
    [ZERO, B, "1"],
  ]);
  const { leaderboard } = queryTransfers(db, { limit: 10, offset: 0 });
  const byAddr = new Map(leaderboard.map((h) => [h.addr, h]));
  assert.equal(byAddr.get(A)?.net, "1999999998");
  assert.equal(leaderboard[0].addr, A);
});

test("leaderboard orders two negative nets correctly", () => {
  const db = seedRows([
    [A, ZERO, "5"],
    [B, ZERO, "10"],
  ]);
  const { leaderboard } = queryTransfers(db, { limit: 10, offset: 0 });
  // ZERO +15 first, then -5 (A) before -10 (B): descending signed order.
  assert.deepEqual(
    leaderboard.map((h) => h.addr),
    [ZERO, A, B],
  );
  assert.equal(leaderboard.find((h) => h.addr === B)?.net, "-10");
});
