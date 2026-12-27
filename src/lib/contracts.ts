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
  | "ant"
  | "art"
  | "water"
  | "ecobrick"
  | "hemp"
  | "leyline"
  | "mexico"
  | "vault";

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
 * The 14 DAO entries are the fresh spec-compliant suite deployed 2026-12-27
 * (BatchDeployer 0xFb58d8CEC9880AaF5AEee58670E754fD636F1EeF, 3 batch txs):
 * every DAO shares the unified AntarcticICE interface (zero-arg constructors,
 * OBS vault, monthly LP, hybrid PQC robot authorization). Runtime bytecode of
 * all 14 matches the compiled artifacts byte-for-byte.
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
    href: "/console",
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
    name: "Bee Habitat DAO",
    short: "BEE",
    address: "0x57623246681aa94bc829be0a1c729c62047d3220",
    role: "Funding DAO",
    blurb:
      "Spec-compliant Bee Habitat DAO: 100 monthly LP (expires each 30-day epoch), 50 LP to propose, 1:1 LP voting, and an OBS vault unlocked only when the OBS bonding curve reaches 5,000,000,000 DAI.",
    accent: "yellow",
    href: "/daos/bee",
  },
  corral: {
    key: "corral",
    name: "OBS Corral Farm DAO",
    short: "CORRAL",
    address: "0xa4ae508edc0e9699da625a220c645f2b005d8bd0",
    role: "Farm DAO",
    blurb:
      "Spec-compliant Corral Farm DAO: monthly LP governance, project-tranche proposals, and robot-authorized milestone spending gated by ECDSA + PQC/WOTS after the 5B DAI curve unlock.",
    accent: "lime",
    href: "/daos/corral",
  },
  grow: {
    key: "grow",
    name: "USA Vertical Grow DAO",
    short: "GROW",
    address: "0x27b4249f96ca0a055591eac7a1ff5fda9868a3bc",
    role: "Grow-op DAO",
    blurb:
      "Spec-compliant USA Vertical Grow DAO: join to claim 100 LP per month, propose with 50 LP, vote 1 LP = 1 vote, and fund OBS vault tranches released by the robot under hardcoded rules.",
    accent: "green",
    href: "/daos/grow",
  },
  iskon: {
    key: "iskon",
    name: "Vertical Grow India Iskon DAO",
    short: "ISKON",
    address: "0x69b1bb152aa53946ff5e733de3313d5f1dbd73d0",
    role: "Grow-op DAO",
    blurb:
      "Spec-compliant Vertical Grow India Iskon DAO: open membership, expiring monthly LP, project/milestone proposals and a locked OBS vault with hybrid PQC robot authorization.",
    accent: "teal",
    href: "/daos/iskon",
  },
  dac: {
    key: "dac",
    name: "Direct Air Capture DAO",
    short: "DAC",
    address: "0x7038eac444333361d50888f2ea9b0f3e012a523f",
    role: "Direct air capture DAO",
    blurb:
      "Spec-compliant Direct Air Capture DAO: 100 LP issued monthly (expires if unused), 50 LP proposal cost, 1:1 LP voting and a vault that unlocks at 5,000,000,000 DAI on the OBS bonding curve.",
    accent: "fuchsia",
    href: "/daos/dac",
  },
  forest: {
    key: "forest",
    name: "Arizona Forestation DAO",
    short: "FOREST",
    address: "0x8ff8b865a29d433f957d4f9f063a68b072013e93",
    role: "Reforestation DAO",
    blurb:
      "Spec-compliant Arizona Forestation DAO: monthly LP ballots on planting proposals, OBS vault deposits, and robot-executed project tranches after curve unlock.",
    accent: "emerald",
    href: "/daos/forest",
  },
  ant: {
    key: "ant",
    name: "Antarctic ICE DAO",
    short: "ANT",
    address: "0xf4f0009520dd8ed319ab6b2c2021a27a01d527e7",
    role: "Antarctic research DAO",
    blurb:
      "Spec-compliant Antarctic ICE DAO: monthly LP governance, project/milestone proposals, and a locked OBS vault released only by hybrid ECDSA + PQC robot authorization once the curve reaches 5B DAI.",
    accent: "cyan",
    href: "/daos/ant",
  },
  art: {
    key: "art",
    name: "Arizona Art DAO",
    short: "ART",
    address: "0x325cab606eaaae9691dcc57b9b0e685c6ef0e183",
    role: "Community art DAO",
    blurb:
      "Spec-compliant Arizona Art DAO: open membership with 100 expiring LP per month, 50 LP proposals, 1:1 LP voting, and an OBS vault with robot-authorized milestone tranches.",
    accent: "rose",
    href: "/daos/art",
  },
  water: {
    key: "water",
    name: "Arizona Watergen DAO",
    short: "WATER",
    address: "0x81d642336d35cc6fe3a1b04c5f68f7b0572a40c7",
    role: "Water generation DAO",
    blurb:
      "Spec-compliant Arizona Watergen DAO: monthly LP governance, milestone-based project proposals and a curve-locked OBS vault with hybrid PQC robot execution.",
    accent: "sky",
    href: "/daos/water",
  },
  ecobrick: {
    key: "ecobrick",
    name: "EcoBrick DAO",
    short: "ECOBRICK",
    address: "0xb7fd11450b59d1219e98e3321341580b41c64efa",
    role: "Eco-building DAO",
    blurb:
      "Spec-compliant EcoBrick DAO: joinDAO issues 100 LP for the current epoch, proposals cost 50 LP, votes weight 1:1 by LP, and OBS vault spending follows hardcoded project rules.",
    accent: "amber",
    href: "/daos/ecobrick",
  },
  hemp: {
    key: "hemp",
    name: "Hemp Off-Grid DAO",
    short: "HEMP",
    address: "0x354ccf6b931ea31279c0851460482c3330187760",
    role: "Off-grid hemp DAO",
    blurb:
      "Spec-compliant Hemp Off-Grid DAO: expiring monthly LP, LP-weighted governance, and a locked OBS vault unlocked at 5,000,000,000 DAI on the OBS bonding curve.",
    accent: "lime",
    href: "/daos/hemp",
  },
  leyline: {
    key: "leyline",
    name: "Ley Line Ziggurat DAO",
    short: "LEYLINE",
    address: "0xf22c3c374586fdb4d16400cc5b2c9380547e3b70",
    role: "Community project DAO",
    blurb:
      "Spec-compliant Ley Line Ziggurat DAO: monthly LP issuance, 50 LP proposals, 1:1 LP voting, and robot-authorized project tranches from the OBS vault.",
    accent: "violet",
    href: "/daos/leyline",
  },
  mexico: {
    key: "mexico",
    name: "Mexico Off Grid Vertical Grows",
    short: "Mexico",
    address: "0x350bf52336638daaf0cf80b8ef1e581aa364dc40",
    role: "Off-grid vertical grows",
    blurb:
      "Spec-compliant Mexico Off Grid Vertical Grows DAO: monthly LP governance, milestone proposals and a curve-locked OBS vault with hybrid ECDSA + PQC robot spending rules.",
    accent: "orange",
    href: "/daos/mexico",
  },
  vault: {
    key: "vault",
    name: "Non-Perishable World Vault DAO",
    short: "VAULT",
    address: "0x77ca4fd1b3b7fb03a8831be30127c67a527269a3",
    role: "World vault DAO",
    blurb:
      "Spec-compliant Non-Perishable World Vault DAO: monthly LP governance, project/milestone proposals, and an OBS vault that unlocks at 5B DAI on the bonding curve.",
    accent: "slate",
    href: "/daos/vault",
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
  art: envAddress("NEXT_PUBLIC_ART_ADDRESS", process.env.NEXT_PUBLIC_ART_ADDRESS),
  water: envAddress("NEXT_PUBLIC_WATER_ADDRESS", process.env.NEXT_PUBLIC_WATER_ADDRESS),
  ecobrick: envAddress("NEXT_PUBLIC_ECOBRICK_ADDRESS", process.env.NEXT_PUBLIC_ECOBRICK_ADDRESS),
  hemp: envAddress("NEXT_PUBLIC_HEMP_ADDRESS", process.env.NEXT_PUBLIC_HEMP_ADDRESS),
  leyline: envAddress("NEXT_PUBLIC_LEYLINE_ADDRESS", process.env.NEXT_PUBLIC_LEYLINE_ADDRESS),
  mexico: envAddress("NEXT_PUBLIC_MEXICO_ADDRESS", process.env.NEXT_PUBLIC_MEXICO_ADDRESS),
  vault: envAddress("NEXT_PUBLIC_VAULT_ADDRESS", process.env.NEXT_PUBLIC_VAULT_ADDRESS),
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

export const DAO_KEYS: ContractKey[] = ["bee", "corral", "grow", "iskon", "dac", "forest", "ant", "art", "water", "ecobrick", "hemp", "leyline", "mexico", "vault"];

export const DAOS = DAO_KEYS.map((k) => CONTRACTS[k]);

/**
 * Monthly LP governance rail. Every spec DAO issues 100 LP per member per
 * 30-day epoch via joinDAO() / claimMonthlyLP(); unused LP expires at epoch end.
 */
export const LP_TOKEN = {
  dac: {
    contract: CONTRACTS.dac,
    monthlyAmountFn: "LP_MONTHLY_AMOUNT",
    balanceFn: "monthlyLpBalance",
    claimedFn: "monthlyClaimed",
    weightFn: "getVotingWeight",
    epochFn: "getCurrentEpoch",
  },
} as const;

export const explorerAddress = (a: string) => `${EXPLORER}/address/${a}`;
export const explorerTx = (h: string) => `${EXPLORER}/tx/${h}`;
