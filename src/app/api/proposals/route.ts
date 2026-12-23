import { NextResponse, connection } from "next/server";
import { ensureFresh } from "@/lib/indexer";
import { getDb } from "@/lib/db";
import { CONTRACT_LIST } from "@/lib/contracts";
import { ApiError, apiError, parseLimit, parseOffset, rateLimit, withPublicHeaders } from "@/lib/api-utils";

const CONTRACT_KEYS = new Set(CONTRACT_LIST.map((c) => c.key as string));

/**
 * Vote tallies are aggregated in SQL for the proposals on the requested page
 * only. Vote weights are uint256 decimal TEXT, so they are summed as 9-digit
 * decimal limbs with SQLite INTEGER math (exact while one limb sum stays inside
 * int64) and rebuilt with BigInt in JS -- never CAST(... AS REAL).
 */
const LIMB_DIGITS = 9;
const LIMB_COUNT = 9; // 9 limbs * 9 digits = 81 digits, enough for uint256 (78)
const LIMB_BASE = 10n ** BigInt(LIMB_DIGITS);
const LIMB_PAD = "0".repeat(LIMB_DIGITS);
const LIMB_VALUES = Array.from({ length: LIMB_COUNT }, (_, i) => `(${i})`).join(", ");
/** Cap on individual voter rows returned for a page (tallies stay complete). */
const VOTER_ROW_LIMIT = 500;

/** Rebuild a non-negative big integer from little-endian decimal limbs. */
function fromLimbs(limbs: bigint[]): bigint {
  let value = 0n;
  for (let i = limbs.length - 1; i >= 0; i--) value = value * LIMB_BASE + limbs[i];
  return value;
}

type Tally = {
  for: number;
  against: number;
  abstain: number;
  total: number;
  forWei: bigint;
  againstWei: bigint;
  abstainWei: bigint;
  forLimbs: bigint[];
  againstLimbs: bigint[];
  abstainLimbs: bigint[];
  voters: unknown[];
};

/**
 * GET /api/proposals?contract=bee&limit=50&offset=0
 * Returns indexed proposals with vote tallies. Tallies are scoped to the
 * contracts on the requested page instead of loading the whole votes table.
 */
export async function GET(request: Request) {
  try {
    // Wait for a real request: SQLite reads must never run during prerender.
    await connection();
    rateLimit(request, "proposals");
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
          ORDER BY p.created_block DESC, p.id DESC
          LIMIT ? OFFSET ?`,
      )
      .all(...params, limit, offset) as Array<Record<string, unknown>>;

    const total = (
      db
        .prepare(`SELECT COUNT(*) AS n FROM proposals p ${where}`)
        .get(...params) as { n: number }
    ).n;

    // Dedupe: proposals can share (contract, proposal_id) across creation txs.
    const pageKeys: Array<[string, string]> = [];
    const seenKeys = new Set<string>();
    for (const r of rows) {
      const key = `${String(r.contract)}:${String(r.proposalId)}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      pageKeys.push([String(r.contract), String(r.proposalId)]);
    }
    const pageValues = pageKeys.map(() => "(?, ?)").join(", ");

    const tallies = new Map<string, Tally>();
    if (pageKeys.length) {
      // One row per (proposal, side, limb): counts and exact weight limb sums.
      const tallyRows = db
        .prepare(
          `WITH limb(k) AS (VALUES ${LIMB_VALUES}),
                page(contract, proposal_id) AS (VALUES ${pageValues}),
                page_votes AS (
                  SELECT votes.contract, votes.proposal_id,
                         -- 0 against, 1 for, 2 abstain/unknown: a NULL or
                         -- unrecognized support must never be counted as for.
                         CASE
                           WHEN lower(COALESCE(votes.support, '')) IN ('false', '0', 'against', 'no') THEN 0
                           WHEN lower(COALESCE(votes.support, '')) IN ('true', '1', 'for', 'yes') THEN 1
                           ELSE 2
                         END AS side,
                         -- uint256 decimal TEXT, sanitized before limb math:
                         -- NULL (unknown) counts as one unit like before;
                         -- garbage, empty or >78 digits would truncate at the
                         -- most-significant end and is counted as 0 instead.
                         CASE
                           WHEN votes.weight IS NULL THEN '1'
                           WHEN votes.weight GLOB '*[^0-9]*' THEN '0'
                           WHEN length(votes.weight) > 78 THEN '0'
                           ELSE votes.weight
                         END AS weight
                    FROM votes
                    JOIN page ON page.contract = votes.contract
                             AND page.proposal_id = votes.proposal_id
                )
           SELECT contract, proposal_id, side, k, COUNT(*) AS n,
                  CAST(SUM(CAST(substr('${LIMB_PAD}' || weight, max(1, length('${LIMB_PAD}' || weight) - ${LIMB_DIGITS} * (k + 1) + 1), ${LIMB_DIGITS}) AS INTEGER)) AS TEXT) AS wei
             FROM page_votes CROSS JOIN limb
            GROUP BY contract, proposal_id, side, k`,
        )
        .all(...pageKeys.flat()) as Array<{
        contract: string;
        proposal_id: string;
        side: number;
        k: number;
        n: number;
        wei: string;
      }>;

      for (const row of tallyRows) {
        const key = `${row.contract}:${row.proposal_id}`;
        let t = tallies.get(key);
        if (!t) {
          t = {
            for: 0,
            against: 0,
            abstain: 0,
            total: 0,
            forWei: 0n,
            againstWei: 0n,
            abstainWei: 0n,
            forLimbs: new Array<bigint>(LIMB_COUNT).fill(0n),
            againstLimbs: new Array<bigint>(LIMB_COUNT).fill(0n),
            abstainLimbs: new Array<bigint>(LIMB_COUNT).fill(0n),
            voters: [],
          };
          tallies.set(key, t);
        }
        if (row.k === 0) {
          if (row.side === 0) t.against = row.n;
          else if (row.side === 1) t.for = row.n;
          else t.abstain = row.n;
          t.total += row.n;
        }
        const limbs =
          row.side === 0 ? t.againstLimbs : row.side === 1 ? t.forLimbs : t.abstainLimbs;
        limbs[row.k] = BigInt(row.wei);
      }
      for (const t of tallies.values()) {
        t.forWei = fromLimbs(t.forLimbs);
        t.againstWei = fromLimbs(t.againstLimbs);
        t.abstainWei = fromLimbs(t.abstainLimbs);
      }
    }

    // Individual voter rows only for this page, capped; tallies above are complete.
    const voterRows = pageKeys.length
      ? (db
          .prepare(
            `SELECT contract, proposal_id AS proposalId, voter, support, weight,
                    tx_hash AS txHash, block_number AS blockNumber
               FROM votes
              WHERE (contract, proposal_id) IN (VALUES ${pageValues})
              ORDER BY block_number DESC
              LIMIT ${VOTER_ROW_LIMIT}`,
          )
          .all(...pageKeys.flat()) as Array<Record<string, unknown>>)
      : [];
    for (const v of voterRows) {
      tallies.get(`${String(v.contract)}:${String(v.proposalId)}`)?.voters.push(v);
    }

    const items = rows.map((r) => {
      const t = tallies.get(`${String(r.contract)}:${String(r.proposalId)}`);
      return {
        ...r,
        tally: t
          ? {
              for: t.for,
              against: t.against,
              abstain: t.abstain,
              total: t.total,
              forWei: t.forWei.toString(),
              againstWei: t.againstWei.toString(),
              abstainWei: t.abstainWei.toString(),
              voters: t.voters,
            }
          : {
              for: 0,
              against: 0,
              abstain: 0,
              total: 0,
              forWei: "0",
              againstWei: "0",
              abstainWei: "0",
              voters: [],
            },
      };
    });

    return withPublicHeaders(
      NextResponse.json({
        ok: true,
        total,
        items,
        // Individual voter rows are capped per page; the tallies above are complete.
        votes: voterRows.length,
        votersTruncated: voterRows.length >= VOTER_ROW_LIMIT,
      }),
    );
  } catch (e) {
    return apiError(e);
  }
}
