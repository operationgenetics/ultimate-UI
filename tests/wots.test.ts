import test from "node:test";
import assert from "node:assert/strict";
import {
  publicKey,
  pkHashOf,
  sign,
  verify,
  WOTS_LEN,
  type Bytes32,
} from "../src/lib/wots.ts";

// Frozen vector from the upstream loan source (Vector.t.sol / ObscuraPQC.t.sol).
const MASTER = "0xcad6d9a64328bde149aaf7e54651108775cba057bfda313fde5a02619643d247";
const SEED = "0x042cab072876b26d10238a1cf9afba6d603db40742c33ea4870259f709f2551b";
const MSGHASH = "0x0c5db4bce1322b4f53cafeb407952d8069755c6c4e04ff143c30705f577f8331";
const PKHASH = "0xfd79a46e9bd429568573dbee6838a3271f5eb7b34eab8bea85cb87c8dc82217a";
const SIG0 = "0x173fcbcc77057e569b391f6a239d7e8035aaaafe9a6e2fd874b5bb590c42cd3f";
const SIG33 = "0x7f643102fc0f7a4d2845fe20ed3c773802b23dccf93f2cd81fdb898a118bf3e8";
const SIG66 = "0x3da1a204993374bd2631aeb6ee1e3560883d61d339225ab57976ebc490bd685f";

test("WOTS+ key derivation matches the frozen vector", () => {
  assert.equal(WOTS_LEN, 67);
  const pk = publicKey(MASTER, SEED);
  assert.equal(pk.length, 67);
  assert.equal(pkHashOf(pk), PKHASH);
});

test("WOTS+ signature matches the frozen vector", () => {
  const sig = sign(MSGHASH, MASTER, SEED);
  assert.equal(sig[0].toLowerCase(), SIG0.toLowerCase());
  assert.equal(sig[33].toLowerCase(), SIG33.toLowerCase());
  assert.equal(sig[66].toLowerCase(), SIG66.toLowerCase());
  assert.equal(verify(MSGHASH, sig, SEED, publicKey(MASTER, SEED)), true);
});

test("tampered signature is rejected", () => {
  const sig = sign(MSGHASH, MASTER, SEED);
  const bad: Bytes32[] = [...sig];
  bad[33] = ("0x" + "00".repeat(32)) as Bytes32;
  assert.equal(verify(MSGHASH, bad, SEED, publicKey(MASTER, SEED)), false);
});
