import { NextResponse, connection } from "next/server";
import { ensureFresh, indexerStatus } from "@/lib/indexer";
import { apiError, rateLimit, withPublicHeaders } from "@/lib/api-utils";

export async function GET(request: Request) {
  try {
    // Wait for a real request: SQLite reads must never run during prerender.
    await connection();
    rateLimit(request, "status");
    const url = new URL(request.url);
    if (url.searchParams.get("fresh") !== "0") {
      await ensureFresh(10_000);
    }
    const status = indexerStatus();
    // Healthchecks use `stale`: sync failures are swallowed by ensureFresh, so
    // a dead RPC would otherwise look perfectly healthy forever.
    const syncAgeMs = status.lastSyncAt ? Date.now() - status.lastSyncAt : null;
    const stale = syncAgeMs === null || syncAgeMs > 15 * 60_000;
    return withPublicHeaders(
      NextResponse.json({ ok: true, ...status, syncAgeMs, stale }),
    );
  } catch (e) {
    return apiError(e);
  }
}
