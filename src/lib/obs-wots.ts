import { concat, encodeAbiParameters, encodePacked, keccak256, toHex, type Address, type Hex } from "viem";

export const OBS_WOTS_W = 4;
export const OBS_WOTS_W_MINUS_1 = 3;
export const OBS_WOTS_L1 = 128;
export const OBS_WOTS_L2 = 5;
export const OBS_WOTS_L = 133; // 128 + 5
export const OBS_WOTS_TREE_HEIGHT = 10; // 1024 one-time signatures (auto)
export const OBS_WOTS_LEAVES = 1 << OBS_WOTS_TREE_HEIGHT;

export type B32 = Hex;

const H = (x: Hex) => keccak256(x);

function b32(n: bigint): B32 {
  return toHex(n, { size: 32 }) as B32;
}

function b32FromBytes(bytes: Uint8Array): B32 {
  return ("0x" + Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("")) as B32;
}

function rand32(seed: B32, label: string): B32 {
  return H(concat([seed, toHex(label)]));
}

/** Legacy master (gen-0) — keeps compatibility with already-registered on-chain roots. */
export function obsWotsMasterLegacy(user: Address, contract: Address): B32 {
  return H(encodeAbiParameters(
    [{ type: "string" }, { type: "address" }, { type: "address" }, { type: "uint256" }],
    ["obs-wots-master-v1", user, contract, 42161n],
  )) as B32;
}

/** Deterministic per-user OBS WOTS master seed (address-derived; no secret storage). */
export function obsWotsMaster(user: Address, contract: Address, generation = 0): B32 {
  if (generation === 0) return obsWotsMasterLegacy(user, contract);
  return H(encodeAbiParameters(
    [{ type: "string" }, { type: "address" }, { type: "address" }, { type: "uint256" }, { type: "uint256" }],
    ["obs-wots-master-v1", user, contract, 42161n, BigInt(generation)],
  )) as B32;
}

export function sk(master: B32, leaf: number, chainIdx: number): B32 {
  return H(encodeAbiParameters(
    [{ type: "bytes32" }, { type: "uint256" }, { type: "uint256" }, { type: "string" }],
    [master, BigInt(leaf), BigInt(chainIdx), "sk"],
  )) as B32;
}

export function randomizer(master: B32, leaf: number, i: number): B32 {
  // r has 3 elements
  return H(encodeAbiParameters(
    [{ type: "bytes32" }, { type: "uint256" }, { type: "uint256" }, { type: "string" }],
    [master, BigInt(leaf), BigInt(i), "r"],
  )) as B32;
}

/** keccak256(result ^ r[startInd+j], k) */
function chainStep(result: B32, rEl: B32, k: bigint): B32 {
  const a = BigInt(result);
  const b = BigInt(rEl);
  const xored = toHex(a ^ b, { size: 32 }) as B32;
  return H(encodePacked(["bytes32", "uint256"], [xored, k])) as B32;
}

export function chain(x: B32, steps: number, startInd: number, r: B32[], k: bigint): B32 {
  let result = x;
  for (let j = 0; j < steps; j++) {
    result = chainStep(result, r[startInd + j], k);
  }
  return result;
}

export function encodeMessageBase4(m: B32): bigint[] {
  // little-endian: M[0] is lowest 2 bits
  let n = BigInt(m);
  const out: bigint[] = [];
  for (let i = 0; i < OBS_WOTS_L1; i++) {
    out.push(n % 4n);
    n = n / 4n;
  }
  return out;
}

export function messageDigits(actionHash: B32): bigint[] {
  const M = encodeMessageBase4(actionHash);
  let checksum = 0n;
  for (let i = 0; i < OBS_WOTS_L1; i++) checksum += (3n - M[i]);
  const B: bigint[] = [...M];
  let c = checksum;
  for (let i = 0; i < OBS_WOTS_L2; i++) {
    B.push(c % 4n);
    c = c / 4n;
  }
  return B; // length 133
}

export function genKeyMaterial(master: B32, leaf: number): { pk: B32[]; r: B32[]; k: bigint } {
  const k = BigInt(leaf); // bind key id to leaf index
  const r = [randomizer(master, leaf, 0), randomizer(master, leaf, 1), randomizer(master, leaf, 2)];
  const pk: B32[] = [];
  for (let i = 0; i < OBS_WOTS_L; i++) {
    const ski = sk(master, leaf, i);
    pk.push(chain(ski, OBS_WOTS_W_MINUS_1, 0, r, k));
  }
  return { pk, r, k };
}

export function leafCommitment(r: B32[], k: bigint, pk: B32[]): B32 {
  // keccak256(abi.encodePacked(r, k, pk)) -- but r and pk are dynamic arrays.
  // Solidity encodePacked for dynamic arrays packs elements tightly in order.
  const parts: Hex[] = [];
  for (const x of r) parts.push(x);
  parts.push(b32(k));
  for (const x of pk) parts.push(x);
  return H(concat(parts as [`0x${string}`, ...`0x${string}`[]]));
}

export function signWots(actionHash: B32, master: B32, leaf: number): { sigma: B32[]; pk: B32[]; r: B32[]; k: bigint } {
  const { pk, r, k } = genKeyMaterial(master, leaf);
  const B = messageDigits(actionHash);
  const sigma: B32[] = [];
  for (let i = 0; i < OBS_WOTS_L; i++) {
    const bi = Number(B[i]);
    const ski = sk(master, leaf, i);
    sigma.push(chain(ski, bi, 0, r, k));
  }
  return { sigma, pk, r, k };
}

export function merkleRoot(leaves: B32[]): B32 {
  if (leaves.length === 0) throw new Error("no leaves");
  let level = [...leaves];
  while (level.length > 1) {
    if (level.length % 2 === 1) level.push(("0x" + "00".repeat(32)) as B32);
    const next: B32[] = [];
    for (let i = 0; i < level.length; i += 2) {
      next.push(H(encodePacked(["bytes32", "bytes32"], [level[i], level[i + 1]])) as B32);
    }
    level = next;
  }
  return level[0];
}

export function merkleProof(leaves: B32[], index: number): B32[] {
  let level = [...leaves];
  let idx = index;
  const proof: B32[] = [];
  while (level.length > 1) {
    if (level.length % 2 === 1) level.push(("0x" + "00".repeat(32)) as B32);
    const sibling = idx % 2 === 0 ? level[idx + 1] : level[idx - 1];
    proof.push(sibling);
    const next: B32[] = [];
    for (let i = 0; i < level.length; i += 2) {
      next.push(H(encodePacked(["bytes32", "bytes32"], [level[i], level[i + 1]])) as B32);
    }
    level = next;
    idx = Math.floor(idx / 2);
  }
  return proof;
}

export function buildObsWotsTree(master: B32, leafCount = OBS_WOTS_LEAVES) {
  const leaves: B32[] = [];
  const cache: Array<{ pk: B32[]; r: B32[]; k: bigint }> = [];
  for (let leaf = 0; leaf < leafCount; leaf++) {
    const km = genKeyMaterial(master, leaf);
    cache.push(km);
    leaves.push(leafCommitment(km.r, km.k, km.pk));
  }
  return { root: merkleRoot(leaves), leaves, cache, height: Math.log2(leafCount) };
}

export function obsTransferActionHash(args: { chainId: bigint; contract: Address; from: Address; to: Address; value: bigint; wotsNonce: bigint }): B32 {
  // keccak256(abi.encode(PQC_ACTION_TRANSFER, block.chainid, address(this), from, to, value, wotsNonces[from]))
  // Need the actual action constant. From source: PQC_ACTION_TRANSFER is bytes32 constant.
  return H(encodeAbiParameters(
    [{ type: "bytes32" }, { type: "uint256" }, { type: "address" }, { type: "address" }, { type: "address" }, { type: "uint256" }, { type: "uint256" }],
    [OBS_PQC_ACTION_TRANSFER, args.chainId, args.contract, args.from, args.to, args.value, args.wotsNonce],
  )) as B32;
}

// constants copied from source
export const OBS_PQC_ACTION_TRANSFER = keccak256(encodePacked(["string"], ["OBS_PQC_TRANSFER_V1"])) as B32;
