/**
 * Client-side WOTS+ implementation for the loan contract's hybrid PQC layer.
 * Mirrors `ObscuraPQC` from the deployed loan source (frozen vector verified
 * against the upstream `ObscuraPQC.t.sol` / `Vector.t.sol`).
 */

import {
  concat,
  encodeAbiParameters,
  encodePacked,
  keccak256,
  stringToBytes,
  toHex,
} from "viem";
import type { Address, Hex } from "viem";

export const WOTS_LEN = 67;
export const WOTS_ELEM = 32;
export const WOTS_PK_LEN = WOTS_LEN * WOTS_ELEM; // 2144
export const WOTS_WMAX = 15;
export type Bytes32 = Hex;

const keccak = (x: string | Bytes32) => keccak256(x as never);

/** keccak256(abi.encodePacked(master, uint256(i))) */
export function sk(master: Bytes32, i: number): Bytes32 {
  return keccak(concat([master, toHex(BigInt(i), { size: 32 })]));
}

/** One chain step: x <- keccak256(seed || uint16(chainIdx) || uint16(j) || x) */
export function chainStep(x: Bytes32, chainIdx: number, j: number, seed: Bytes32): Bytes32 {
  return keccak(
    concat([
      seed,
      toHex(BigInt(chainIdx), { size: 2 }),
      toHex(BigInt(j), { size: 2 }),
      x,
    ]),
  );
}

/** Advance a chain from absolute position `from` for `steps` steps. */
export function chain(x: Bytes32, chainIdx: number, from: number, steps: number, seed: Bytes32): Bytes32 {
  let cur = x;
  for (let j = from; j < from + steps; j++) cur = chainStep(cur, chainIdx, j, seed);
  return cur;
}

/** Message digits: 64 message nibbles (MSB first) + 3 checksum nibbles. */
export function digits(messageHash: Bytes32): number[] {
  const m = BigInt("0x" + messageHash.slice(2).padStart(64, "0"));
  const d: number[] = [];
  let csum = 0;
  for (let i = 0; i < 64; i++) {
    const nib = Number((m >> BigInt(252 - 4 * i)) & 0xfn);
    d.push(nib);
    csum += WOTS_WMAX - nib;
  }
  d[64] = Number((csum >> 8) & 0xf);
  d[65] = Number((csum >> 4) & 0xf);
  d[66] = Number(csum & 0xf);
  return d;
}

/** WOTS+ public key: one 32-byte word per chain (each advanced 15 steps). */
export function publicKey(rootSecret: Bytes32, seed: Bytes32): Bytes32[] {
  const pk: Bytes32[] = [];
  for (let i = 0; i < WOTS_LEN; i++) {
    pk.push(chain(sk(rootSecret, i), i, 0, WOTS_WMAX, seed));
  }
  return pk;
}

/** keccak256 over the 67 chain endpoints. */
export function pkHashOf(pk: Bytes32[]): Bytes32 {
  return keccak(concat(pk));
}

/** WOTS+ signature: each word advanced to the digit position. */
export function sign(messageHash: Bytes32, rootSecret: Bytes32, seed: Bytes32): Bytes32[] {
  const d = digits(messageHash);
  const sig: Bytes32[] = [];
  for (let i = 0; i < WOTS_LEN; i++) {
    sig.push(chain(sk(rootSecret, i), i, 0, d[i], seed));
  }
  return sig;
}

/** Verify: recompute chain endpoints from the signature and compare to pk. */
export function verify(messageHash: Bytes32, sig: Bytes32[], seed: Bytes32, pk: Bytes32[]): boolean {
  const d = digits(messageHash);
  for (let i = 0; i < WOTS_LEN; i++) {
    const end = chain(sig[i], i, d[i], WOTS_WMAX - d[i], seed);
    if (end.toLowerCase() !== pk[i].toLowerCase()) return false;
  }
  return true;
}

/**
 * Loan key master: keccak256(abi.encode("pq-master", user, i)).
 * This is the deterministic per-user/per-index root secret the deployed
 * design derives from the wallet address alone, so the browser can sign
 * without prompting for (or holding) any secret material.
 */
export function loanKeyMaster(user: Address, i: number): Bytes32 {
  return keccak(
    encodeAbiParameters(
      [{ type: "string" }, { type: "address" }, { type: "uint256" }],
      ["pq-master", user, BigInt(i)],
    ),
  );
}

/** The public-key commitment for key index `index` of `user`'s chain. */
export function loanPkHashFor(user: Address, loanAddress: Address, index = 0): Bytes32 {
  const seed = loanPqcSeed(user, loanAddress);
  const pk = publicKey(loanKeyMaster(user, index), seed);
  return pkHashOf(pk);
}

/**
 * Loan identity seed: keccak256(abi.encodePacked(address(this), chainid, user)).
 * Verified live against pqcSeed(address) on the deployed loan contracts
 * (encodePacked: addresses are 20 bytes, NOT left-padded to 32).
 */
export function loanPqcSeed(user: Address, loanAddress: Address): Bytes32 {
  return keccak(
    encodePacked(
      ["address", "uint256", "address"],
      [loanAddress, 42161n, user],
    ),
  );
}

/**
 * Loan digest: keccak256(abi.encode(address(this), chainid, user,
 * keccak256(action), arg1, arg2, pqcNonce, nextPkHash)).
 */
export function loanPqcDigest(opts: {
  user: Address;
  loanAddress: Address;
  action: string;
  arg1: bigint;
  arg2: bigint;
  nonce: bigint;
  nextPkHash: Bytes32;
}): Bytes32 {
  // abi.encode (NOT encodePacked): every word is 32 bytes. Verified live
  // against pqcDigest(...) on the deployed loan contracts.
  return keccak(
    encodeAbiParameters(
      [
        { type: "address" },
        { type: "uint256" },
        { type: "address" },
        { type: "bytes32" },
        { type: "uint256" },
        { type: "uint256" },
        { type: "uint256" },
        { type: "bytes32" },
      ],
      [
        opts.loanAddress,
        42161n,
        opts.user,
        keccak256(stringToBytes(opts.action)),
        opts.arg1,
        opts.arg2,
        opts.nonce,
        opts.nextPkHash,
      ],
    ),
  );
}

/** Sign a loan action digest with the account's root secret. */
export function loanPqcSignAction(opts: {
  user: Address;
  loanAddress: Address;
  action: string;
  arg1: bigint;
  arg2: bigint;
  nonce: bigint;
  nextPkHash: Bytes32;
  rootSecret: Bytes32;
}): { sig: Bytes32[]; digest: Bytes32; seed: Bytes32 } {
  const seed = loanPqcSeed(opts.user, opts.loanAddress);
  const digest = loanPqcDigest(opts);
  const sig = sign(digest, opts.rootSecret, seed);
  return { sig, digest, seed };
}
