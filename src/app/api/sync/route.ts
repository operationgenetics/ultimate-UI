import { NextResponse, connection } from "next/server";
import { sync } from "@/lib/indexer";
import { ApiError, apiError, assertSyncSecret, rateLimit } from "@/lib/api-utils";

/**
 * GET  /api/sync?blocks=N  — run a bounded sync pass and return the result
 * POST /api/sync           — run a larger bounded pass (used by the UI button)
 *
 * Both are capped so a caller can never trigger an unbounded backfill.
 * Production fails closed: without INDEXER_SYNC_SECRET both methods 503.
 * With it set, the x-sync-secret header is required (header-only; query-string
 * secrets leak into logs). Full initial backfill: `pnpm indexer` on the host.
 */
const MAX_PASS_BLOCKS = 1_000_000n;

function parseBlocks(raw: string | null): bigint {
  if (raw === null || raw === "") return 200_000n;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > Number(MAX_PASS_BLOCKS)) {
    throw new ApiError(`blocks must be an integer between 1 and ${MAX_PASS_BLOCKS}`);
  }
  return BigInt(n);
}

function serialize(result: Awaited<ReturnType<typeof sync>>) {
  return {
    ok: true,
    ...result,
    from: result.from.toString(),
    to: result.to.toString(),
    cursor: result.cursor.toString(),
    latest: result.latest.toString(),
  };
}

export async function GET(request: Request) {
  try {
    await connection();
    // Secret first: unauthenticated callers must not consume the bucket that
    // a legitimate cron/smoke-test uses (and must not probe the secret value
    // under a shared counter).
    assertSyncSecret(request);
    rateLimit(request, "sync", 30);
    const url = new URL(request.url);
    const blocks = parseBlocks(url.searchParams.get("blocks"));
    const result = await sync({ chunk: 20_000n, maxBlocks: blocks });
    return NextResponse.json(serialize(result));
  } catch (e) {
    return apiError(e);
  }
}

export async function POST(request: Request) {
  try {
    await connection();
    assertSyncSecret(request);
    rateLimit(request, "sync", 30);
    const result = await sync({ chunk: 20_000n, maxBlocks: MAX_PASS_BLOCKS });
    return NextResponse.json(serialize(result));
  } catch (e) {
    return apiError(e);
  }
}
