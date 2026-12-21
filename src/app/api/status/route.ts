import { NextResponse, connection } from "next/server";
import { ensureFresh, indexerStatus } from "@/lib/indexer";
import { apiError } from "@/lib/api-utils";

export async function GET(request: Request) {
  try {
    // Wait for a real request: SQLite reads must never run during prerender.
    await connection();
    const url = new URL(request.url);
    if (url.searchParams.get("fresh") !== "0") {
      await ensureFresh(10_000);
    }
    return NextResponse.json({ ok: true, ...indexerStatus() });
  } catch (e) {
    return apiError(e);
  }
}
