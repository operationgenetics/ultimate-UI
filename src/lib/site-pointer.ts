import type { Address } from "viem";

/**
 * SitePointer contract (contracts/site-pointer.sol).
 * ABI is hand-recorded here; the address is injected via
 * NEXT_PUBLIC_SITE_POINTER_ADDRESS (set it after deploying).
 */
export const SITE_POINTER_ABI = [
  {
    type: "function",
    name: "owner",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
  {
    type: "function",
    name: "siteUrl",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "setSite",
    stateMutability: "nonpayable",
    inputs: [{ name: "", type: "string" }],
    outputs: [],
  },
  {
    type: "event",
    name: "SiteSet",
    anonymous: false,
    inputs: [
      { name: "updater", type: "address", indexed: true },
      { name: "url", type: "string", indexed: false },
    ],
  },
] as const;

/** Address of the deployed SitePointer; unset/invalid means the card is hidden. */
export function getSitePointerAddress(): Address | undefined {
  const a = process.env.NEXT_PUBLIC_SITE_POINTER_ADDRESS?.trim();
  if (!a) return undefined;
  if (!/^0x[0-9a-fA-F]{40}$/.test(a)) {
    console.warn(`[site-pointer] ignoring invalid NEXT_PUBLIC_SITE_POINTER_ADDRESS="${a}"`);
    return undefined;
  }
  return a as Address;
}
