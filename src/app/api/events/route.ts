import { NextResponse, connection } from "next/server";
import { ensureFresh } from "@/lib/indexer";
import { getDb } from "@/lib/db";
import { CONTRACT_LIST } from "@/lib/contracts";
import { ApiError, apiError, escapeLike, parseLimit, parseOffset, rateLimit, withPublicHeaders } from "@/lib/api-utils";

const CONTRACT_KEYS = new Set(CONTRACT_LIST.map((c) => c.key as string));

/**
 * GET /api/events
 *   ?contract=obs|bee|...   filter by contract key (comma-separated for several)
 *   ?name=Voted             filter by event name (exact)
 *   ?q=0xabc                match tx hash / address inside the decoded args
 *   ?limit=50&offset=0
 */
export async function GET(request: Request) {
  try {
    // Wait for a real request: SQLite reads must never run during prerender.
    await connection();
    rateLimit(request, "events");
    const url = new URL(request.url);
    const contract = url.searchParams.get("contract");
    const name = url.searchParams.get("name");
    const q = url.searchParams.get("q");
    const limit = parseLimit(url.searchParams.get("limit"));
    const offset = parseOffset(url.searchParams.get("offset"));

    const contracts = (contract ?? "")
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    for (const c of contracts) {
      if (!CONTRACT_KEYS.has(c)) throw new ApiError(`Unknown contract: ${c}`);
    }

    // Only touch the chain after every parameter has been validated.
    await ensureFresh(15_000);

    const where: string[] = [];
    const params: (string | number)[] = [];
    if (contracts.length === 1) {
      where.push("contract = ?");
      params.push(contracts[0]);
    } else if (contracts.length > 1) {
      where.push(`contract IN (${contracts.map(() => "?").join(", ")})`);
      params.push(...contracts);
    }
    if (name) {
      where.push("name = ?");
      params.push(name.slice(0, 128));
    }
    if (q) {
      const needle = `%${escapeLike(q.slice(0, 256))}%`;
      where.push("(tx_hash LIKE ? ESCAPE '\\' OR args LIKE ? ESCAPE '\\' OR address LIKE ? ESCAPE '\\')");
      params.push(needle, needle, needle);
    }
    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const db = getDb();
    const total = (
      db.prepare(`SELECT COUNT(*) AS n FROM events ${clause}`).get(...params) as { n: number }
    ).n;

    const rows = db
      .prepare(
        `SELECT contract, name, topic0, tx_hash AS txHash, block_number AS blockNumber,
                log_index AS logIndex, address, args
           FROM events ${clause}
          ORDER BY block_number DESC, log_index DESC
          LIMIT ? OFFSET ?`,
      )
      .all(...params, limit, offset) as Array<Record<string, unknown>>;

    return withPublicHeaders(NextResponse.json({
      ok: true,
      total,
      limit,
      offset,
      items: rows.map((r) => {
        let args: unknown = {};
        try {
          args = JSON.parse(String(r.args));
        } catch {
          // One corrupt row must not turn the whole endpoint into a 500.
        }
        return { ...r, args };
      }),
    }));
  } catch (e) {
    return apiError(e);
  }
}
