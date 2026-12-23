import { NextResponse, connection } from "next/server";
import { ensureFresh } from "@/lib/indexer";
import { getDb } from "@/lib/db";
import { queryTransfers } from "@/lib/transfers";
import { apiError, parseLimit, parseOffset, rateLimit, withPublicHeaders } from "@/lib/api-utils";

/**
 * GET /api/transfers?address=0x..&limit=50&offset=0
 * OBS (Obscura) ERC-20 transfer history, optionally filtered to one party.
 */
export async function GET(request: Request) {
  try {
    // Wait for a real request: SQLite reads must never run during prerender.
    await connection();
    rateLimit(request, "transfers");
    const url = new URL(request.url);
    const address = url.searchParams.get("address")?.toLowerCase();
    if (address && !/^0x[0-9a-f]{40}$/.test(address)) {
      return withPublicHeaders(NextResponse.json({ ok: false, error: "address must be a 0x-prefixed 20-byte hex string" }, { status: 400 }));
    }
    const limit = parseLimit(url.searchParams.get("limit"));
    const offset = parseOffset(url.searchParams.get("offset"));

    await ensureFresh(15_000);

    const { total, items, leaderboard } = queryTransfers(getDb(), { address, limit, offset });
    return withPublicHeaders(NextResponse.json({ ok: true, total, items, leaderboard }));
  } catch (e) {
    return apiError(e);
  }
}
