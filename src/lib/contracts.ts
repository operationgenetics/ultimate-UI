import type { Address } from "viem";

/** The single chain every contract in this app lives on. */
export const CHAIN_ID = 42161;
export const CHAIN_NAME = "Arbitrum One";
const envRpc = process.env.NEXT_PUBLIC_RPC_URL?.trim();
const DEFAULT_RPC_URL = "https://arb1.arbitrum.io/rpc";
export const RPC_URL =
  envRpc && /^https?:\/\//.test(envRpc) ? envRpc : DEFAULT_RPC_URL;
if (envRpc && RPC_URL !== envRpc) {
  console.warn(`[contracts] ignoring malformed NEXT_PUBLIC_RPC_URL="${envRpc}" — using the public default. Set a dedicated RPC in production.`);
} else if (!envRpc) {
  console.warn(
    "[contracts] NEXT_PUBLIC_RPC_URL is unset — using the rate-limited public Arbitrum RPC. Set a dedicated RPC URL for production.",
  );
}
export const EXPLORER = "https://arbiscan.io";

/**
 * Base URL for the indexer JSON API. Empty means same origin (the default when
 * the UI and the indexer run together on one Node host). A static export
 * hosted on IPFS/ENS has no /api routes, so it must set
 * NEXT_PUBLIC_API_BASE_URL to an external indexer.
 */
const envApiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
export const API_BASE = envApiBase ? envApiBase.replace(/\/+$/, "") : "";
export const apiUrl = (path: string) => `${API_BASE}${path}`;

/** IPFS helper — used for token artwork. */
export const LP_IMAGE_CID = "bafybeibwefcd3zidp4echnjpjd4xtepif7fivxpp3dsvtlxvxoum5z7jqu";
export const LP_IMAGE_IPFS = `ipfs://${LP_IMAGE_CID}`;
/** Public IPFS gateway (env-overridable). Filebase's gateway serves content
 *  directly (no service-worker redirect), so links work in mobile webviews too. */
const envGateway = process.env.NEXT_PUBLIC_IPFS_GATEWAY?.trim();
export const IPFS_GATEWAY = envGateway
  ? (envGateway.endsWith("/") ? envGateway : `${envGateway}/`)
  : "https://ipfs.filebase.io/ipfs/";
export const ipfsUrl = (cid: string, gateway = IPFS_GATEWAY) =>
  `${gateway}${cid}`;
/** Absolute IPFS URLs (metadata/social previews, external links). */
export const LP_IMAGE_IPFS_URL = ipfsUrl(LP_IMAGE_CID);
/** Same-origin artwork bundled with the static export: works on every gateway,
 *  including path gateways and wallet webviews, with no external dependency.
 *  The -256 variants are downsized for in-app avatars (32–80px): lp.jpg goes
 *  616K → ~6K. Full-size files stay in public/artwork for OG/IPFS pinning. */
export const LP_IMAGE_URL = "/artwork/lp-256.jpg";

/** OBS (Obscura) token artwork on IPFS. */
export const OBS_IMAGE_CID = "bafybeiecpsmhrbrw75xd2did3fhwp4ybgetah7lu3v3wy6vgrogarbq2lq";
export const OBS_IMAGE_IPFS = `ipfs://${OBS_IMAGE_CID}`;
export const OBS_IMAGE_IPFS_URL = ipfsUrl(OBS_IMAGE_CID);
export const OBS_IMAGE_URL = "/artwork/obs-256.png";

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

/**
 * Canonical Arbitrum One deployments. Addresses can be overridden per contract via env (see below).
 *
 * This is the redeployed set supplied by the project owner and verified live
 * (block ~535,554,000): every address has bytecode, the recovered ABI
 * selectors are present (except the documented Iskon/OBS deltas in
 * tests/chain.test.ts), and cross-links resolve inside the set — loan.OBS()
 * is the new OBS, POS.obsToken()/pqcVerifier() are the new OBS/WOTS+,
 * Corral.pqcVerifier() and Iskon.obsWotsVerifier() are the new WOTS+.
 * The earlier deployment set remains reachable via NEXT_PUBLIC_*_ADDRESS.
 */
const CONTRACTS_BASE: Record<ContractKey, ContractMeta> = {
  obs: {
    key: "obs",
    name: "Obscura (OBS)",
    short: "OBS",
    address: "0x57f77AeD5605Be539C055A56fB267D38d794Ec4A",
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
    address: "0x5158443984BC23AAEdcc920Ee39e3f2fEA1E4588",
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
    address: "0x704E66Cd783F0C5892bC649876f470a04331cA9E",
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
    address: "0xaFeBD23Dc7b908bfB0C6eE411d6A6dBb7BBc364c",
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
    address: "0x689d8c105bbD958a74dA485eFdd845D8b6345cFF",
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
    address: "0xFc5314058D38E28291b6C97B2cdb6Ba462CCc54A",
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
    address: "0x9d7561cC884b26630CBf16aCbba2A70C57C99171",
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
    address: "0xE797761C61250E85bbBe182ce4fC33943bD6886F",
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
    address: "0xA47Be0FcEC10a57a1E2E509a5D4d5DB54fa8a566",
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
    address: "0x2A9798212be072aC450e548D8520433DEF78aC80",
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
    address: "0xd40659072c07496a09A2Ff2FD5338654bcb9B51A",
    role: "Epoch research DAO",
    blurb:
      "DAI-funded research epochs: contribute DAI, propose projects per epoch, execute or cancel once the epoch decides.",
    accent: "cyan",
    href: "/daos/ant",
  },
};

/** Validate an address override; bad values are ignored (with a warning) rather than breaking the app. */
function envAddress(name: string, value: string | undefined): Address | undefined {
  const v = value?.trim();
  if (!v) return undefined;
  if (!/^0x[0-9a-fA-F]{40}$/.test(v)) {
    console.warn(`[contracts] ignoring invalid ${name}="${v}" (expected 0x + 40 hex chars)`);
    return undefined;
  }
  return v as Address;
}

// NEXT_PUBLIC_* values must be referenced statically: Next inlines them at
// build time, so a dynamic process.env[...] lookup would be undefined in the
// browser bundle.
const ENV_ADDRESSES: Partial<Record<ContractKey, Address>> = {
  obs: envAddress("NEXT_PUBLIC_OBS_ADDRESS", process.env.NEXT_PUBLIC_OBS_ADDRESS),
  wots: envAddress("NEXT_PUBLIC_WOTS_ADDRESS", process.env.NEXT_PUBLIC_WOTS_ADDRESS),
  loan: envAddress("NEXT_PUBLIC_LOAN_ADDRESS", process.env.NEXT_PUBLIC_LOAN_ADDRESS),
  bee: envAddress("NEXT_PUBLIC_BEE_ADDRESS", process.env.NEXT_PUBLIC_BEE_ADDRESS),
  pos: envAddress("NEXT_PUBLIC_POS_ADDRESS", process.env.NEXT_PUBLIC_POS_ADDRESS),
  corral: envAddress("NEXT_PUBLIC_CORRAL_ADDRESS", process.env.NEXT_PUBLIC_CORRAL_ADDRESS),
  grow: envAddress("NEXT_PUBLIC_GROW_ADDRESS", process.env.NEXT_PUBLIC_GROW_ADDRESS),
  iskon: envAddress("NEXT_PUBLIC_ISKON_ADDRESS", process.env.NEXT_PUBLIC_ISKON_ADDRESS),
  dac: envAddress("NEXT_PUBLIC_DAC_ADDRESS", process.env.NEXT_PUBLIC_DAC_ADDRESS),
  forest: envAddress("NEXT_PUBLIC_FOREST_ADDRESS", process.env.NEXT_PUBLIC_FOREST_ADDRESS),
  ant: envAddress("NEXT_PUBLIC_ANT_ADDRESS", process.env.NEXT_PUBLIC_ANT_ADDRESS),
};

/** Contract registry with env overrides applied: NEXT_PUBLIC_<KEY>_ADDRESS wins over the default. */
export const CONTRACTS: Record<ContractKey, ContractMeta> = Object.fromEntries(
  (Object.entries(CONTRACTS_BASE) as [ContractKey, ContractMeta][]).map(([key, meta]) => [
    key,
    { ...meta, address: ENV_ADDRESSES[key] ?? meta.address },
  ]),
) as Record<ContractKey, ContractMeta>;

export const CONTRACT_LIST = Object.values(CONTRACTS);

/** Resolve a deployed address back to its registry key (case-insensitive). */
export const contractKeyByAddress = (address: string): ContractKey | undefined =>
  CONTRACT_LIST.find((c) => c.address.toLowerCase() === address.toLowerCase())?.key;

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
