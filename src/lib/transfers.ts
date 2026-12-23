import type { DatabaseSync } from "node:sqlite";

/**
 * OBS transfer history + holder leaderboard queries.
 *
 * Kept out of the route handler so they can be regression-tested directly
 * against a temporary SQLite database. `from`/`to` are reserved SQL keywords,
 * so the aliases are quoted; without quotes SQLite fails with
 * `near "from": syntax error`.
 */

export type TransferRow = {
  token: string;
  from: string;
  to: string;
  value: string;
  txHash: string;
  blockNumber: number;
  logIndex: number;
};

export type HolderRow = {
  addr: string;
  inflow: string;
  outflow: string;
  net: string;
};

export type TransferPage = {
  total: number;
  items: TransferRow[];
  leaderboard: HolderRow[];
};

/**
 * Leaderboard aggregation lives in SQLite, never per-transfer in JS.
 *
 * uint256 balances are decimal TEXT and can exceed both JS safe integers and
 * SQLite REAL precision, so each value is split into 9-digit decimal limbs and
 * summed with SQLite INTEGER math (exact while one limb sum stays inside
 * int64). The per-address limb sums are then normalized least-significant limb
 * first, which gives an exact orderable key: the final borrow is the sign and
 * the 81-digit string is the magnitude. That lets the top 25 be selected with
 * `ORDER BY ... LIMIT` before anything reaches JS, and JS only does BigInt
 * reconstruction over those aggregated rows.
 */
const LIMB_DIGITS = 9;
const LIMB_COUNT = 9; // 9 limbs * 9 digits = 81 digits, enough for uint256 (78)
const LIMB_BASE = 10n ** BigInt(LIMB_DIGITS);
const LIMB_MOD = 10 ** LIMB_DIGITS;
const LIMB_PAD = "0".repeat(LIMB_DIGITS);
const LIMB_VALUES = Array.from({ length: LIMB_COUNT }, (_, i) => `(${i})`).join(", ");
const LEADERBOARD_LIMIT = 25;

// k-th 9-digit limb of a zero-padded decimal string, counted from the right.
const LIMB_CHUNK = `CAST(substr(padded, max(1, length(padded) - ${LIMB_DIGITS} * (k + 1) + 1), ${LIMB_DIGITS}) AS INTEGER)`;
const NET = "(r.inflow - r.outflow + n.borrow)";
const NET_DIGIT = `((${NET} % ${LIMB_MOD}) + ${LIMB_MOD}) % ${LIMB_MOD}`;

const LEADERBOARD_SQL = `
WITH flows(addr, dir, padded) AS (
  SELECT to_addr, 1, '${LIMB_PAD}' || value FROM transfers
   WHERE value <> '' AND value NOT GLOB '*[^0-9]*'
  UNION ALL
  SELECT from_addr, 0, '${LIMB_PAD}' || value FROM transfers
   WHERE value <> '' AND value NOT GLOB '*[^0-9]*'
),
limb(k) AS (VALUES ${LIMB_VALUES}),
raw(addr, k, inflow, outflow) AS (
  SELECT addr, k,
         SUM(CASE WHEN dir = 1 THEN ${LIMB_CHUNK} ELSE 0 END),
         SUM(CASE WHEN dir = 0 THEN ${LIMB_CHUNK} ELSE 0 END)
    FROM flows CROSS JOIN limb
   GROUP BY addr, k
),
addrs(addr) AS (SELECT DISTINCT addr FROM raw),
norm(addr, k, borrow, digits) AS (
  SELECT addr, 0, 0, '' FROM addrs
  UNION ALL
  SELECT n.addr, n.k + 1,
         (${NET} - ${NET_DIGIT}) / ${LIMB_MOD},
         printf('%0${LIMB_DIGITS}d', ${NET_DIGIT}) || n.digits
    FROM norm n
    JOIN raw r ON r.addr = n.addr AND r.k = n.k
   WHERE n.k < ${LIMB_COUNT}
),
top AS (
  SELECT addr, borrow, digits FROM norm WHERE k = ${LIMB_COUNT}
   ORDER BY borrow DESC, digits DESC, addr ASC
   LIMIT ${LEADERBOARD_LIMIT}
)
SELECT t.addr,
       (SELECT group_concat(r.k || '|' || r.inflow || '|' || r.outflow, ';')
          FROM raw r WHERE r.addr = t.addr) AS limbs
  FROM top t
 ORDER BY t.borrow DESC, t.digits DESC, t.addr ASC`;

/** Rebuild a non-negative big integer from little-endian decimal limbs. */
function fromLimbs(limbs: bigint[]): bigint {
  let value = 0n;
  for (let i = limbs.length - 1; i >= 0; i--) value = value * LIMB_BASE + limbs[i];
  return value;
}

export function queryTransfers(
  db: DatabaseSync,
  opts: { address?: string; limit: number; offset: number },
): TransferPage {
  const { address, limit, offset } = opts;
  const where = address ? `WHERE lower(from_addr) = ? OR lower(to_addr) = ?` : "";
  const params = address ? [address, address] : [];

  const items = db
    .prepare(
      `SELECT token, from_addr AS "from", to_addr AS "to", value,
              tx_hash AS txHash, block_number AS blockNumber, log_index AS logIndex
         FROM transfers ${where}
        ORDER BY block_number DESC, log_index DESC
        LIMIT ? OFFSET ?`,
    )
    .all(...params, limit, offset) as TransferRow[];

  const total = (
    db.prepare(`SELECT COUNT(*) AS n FROM transfers ${where}`).get(...params) as { n: number }
  ).n;

  const rows = db.prepare(LEADERBOARD_SQL).all() as Array<{ addr: string; limbs: string }>;
  const leaderboard = rows.map((row) => {
    const inflowLimbs = new Array<bigint>(LIMB_COUNT).fill(0n);
    const outflowLimbs = new Array<bigint>(LIMB_COUNT).fill(0n);
    for (const part of row.limbs.split(";")) {
      const [k, inflow, outflow] = part.split("|");
      inflowLimbs[Number(k)] = BigInt(inflow);
      outflowLimbs[Number(k)] = BigInt(outflow);
    }
    const inflow = fromLimbs(inflowLimbs);
    const outflow = fromLimbs(outflowLimbs);
    return {
      addr: row.addr,
      inflow: inflow.toString(),
      outflow: outflow.toString(),
      net: (inflow - outflow).toString(),
    };
  });

  return { total, items, leaderboard };
}
