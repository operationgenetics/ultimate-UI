#!/usr/bin/env node
/**
 * Topic-based governance decoding (proposal creation / votes) for events the
 * recovered ABI cannot decode.
 *
 * Run:
 *   node --experimental-strip-types --test tests/governance.test.ts
 */
import test from "node:test";
import assert from "node:assert/strict";
import type { Log } from "viem";
import { decodeGovernanceLog } from "../src/lib/governance.ts";
import { CONTRACTS } from "../src/lib/contracts.ts";

const A = "0x1111111111111111111111111111111111111111";
const B = "0x2222222222222222222222222222222222222222";

const addrWord = (a: string) => `0x${"0".repeat(24)}${a.slice(2).toLowerCase()}`;
const uintWord = (n: bigint) => `0x${n.toString(16).padStart(64, "0")}`;

function makeLog(key: keyof typeof CONTRACTS, topic0: string, topics: string[], data = "0x"): Log {
  return {
    address: CONTRACTS[key].address,
    topics: [topic0, ...topics],
    data,
    blockNumber: 1n,
    blockHash: `0x${"00".repeat(32)}`,
    transactionHash: `0x${"00".repeat(32)}`,
    transactionIndex: 0,
    logIndex: 0,
    removed: false,
  } as unknown as Log;
}

test("proposal creation decodes id from topic1 and proposer from topic2", () => {
  const r = decodeGovernanceLog(makeLog("grow", `0x6c98a8c9${"0".repeat(56)}`, [uintWord(7n), addrWord(A)]), "grow");
  assert.ok(r && r.kind === "proposal");
  assert.equal(r.proposalId, "7");
  assert.equal(r.proposer, A.toLowerCase());
});

test("bee creation topic (verified from bytecode) decodes", () => {
  const r = decodeGovernanceLog(makeLog("bee", `0xc5872a20${"0".repeat(56)}`, [uintWord(1n), addrWord(B)]), "bee");
  assert.ok(r && r.kind === "proposal");
  assert.equal(r.proposalId, "1");
  assert.equal(r.proposer, B.toLowerCase());
});

test("vote decodes id/voter from topics and support/weight from data", () => {
  const r = decodeGovernanceLog(
    makeLog("ant", `0x77a255f4${"0".repeat(56)}`, [uintWord(3n), addrWord(A)], `0x${uintWord(1n).slice(2)}${uintWord(500n).slice(2)}`),
    "ant",
  );
  assert.ok(r && r.kind === "vote");
  assert.equal(r.proposalId, "3");
  assert.equal(r.voter, A.toLowerCase());
  assert.equal(r.support, "true");
  assert.equal(r.weight, "500");
});

test("unknown topic or a DAO without that topic yields null", () => {
  assert.equal(decodeGovernanceLog(makeLog("grow", `0xdeadbeef${"0".repeat(56)}`, []), "grow"), null);
  // grow's proposal topic is not registered for ant
  assert.equal(decodeGovernanceLog(makeLog("grow", `0x6c98a8c9${"0".repeat(56)}`, [uintWord(1n)]), "ant"), null);
});
