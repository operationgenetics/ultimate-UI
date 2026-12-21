import type { Address } from "viem";

/** The single chain every contract in this app lives on. */
export const CHAIN_ID = 42161;
export const CHAIN_NAME = "Arbitrum One";
const envRpc = process.env.NEXT_PUBLIC_RPC_URL?.trim();
export const RPC_URL = envRpc || "https://arb1.arbitrum.io/rpc";
export const EXPLORER = "https://arbiscan.io";

/** IPFS helper — used for the LP / monthly-voting token artwork. */
export const LP_IMAGE_CID = "bafybeibwefcd3zidp4echnjpjd4xtepif7fivxpp3dsvtlxvxoum5z7jqu";
export const LP_IMAGE_IPFS = `ipfs://${LP_IMAGE_CID}`;
export const ipfsUrl = (cid: string, gateway = "https://ipfs.io/ipfs/") =>
  `${gateway}${cid}`;
export const LP_IMAGE_URL = ipfsUrl(LP_IMAGE_CID);

export type ContractKey =
  | "obs"
  | "wots"
  | "loan"
  | "bee"
  | "pos"
  | "corral"
  | "grow"
  | "iskon"
  | "dac"
  | "forest"
  | "ant";

export interface ContractMeta {
  key: ContractKey;
  name: string;
  short: string;
  address: Address;
  role: string;
  /** one-line description shown on cards */
  blurb: string;
  accent: string; // tailwind-friendly accent colour
  href?: string;
}

export const CONTRACTS: Record<ContractKey, ContractMeta> = {
  obs: {
    key: "obs",
    name: "Obscura (OBS)",
    short: "OBS",
    address: "0x0EBa7906FbEF9cba9B18A25e407A004A7dd9eAc8",
    role: "Core token",
    blurb:
      "ERC-20 with a DAI bonding curve, EIP-2612 permits and delegated voting power. Buy against the curve, exit back to DAI, delegate votes to any address.",
    accent: "emerald",
    href: "/token",
  },
  wots: {
    key: "wots",
    name: "PQC WOTS+ Verifier",
    short: "WOTS+",
    address: "0x13C5E242e0dE4edB17Eba6eB466Fb8Cda6440c92",
    role: "Post-quantum verifier",
    blurb:
      "On-chain Winternitz One-Time Signature (WOTS+) and Merkle proof verifier — the quantum-resistant signature layer used by OBS, the PoS terminal and Corral Farm DAO.",
    accent: "violet",
    href: "/pqc",
  },
  loan: {
    key: "loan",
    name: "Loan App",
    short: "LOANS",
    address: "0x1c8E59AE1a511345955Ef1E789d1Ffb726Ef4745",
    role: "Lending market",
    blurb:
      "Over-collateralised OBS lending with credit-score tiers, dynamic LTV, interest accrual, insurance reserve, liquidations and PQC key registration.",
    accent: "sky",
    href: "/loans",
  },
  pos: {
    key: "pos",
    name: "Point of Sale",
    short: "POS",
    address: "0x54761ec912927b39b5935d4cda75265c23876e5b",
    role: "Payments terminal",
    blurb:
      "Merchant checkout that accepts OBS and records post-quantum consent proofs so each payment can be replayed and audited on-chain.",
    accent: "amber",
    href: "/pos",
  },
  bee: {
    key: "bee",
    name: "Bee DAO",
    short: "BEE",
    address: "0x8Ba629324dc888F0Ace5767fAE36C87e1F710a93",
    role: "Funding DAO",
    blurb:
      "Proposal + project DAO with milestone-based payouts, quorum percentage, vault deposits and completion votes.",
    accent: "yellow",
    href: "/daos/bee",
  },
  corral: {
    key: "corral",
    name: "Corral Farm DAO",
    short: "CORRAL",
    address: "0xfb2822b86707ed4d4d50c9b5507e78f037bd528c",
    role: "Monthly farm DAO",
    blurb:
      "Monthly governance with commit-reveal voting, member staking, capped spend windows and PQC-authorised finalisation.",
    accent: "lime",
    href: "/daos/corral",
  },
  grow: {
    key: "grow",
    name: "USA Vertical Grow",
    short: "GROW",
    address: "0xD8F809e73c0D65894CE5ca64Cea871dC8E9608e6",
    role: "Grow-op DAO",
    blurb:
      "Deposit DAI or OBS into the grow-op vault, join the member roster and vote on monthly proposals. Admin wallet can be rotated or frozen.",
    accent: "green",
    href: "/daos/grow",
  },
  iskon: {
    key: "iskon",
    name: "Off-Grid Iskon DAO",
    short: "ISKON",
    address: "0x065daAC1da822B884B2B96BBD92b6C8e23A0Db3e",
    role: "Mutual-aid DAO",
    blurb:
      "Sponsor-approved membership, meal-based monthly disbursements, master-controller handover and treasury sweeping — all denominated in the OBS vault token.",
    accent: "teal",
    href: "/daos/iskon",
  },
  dac: {
    key: "dac",
    name: "DAC DAO",
    short: "DAC",
    address: "0xb5FC8408ff9b2FAFb249D39C4c198d4C906F0DEC",
    role: "LP + milestone DAO",
    blurb:
      "Holds the ecosystem LP share: deposit OBS, receive LP, claim monthly epochs and vote with LP weight. Milestone tranches fund projects via EIP-712 intents.",
    accent: "fuchsia",
    href: "/daos/dac",
  },
  forest: {
    key: "forest",
    name: "Arizona Forestation DAO",
    short: "FOREST",
    address: "0x705e75701a014e23e43f4349D50497f4d78901df",
    role: "Reforestation DAO",
    blurb:
      "Monthly voting-weight ballots on planting proposals — execute to fund, or time out an expired proposal.",
    accent: "emerald",
    href: "/daos/forest",
  },
  ant: {
    key: "ant",
    name: "Antarctica DAO",
    short: "ANT",
    address: "0x97dc000EBCaE35C840a5B69DDD255286Ced0a7AE",
    role: "Epoch research DAO",
    blurb:
      "DAI-funded research epochs: contribute DAI, propose projects per epoch, execute or cancel once the epoch decides.",
    accent: "cyan",
    href: "/daos/ant",
  },
};

export const CONTRACT_LIST = Object.values(CONTRACTS);

export const DAO_KEYS: ContractKey[] = ["bee", "corral", "grow", "iskon", "dac", "forest", "ant"];

export const DAOS = DAO_KEYS.map((k) => CONTRACTS[k]);

/** The LP share used for monthly voting across every DAO (DAC DAO's lpBalances). */
export const LP_TOKEN = {
  contract: CONTRACTS.dac,
  /** DAC DAO exposes lpBalances(address) and LPClaimed(address,uint256) */
  balanceFn: "lpBalances",
  image: LP_IMAGE_URL,
  ipfs: LP_IMAGE_IPFS,
  cid: LP_IMAGE_CID,
} as const;

export const explorerAddress = (a: string) => `${EXPLORER}/address/${a}`;
export const explorerTx = (h: string) => `${EXPLORER}/tx/${h}`;
