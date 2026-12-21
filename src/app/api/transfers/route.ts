import { NextResponse, connection } from "next/server";
import { ensureFresh } from "@/lib/indexer";
import { getDb } from "@/lib/db";
import { apiError, parseLimit, parseOffset } from "@/lib/api-utils";

/**
 * GET /api/transfers?address=0x..&limit=50&offset=0
 * OBS (Obscura) ERC-20 transfer history, optionally filtered to one party.
 */
export async function GET(request: Request) {
  try {
    // Wait for a real request: SQLite reads must never run during prerender.
    await connection();
    const url = new URL(request.url);
    const address = url.searchParams.get("address")?.toLowerCase();
    if (address && !/^0x[0-9a-f]{40}$/.test(address)) {
      return NextResponse.json({ ok: false, error: "address must be a 0x-prefixed 20-byte hex string" }, { status: 400 });
    }
    const limit = parseLimit(url.searchParams.get("limit"));
    const offset = parseOffset(url.searchParams.get("offset"));

    await ensureFresh(15_000);
    const db = getDb();

    const where = address ? "WHERE lower(from_addr) = ? OR lower(to_addr) = ?" : "";
    const params = address ? [address, address] : [];

    const rows = db
      .prepare(
        `SELECT token, from_addr AS from, to_addr AS to, value,
                tx_hash AS txHash, block_number AS blockNumber, log_index AS logIndex
           FROM transfers ${where}
          ORDER BY block_number DESC, log_index DESC
          LIMIT ? OFFSET ?`,
      )
      .all(...params, limit, offset) as Array<Record<string, unknown>>;

    const total = (
      db.prepare(`SELECT COUNT(*) AS n FROM transfers ${where}`).get(...params) as { n: number }
    ).n;

    // Holder leaderboard with exact uint256 math (BigInt, not CAST AS REAL).
    // Full-table aggregation is fine at current scale; move to a materialized
    // table if the transfer count grows large.
    const all = db
      .prepare("SELECT from_addr AS from, to_addr AS to, value FROM transfers")
      .all() as Array<{ from: string; to: string; value: string }>;
    const inflow = new Map<string, bigint>();
    const outflow = new Map<string, bigint>();
    for (const t of all) {
      let v = 0n;
      try {
        v = BigInt(t.value);
      } catch {
        continue;
      }
      inflow.set(t.to, (inflow.get(t.to) ?? 0n) + v);
      outflow.set(t.from, (outflow.get(t.from) ?? 0n) + v);
    }
    const leaderboard = [...new Set([...inflow.keys(), ...outflow.keys()])]
      .map((addr) => {
        const inn = inflow.get(addr) ?? 0n;
        const out = outflow.get(addr) ?? 0n;
        return { addr, inflow: inn.toString(), outflow: out.toString(), net: (inn - out).toString() };
      })
      .sort((a, b) => (BigInt(b.net) > BigInt(a.net) ? 1 : BigInt(b.net) < BigInt(a.net) ? -1 : 0))
      .slice(0, 25);

    return NextResponse.json({ ok: true, total, items: rows, leaderboard });
  } catch (e) {
    return apiError(e);
  }
}
