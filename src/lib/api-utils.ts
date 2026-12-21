import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";

/** Shared validation/error helpers for the indexer API routes. */

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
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

export function apiError(e: unknown): NextResponse {
  // Re-throw Next.js internal errors (e.g. the connection() prerender bail-out)
  // so the framework handles them instead of this catch turning them into 500s.
  unstable_rethrow(e);
  if (e instanceof ApiError) {
    return NextResponse.json({ ok: false, error: e.message }, { status: e.status });
  }
  console.error("[api]", e);
  return NextResponse.json({ ok: false, error: "Internal indexer error" }, { status: 500 });
}

/** Optional shared secret for /api/sync when INDEXER_SYNC_SECRET is configured. */
export function assertSyncSecret(request: Request): void {
  const secret = process.env.INDEXER_SYNC_SECRET;
  if (!secret) return;
  const url = new URL(request.url);
  const provided = request.headers.get("x-sync-secret") ?? url.searchParams.get("secret");
  if (provided !== secret) throw new ApiError("Invalid sync secret", 401);
}
