/**
 * Universal PQC (WOTS+) consent signing for every UI flow.
 *
 * Scheme (identical construction to the loan contract's verified
 * pqcSeed/pqcDigest pair, generalized to any contract address):
 *   seed   = keccak256(abi.encodePacked(contract, chainId, user))
 *   root_i = keccak256(abi.encode("pq-master", user, i))     (see wots.ts)
 *   digest = keccak256(abi.encode(contract, chainId, user,
 *                                 keccak256(action), arg1, arg2, i, nextPkHash))
 *   sig    = WOTS+ sign(digest, root_i, seed)                (67 words)
 *
 * Where a contract verifies this signature on-chain (the loan market for
 * enrolled wallets), the UI submits it with the transaction. Everywhere
 * else the signature is a locally generated, self-verifying consent
 * attestation: the UI labels it as such and never claims on-chain
 * enforcement the contract does not implement.
 */
import {
  encodeAbiParameters,
  encodePacked,
  keccak256,
  stringToBytes,
  type Address,
} from "viem";
import {
  loanKeyMaster,
  pkHashOf,
  publicKey,
  sign,
  verify,
  type Bytes32,
} from "./wots";

export const PQC_CHAIN_ID = 42161n;

/** Per-contract identity seed (loan-verified formula, generalized). */
export function pqcSeedFor(contract: Address, user: Address): Bytes32 {
  return keccak256(
    encodePacked(["address", "uint256", "address"], [contract, PQC_CHAIN_ID, user]),
  ) as Bytes32;
}

/** Action digest (loan-verified abi.encode layout, generalized). */
export function pqcDigestFor(opts: {
  contract: Address;
  user: Address;
  action: string;
  arg1: bigint;
  arg2: bigint;
  index: bigint;
  nextPkHash: Bytes32;
}): Bytes32 {
  return keccak256(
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
        opts.contract,
        PQC_CHAIN_ID,
        opts.user,
        keccak256(stringToBytes(opts.action)),
        opts.arg1,
        opts.arg2,
        opts.index,
        opts.nextPkHash,
      ],
    ),
  ) as Bytes32;
}

export interface PqcConsentProof {
  contract: Address;
  user: Address;
  action: string;
  arg1: string;
  arg2: string;
  index: number;
  seed: Bytes32;
  digest: Bytes32;
  pkHash: Bytes32;
  nextPkHash: Bytes32;
  /** Full 67-word WOTS+ signature (kept in memory / copied on demand). */
  sig: Bytes32[];
  /** Local self-check: signature verifies against its own public key. */
  verified: boolean;
}

/** Sign one consent attestation for (contract, action, arg1, arg2). */
export function signPqcConsent(opts: {
  user: Address;
  contract: Address;
  action: string;
  arg1: bigint;
  arg2: bigint;
  index?: number;
}): PqcConsentProof {
  const index = opts.index ?? 0;
  const seed = pqcSeedFor(opts.contract, opts.user);
  const root = loanKeyMaster(opts.user, index);
  const pkHash = pkHashOf(publicKey(root, seed));
  const nextPkHash = pkHashOf(publicKey(loanKeyMaster(opts.user, index + 1), seed));
  const digest = pqcDigestFor({
    contract: opts.contract,
    user: opts.user,
    action: opts.action,
    arg1: opts.arg1,
    arg2: opts.arg2,
    index: BigInt(index),
    nextPkHash,
  });
  const sig = sign(digest, root, seed);
  return {
    contract: opts.contract,
    user: opts.user,
    action: opts.action,
    arg1: opts.arg1.toString(),
    arg2: opts.arg2.toString(),
    index,
    seed,
    digest,
    pkHash,
    nextPkHash,
    sig,
    verified: verify(digest, sig, seed, publicKey(root, seed)),
  };
}
