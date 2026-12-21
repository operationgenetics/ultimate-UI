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

  // Holder leaderboard with exact uint256 math (BigInt, not CAST AS REAL).
  // Full-table aggregation is fine at current scale; move to a materialized
  // table if the transfer count grows large.
  const all = db
    .prepare(`SELECT from_addr AS "from", to_addr AS "to", value FROM transfers`)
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

  return { total, items, leaderboard };
}
