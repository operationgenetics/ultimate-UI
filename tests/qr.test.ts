#!/usr/bin/env node
/**
 * QR payload parsing used by the Send screen's camera scanner.
 *
 * Run:
 *   node --experimental-strip-types --test tests/qr.test.ts
 */
import test from "node:test";
import assert from "node:assert/strict";
import { parseQrPayload } from "../src/lib/qr.ts";

const A = "0x1111111111111111111111111111111111111111";
const B = "0x2222222222222222222222222222222222222222";
const eighteen = () => 18;

test("plain wallet address", () => {
  assert.deepEqual(parseQrPayload(A), { address: A });
});

test("EIP-681 payment URI with recipient and amount", () => {
  const uri = `ethereum:${A}@42161/transfer?address=${B}&uint256=1500000000000000000`;
  assert.deepEqual(parseQrPayload(uri, eighteen), { address: B, amount: "1.5", token: A });
});

test("EIP-681 transfer URI without address param exposes the token, never as recipient", () => {
  const uri = `ethereum:${A}@42161/transfer?uint256=1000000000000000000`;
  assert.deepEqual(parseQrPayload(uri, eighteen), { amount: "1", token: A });
});

test("token amount uses the token's decimals, and is dropped when unknown", () => {
  // 1.5 USDC-style (6 decimals) must not be rendered as 18-decimals dust.
  const six = `ethereum:${A}@42161/transfer?address=${B}&uint256=1500000`;
  assert.deepEqual(parseQrPayload(six, () => 6), { address: B, amount: "1.5", token: A });
  assert.deepEqual(parseQrPayload(six, () => undefined), { address: B, token: A });
});

test("native value= is not a token amount", () => {
  const uri = `ethereum:${A}@42161/transfer?address=${B}&value=1500000000000000000`;
  assert.deepEqual(parseQrPayload(uri, eighteen), { address: B, token: A });
});

test("non-Arbitrum chain ids are rejected", () => {
  assert.deepEqual(parseQrPayload(`ethereum:${A}@1/transfer?address=${B}&uint256=1`, eighteen), {});
  assert.deepEqual(parseQrPayload(`ethereum:${A}@137`), {});
});

test("bare ethereum URI", () => {
  assert.deepEqual(parseQrPayload(`ethereum:${A}@42161`), { address: A });
});

test("unknown payload yields nothing", () => {
  assert.deepEqual(parseQrPayload("https://example.com"), {});
  assert.deepEqual(parseQrPayload(""), {});
});
