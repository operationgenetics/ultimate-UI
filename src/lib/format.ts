import { formatUnits } from "viem";

export const shortAddr = (a?: string, size = 4) =>
  a ? `${a.slice(0, 2 + size)}…${a.slice(-size)}` : "—";

/**
 * Normalize a typed decimal amount. A comma is the decimal mark in many
 * locales, so it is never simply deleted (that turns "1,5" into 15, a 10x
 * amount): a single comma with no dot becomes a dot. Anything ambiguous
 * (several commas, or both marks) is left as-is so the caller's parseUnits
 * rejects it with a visible "invalid amount" hint instead of guessing.
 */
export const normalizeAmountInput = (raw: string): string => {
  const kept = raw.replace(/[^0-9.,]/g, "");
  if (!kept.includes(",")) return kept;
  const singleComma = kept.indexOf(",") === kept.lastIndexOf(",");
  return singleComma && !kept.includes(".") ? kept.replace(",", ".") : kept;
};

export const isAddress = (a?: string) => /^0x[0-9a-fA-F]{40}$/.test(a ?? "");

/** Format a bigint token amount with the given decimals. */
export const fmt = (v?: unknown, decimals = 18, dp = 4) => {
  if (v === undefined || v === null) return "—";
  if (typeof v !== "bigint") {
    // Never render "[object Object]" for a failed read.
    return typeof v === "number" || typeof v === "string" ? String(v) : "—";
  }
  const s = formatUnits(v, decimals);
  const [i, f = ""] = s.split(".");
  const grouped = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return dp > 0 && f ? `${grouped}.${f.slice(0, dp)}` : grouped;
};

/** Whole-token display, e.g. 1,000.00 OBS */
export const fmtFull = (v?: bigint, decimals = 18, dp = 2) => fmt(v, decimals, dp);

export const fmtUsd = (v?: bigint, decimals = 18, priceUsd = 0) => {
  if (v === undefined) return "—";
  const n = Number(formatUnits(v, decimals)) * priceUsd;
  return n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 });
};

export const pct = (bps?: bigint, dp = 2) =>
  bps === undefined ? "—" : `${(Number(bps) / 100).toFixed(dp)}%`;

export const timeAgo = (ms?: number) => {
  if (!ms) return "—";
  const s = Math.floor((Date.now() - ms) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export const fromSeconds = (s?: bigint) => {
  if (s === undefined) return "—";
  const n = Number(s);
  if (n <= 0) return "—";
  const d = Math.floor(n / 86400);
  const h = Math.floor((n % 86400) / 3600);
  const m = Math.floor((n % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

/** Decode an on-chain `bytes` blob that carries a UTF-8 string (heimdall reports many getters as bytes). */
export const bytesToString = (v?: unknown): string => {
  if (typeof v !== "string" || !v.startsWith("0x")) return "";
  try {
    const hex = v.slice(2);
    if (!hex) return "";
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    return new TextDecoder().decode(bytes).replace(/\0+$/, "");
  } catch {
    return "";
  }
};

/** If an on-chain `bytes` value is actually ABI-encoded string/uint, unwrap it. */
export const unwrapBytes = (v?: unknown): unknown => {
  if (typeof v !== "string" || !v.startsWith("0x") || v.length < 66) return v;
  // ABI string: offset(32) len(32) data
  try {
    const word = (i: number) => BigInt(`0x${v.slice(2 + i * 64, 2 + i * 64 + 64)}`);
    const offset = Number(word(0));
    if (offset === 0 || offset > 1024) return v;
    const len = Number(word(offset / 32));
    if (len === 0 || len > 4096 || 64 + len * 2 > v.length) return v;
    const start = 2 + (offset + 32) * 2;
    const hex = v.slice(start, start + len * 2);
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    const s = new TextDecoder().decode(bytes);
    if (!/[^\x00-\x08\x0e-\x1f]/.test(s)) return v;
    return s;
  } catch {
    return v;
  }
};
