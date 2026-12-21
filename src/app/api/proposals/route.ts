import { NextResponse, connection } from "next/server";
import { ensureFresh } from "@/lib/indexer";
import { getDb } from "@/lib/db";
import { CONTRACT_LIST } from "@/lib/contracts";
import { ApiError, apiError, parseLimit, parseOffset } from "@/lib/api-utils";

const CONTRACT_KEYS = new Set(CONTRACT_LIST.map((c) => c.key as string));

/**
 * GET /api/proposals?contract=bee&limit=50&offset=0
 * Returns indexed proposals with vote tallies. Tallies are scoped to the
 * contracts on the requested page instead of loading the whole votes table.
 */
export async function GET(request: Request) {
  try {
    // Wait for a real request: SQLite reads must never run during prerender.
    await connection();
    const url = new URL(request.url);
    const contract = url.searchParams.get("contract");
    if (contract && !CONTRACT_KEYS.has(contract)) {
      throw new ApiError(`Unknown contract: ${contract}`);
    }
    const limit = parseLimit(url.searchParams.get("limit"), 100);
    const offset = parseOffset(url.searchParams.get("offset"));

    await ensureFresh(15_000);
    const db = getDb();

    const where = contract ? "WHERE p.contract = ?" : "";
    const params = contract ? [contract] : [];

    const rows = db
      .prepare(
        `SELECT p.contract, p.proposal_id AS proposalId, p.proposer,
                p.created_block AS blockNumber, p.created_tx AS txHash,
                p.created_at AS createdAt, p.description, p.status
           FROM proposals p
           ${where}
          ORDER BY p.created_block DESC
          LIMIT ? OFFSET ?`,
      )
      .all(...params, limit, offset) as Array<Record<string, unknown>>;

    const total = (
      db
        .prepare(`SELECT COUNT(*) AS n FROM proposals p ${where}`)
        .get(...params) as { n: number }
    ).n;

    // Only load votes for contracts present on this page.
    const pageContracts = [...new Set(rows.map((r) => String(r.contract)))];
    const votes = pageContracts.length
      ? (db
          .prepare(
            `SELECT contract, proposal_id AS proposalId, voter, support, weight,
                    tx_hash AS txHash, block_number AS blockNumber
               FROM votes
              WHERE contract IN (${pageContracts.map(() => "?").join(", ")})
              ORDER BY block_number DESC`,
          )
          .all(...pageContracts) as Array<Record<string, unknown>>)
      : [];

    const pageKeys = new Set(rows.map((r) => `${String(r.contract)}:${String(r.proposalId)}`));
    const tally = new Map<
      string,
      { for: number; against: number; total: number; forWei: bigint; againstWei: bigint; voters: unknown[] }
    >();
    for (const v of votes) {
      const k = `${String(v.contract)}:${String(v.proposalId)}`;
      if (!pageKeys.has(k)) continue;
      const cur =
        tally.get(k) ?? { for: 0, against: 0, total: 0, forWei: 0n, againstWei: 0n, voters: [] };
      const s = String(v.support ?? "").toLowerCase();
      // Weights are uint256 strings: sum with BigInt, expose display numbers.
      let weight = 1n;
      try {
        weight = v.weight === null || v.weight === undefined ? 1n : BigInt(String(v.weight));
      } catch {
        weight = 1n;
      }
      const against = s === "false" || s === "0" || s === "against" || s === "no";
      if (against) {
        cur.against += 1;
        cur.againstWei += weight;
      } else {
        cur.for += 1;
        cur.forWei += weight;
      }
      cur.total += 1;
      cur.voters.push(v);
      tally.set(k, cur);
    }

    const items = rows.map((r) => {
      const t = tally.get(`${String(r.contract)}:${String(r.proposalId)}`);
      return {
        ...r,
        tally: t
          ? {
              for: t.for,
              against: t.against,
              total: t.total,
              forWei: t.forWei.toString(),
              againstWei: t.againstWei.toString(),
              voters: t.voters,
            }
          : { for: 0, against: 0, total: 0, forWei: "0", againstWei: "0", voters: [] },
      };
    });

    return NextResponse.json({ ok: true, total, items, votes: votes.length });
  } catch (e) {
    return apiError(e);
  }
}
