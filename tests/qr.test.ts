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

test("plain wallet address", () => {
  assert.deepEqual(parseQrPayload(A), { address: A });
});

test("EIP-681 payment URI with recipient and amount", () => {
  const uri = `ethereum:${A}@42161/transfer?address=${B}&uint256=1500000000000000000`;
  assert.deepEqual(parseQrPayload(uri), { address: B, amount: "1.5", token: A });
});

test("EIP-681 transfer URI without address param exposes the token, never as recipient", () => {
  const uri = `ethereum:${A}@42161/transfer?uint256=1000000000000000000`;
  assert.deepEqual(parseQrPayload(uri), { amount: "1", token: A });
});

test("bare ethereum URI", () => {
  assert.deepEqual(parseQrPayload(`ethereum:${A}@42161`), { address: A });
});

test("unknown payload yields nothing", () => {
  assert.deepEqual(parseQrPayload("https://example.com"), {});
  assert.deepEqual(parseQrPayload(""), {});
});
