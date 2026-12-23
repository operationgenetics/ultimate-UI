import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { timingSafeEqual } from "node:crypto";

/** Shared validation/error helpers for the indexer API routes. */

export class ApiError extends Error {
  status: number;
  headers?: Record<string, string>;
  constructor(message: string, status = 400, headers?: Record<string, string>) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}

/** Integer query param in [1, max]; rejects NaN/fractions/negatives (SQLite would 500 or dump). */
export function parseLimit(raw: string | null, fallback = 50, max = 500): number {
  if (raw === null || raw === "") return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > max) {
    throw new ApiError(`limit must be an integer between 1 and ${max}`);
  }
  return n;
}

export function parseOffset(raw: string | null): number {
  if (raw === null || raw === "") return 0;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 1_000_000) {
    throw new ApiError("offset must be a non-negative integer up to 1000000");
  }
  return n;
}

/** Escape LIKE wildcards so `q` matches literally (pair with ESCAPE '\'). */
export const escapeLike = (s: string) => s.replace(/[\\%_]/g, (m) => `\\${m}`);

/**
 * CORS for the public read routes. The designed deployment splits the static
 * UI (IPFS/ENS) from this indexer, so the browser reads these cross-origin;
 * the data is public and no credentials are used. INDEXER_CORS_ORIGIN can pin
 * the single allowed UI origin; default `*` matches the public-data model.
 */
export function publicCorsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": process.env.INDEXER_CORS_ORIGIN?.trim() || "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-sync-secret",
    Vary: "Origin",
  };
}

/** Public GET responses: CORS + a short shared-cache window (data is
 *  indexer-backed and refreshed continuously; reads never mutate). */
export function withPublicHeaders(response: NextResponse): NextResponse {
  for (const [k, v] of Object.entries(publicCorsHeaders())) response.headers.set(k, v);
  response.headers.set("Cache-Control", "public, s-maxage=10, stale-while-revalidate=30");
  return response;
}

export function apiError(e: unknown): NextResponse {
  // Re-throw Next.js internal errors (e.g. the connection() prerender bail-out)
  // so the framework handles them instead of this catch turning them into 500s.
  unstable_rethrow(e);
  if (e instanceof ApiError) {
    return NextResponse.json(
      { ok: false, error: e.message },
      { status: e.status, headers: { ...publicCorsHeaders(), ...(e.headers ?? {}) } },
    );
  }
  console.error("[api]", e);
  return NextResponse.json(
    { ok: false, error: "Internal indexer error" },
    { status: 500, headers: publicCorsHeaders() },
  );
}

/**
 * /api/sync trigger guard. Fails CLOSED in production: without
 * INDEXER_SYNC_SECRET the route is disabled (503) rather than open to anyone
 * who wants to burn RPC quota (a cross-origin <img> GET would suffice).
 * Development (NODE_ENV !== "production") stays open for local use.
 * Header-only (`x-sync-secret`): query-string secrets leak into logs/Referer.
 */
export function assertSyncSecret(request: Request): void {
  const secret = process.env.INDEXER_SYNC_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new ApiError(
        "Sync is disabled: INDEXER_SYNC_SECRET is not configured on the server",
        503,
      );
    }
    return;
  }
  const provided = request.headers.get("x-sync-secret") ?? "";
  // Constant-time comparison; length check first (timingSafeEqual throws on mismatch).
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new ApiError("Invalid sync secret", 401);
  }
}

/**
 * Minimal in-memory fixed-window rate limiter for the indexer API.
 * Per process only (a multi-instance deploy should also rate-limit at the proxy),
 * but it stops a single caller from hammering RPC/DB-backed routes.
 *
 * Client IP: only X-Forwarded-For is available inside a route handler, and a
 * client can send it too. Each proxy APPENDS the address it received the
 * request from, so the trustworthy entry is counted from the RIGHT, one per
 * trusted proxy hop (INDEXER_TRUSTED_PROXY_HOPS, default 1 for the documented
 * single TLS proxy; 0 ignores the header entirely). Indexing from the left
 * (the old behaviour) let a caller pick its own bucket key by sending a fake
 * first entry.
 */
const MAX_BUCKETS = 10_000;
const buckets = new Map<string, { count: number; reset: number }>();

function clientIp(request: Request): string {
  const hops = Number(process.env.INDEXER_TRUSTED_PROXY_HOPS ?? "1");
  if (!Number.isInteger(hops) || hops <= 0) return "direct";
  const chain = (request.headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  // With N trusted proxies the client address sits N entries from the right.
  const candidate = chain[chain.length - hops];
  return candidate || request.headers.get("x-real-ip")?.trim() || "direct";
}

export function rateLimit(
  request: Request,
  name: string,
  limit = 60,
  windowMs = 60_000,
): void {
  const key = `${name}:${clientIp(request)}`;
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.reset) {
    if (!bucket && buckets.size >= MAX_BUCKETS) {
      // Hard cap: evict the oldest inserted entry (Map preserves insertion
      // order) in O(1). An unbounded map was both a memory leak and an
      // O(n²) CPU sink under a spoofed-IP flood.
      const oldest = buckets.keys().next().value;
      if (oldest !== undefined) buckets.delete(oldest);
    }
    buckets.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  bucket.count++;
  if (bucket.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((bucket.reset - now) / 1000));
    throw new ApiError("Too many requests", 429, { "Retry-After": String(retryAfter) });
  }
}
