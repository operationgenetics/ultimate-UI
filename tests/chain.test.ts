#!/usr/bin/env node
/**
 * Live Arbitrum contract tests.
 *
 * Run:
 *   node --experimental-strip-types --test tests/chain.test.ts
 *
 * Every assertion is read-only. No wallet, private key or transaction sender
 * is used. Values are invariant/range checks because supply and governance
 * state change over time.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { contracts, abi, rpc, selector, bytecodeHasSelector, decodeResult } from "../scripts/probe.ts";

type Key = keyof typeof contracts;
const DUMMY = "0x0000000000000000000000000000000000000001";

async function code(key: Key) {
  return String(await rpc("eth_getCode", [contracts[key], "latest"]));
}

async function call(key: Key, name: string, args: unknown[] = []) {
  const item = abi(key).find((x) => x.type === "function" && x.name === name);
  assert.ok(item, `${key}.${name} must exist in the recovered ABI`);
  // Use the provided args rather than probe defaults when a test needs an address/id.
  const actualArgs = item.inputs?.map((input, i) => args[i] ?? defaultFor(input.type)) ?? [];
  const data = await encodeWithArgs(item, actualArgs);
  const raw = await rpc("eth_call", [{ from: DUMMY, to: contracts[key], data }, "latest"]);
  return decodeResult(item, String(raw));
}

async function encodeWithArgs(
  item: { type: string; name: string; inputs?: { type: string; components?: unknown[] }[] },
  args: unknown[],
) {
  // Keep the test runner dependency-light by reusing the probe's selector and
  // the viem encoder only where a targeted argument is required.
  const { encodeAbiParameters } = await import("viem");
  const inputs = item.inputs ?? [];
  if (!inputs.length) return selector(item);
  const encoded = encodeAbiParameters(inputs, args);
  return `${selector(item)}${encoded.slice(2)}`;
}

function defaultFor(type: string): unknown {
  if (type === "address") return DUMMY;
  if (type === "bool") return false;
  if (type === "bytes") return "0x";
  if (/^bytes\d+$/.test(type)) return `0x${"00".repeat(Number(type.slice(5)))}`;
  if (type === "string") return "";
  if (type.endsWith("[]")) return [];
  return 0n;
}

function assertNumber(value: unknown, label: string) {
  assert.equal(typeof value, "bigint", `${label} should decode as uint/int`);
  assert.ok((value as bigint) >= 0n, `${label} should be non-negative`);
}

test("Arbitrum chain identity and all deployment addresses have code", async () => {
  const chainId = Number.parseInt(String(await rpc("eth_chainId", [])), 16);
  assert.equal(chainId, 42161);
  const entries = await Promise.all(
    (Object.keys(contracts) as Key[]).map(async (key) => [key, await code(key)] as const),
  );
  for (const [key, bytecode] of entries) {
    assert.ok(bytecode.length > 2, `${key} ${contracts[key]} must have deployed bytecode`);
  }
});

/**
 * Recovered-ABI entries that are verifiably ABSENT from the current
 * (redeployed) bytecode. The ABI artifacts were recovered from the earlier
 * deployment set; the redeploy dropped the Iskon sponsor-approval /
 * master-transfer surface (open joinDAO instead) and one OBS placeholder.
 * Everything the UI calls is still present — these names are only kept in
 * the ABI so historical logs decodable by selector keep working.
 */
const KNOWN_ABSENT: Partial<Record<Key, string[]>> = {
  obs: ["Unresolved_b0a49615"],
  iskon: [
    "Unresolved_091b9b18",
    "Unresolved_31a70e7f",
    "Unresolved_8297b2fc",
    "Unresolved_a30d2fdf",
    "Unresolved_a367c9f6",
    "Unresolved_afe8439f",
    "Unresolved_c49460c9",
    "Unresolved_ddc09042",
    "Unresolved_e2ab3c0e",
    "approveMember",
    "approvedMembers",
    "cancelMasterTransfer",
    "masterController",
    "pendingMaster",
    "sweepETH",
  ],
};

test("every recovered ABI function has a selector in the live runtime bytecode", async () => {
  const failures: string[] = [];
  for (const key of Object.keys(contracts) as Key[]) {
    const bytecode = (await code(key)).toLowerCase();
    const absent = new Set(KNOWN_ABSENT[key] ?? []);
    for (const item of abi(key).filter((x) => x.type === "function")) {
      if (!bytecodeHasSelector(bytecode, selector(item)) && !absent.has(item.name)) {
        failures.push(`${key}.${item.name} (${selector(item)})`);
      }
    }
    // The allowlist itself must stay honest: every listed name must really
    // be absent, so a future redeploy that restores them fails loudly here.
    for (const name of absent) {
      const item = abi(key).find((x) => x.type === "function" && x.name === name);
      assert.ok(item, `${key}.${name} in KNOWN_ABSENT must exist in the recovered ABI`);
      assert.ok(
        !bytecodeHasSelector(bytecode, selector(item)),
        `${key}.${name} is allowlisted as absent but its selector is present`,
      );
    }
  }
  assert.deepEqual(failures, [], `selectors missing from runtime bytecode: ${failures.join(", ")}`);
});

test("OBS core token invariants and curve reads", async () => {
  assert.equal(await call("obs", "name"), "Obscura");
  assert.equal(await call("obs", "symbol"), "OBS");
  assert.equal(await call("obs", "decimals"), 18n);
  const supply = await call("obs", "totalSupply");
  const cap = await call("obs", "MAX_SUPPLY");
  const remaining = await call("obs", "remainingMintable");
  assertNumber(supply, "OBS supply");
  assertNumber(cap, "OBS cap");
  assertNumber(remaining, "OBS remaining");
  assert.ok((supply as bigint) > 0n);
  assert.ok((supply as bigint) <= (cap as bigint));
  assert.equal((supply as bigint) + (remaining as bigint), cap as bigint);
  assert.ok((await call("obs", "currentPrice") as bigint) > 0n);
  assert.ok((await call("obs", "getCostForTokens", [10n ** 18n]) as bigint) > 0n);
  assertNumber(await call("obs", "getVotes", [DUMMY]), "OBS votes");
  assertNumber(await call("obs", "nonces", [DUMMY]), "OBS nonce");
  assert.equal(typeof await call("obs", "delegates", [DUMMY]), "string");
});

test("WOTS constants and helper entry points are live", async () => {
  assert.equal(await call("wots", "OK"), 0n);
  assert.equal(await call("wots", "ERR_MERKLE"), 2n);
  assert.equal(await call("wots", "Unresolved_ba9276b9"), 1n);
  // These proof functions are pure but intentionally require structured proof
  // payloads. The broad probe records their expected revert; the dispatcher is
  // covered by the selector test above.
});

test("loan pool reads and risk constants decode", async () => {
  for (const fn of [
    "MIN_STAKE",
    "LTV_TIER_1",
    "LTV_TIER_2",
    "LTV_TIER_3",
    "MIN_ANNUAL_RATE_BPS",
    "MAX_ANNUAL_RATE_BPS",
    "totalPoolAssets",
    "availableLiquidity",
    "totalShares",
    "totalPrincipalOut",
    "insuranceReserve",
    "accruedReserve",
  ]) {
    assertNumber(await call("loan", fn), `loan.${fn}`);
  }
  // The source-verified ABI: creditScore is a view returning uint256, and
  // isLiquidatable returns (bool, string) while solvency returns 4 values.
  await call("loan", "creditScore", [DUMMY]);
  const liq = (await call("loan", "isLiquidatable", [DUMMY])) as unknown[];
  assert.equal(typeof liq[0], "boolean");
  const solv = (await call("loan", "solvency")) as unknown[];
  assert.equal(solv.length, 4);
});

test("POS registry, verifier and replay-protection reads decode", async () => {
  assert.equal(typeof await call("pos", "owner"), "string");
  assert.equal(typeof await call("pos", "paused"), "boolean");
  assert.equal(typeof await call("pos", "obsToken"), "bigint");
  assert.equal(typeof await call("pos", "pqcVerifier"), "bigint");
  assert.equal(typeof await call("pos", "isMerchantRegistered", [DUMMY]), "boolean");
  assert.equal(typeof await call("pos", "getMerchantStats", [DUMMY]), "string");
  assert.equal(typeof await call("pos", "usedLeaves", [`0x${"00".repeat(32)}`]), "boolean");
  assert.equal(typeof await call("pos", "usedProofs", [`0x${"00".repeat(32)}`]), "boolean");
  assert.equal(typeof await call("pos", "usedNonces", [DUMMY, 0n]), "boolean");
});

test("DAO main counters and wallet-scoped getters are live", async () => {
  const daoChecks: Array<[Key, string[]]> = [
    ["bee", ["getProposalCount", "getProjectCount", "currentEpoch"]],
    ["corral", ["proposalCount", "memberCount", "currentMonth"]],
    ["grow", ["proposalCount", "_getCurrentMonth"]],
    ["iskon", ["proposalCount", "getMemberCount", "getCurrentMonth"]],
    ["dac", ["proposalCount", "memberCount", "currentEpoch"]],
    ["forest", ["proposalCount", "getCurrentMonthId"]],
    ["ant", ["proposalCount", "currentEpoch", "totalDaiRaised"]],
  ];
  for (const [key, fns] of daoChecks) {
    for (const fn of fns) {
      const value = await call(key, fn);
      assertNumber(value, `${key}.${fn}`);
    }
  }
  assert.equal(typeof await call("bee", "getVotingPower", [DUMMY]), "bigint");
  assert.equal(typeof await call("bee", "member", [DUMMY]), "boolean");
  assert.equal(typeof await call("corral", "votingPower", [DUMMY]), "bigint");
  assert.equal(typeof await call("dac", "lpBalances", [DUMMY]), "bigint");
  assert.equal(typeof await call("forest", "isMember", [DUMMY]), "boolean");
  assert.equal(typeof await call("ant", "totalDaiRaised"), "bigint");
});
