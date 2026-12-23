import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * SQLite store for the indexer. Uses Node's built-in `node:sqlite`
 * (no native dependency to compile). Requires Node 24+, where the module is
 * available without a flag; the DB file must live on persistent storage.
 */

const DB_PATH =
  process.env.INDEXER_DB?.trim() ||
  join(process.cwd(), "data", "indexer.db");

let db: DatabaseSync | undefined;

export function getDb(): DatabaseSync {
  if (db) return db;
  try {
    mkdirSync(dirname(DB_PATH), { recursive: true });
  } catch {
    /* read-only fs — fall through, open() will surface the real error */
  }
  db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec("PRAGMA synchronous = NORMAL;");
  migrate(db);
  return db;
}

function migrate(d: DatabaseSync) {
  d.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blocks (
      number    INTEGER PRIMARY KEY,
      hash      TEXT,
      timestamp INTEGER
    );

    CREATE TABLE IF NOT EXISTS events (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      contract    TEXT NOT NULL,
      name        TEXT NOT NULL,
      topic0      TEXT,
      tx_hash     TEXT NOT NULL,
      block_number INTEGER NOT NULL,
      log_index   INTEGER NOT NULL,
      address     TEXT NOT NULL,
      args        TEXT NOT NULL,
      UNIQUE (tx_hash, log_index)
    );

    CREATE INDEX IF NOT EXISTS idx_events_block ON events (block_number DESC);
    CREATE INDEX IF NOT EXISTS idx_events_contract ON events (contract, name, block_number DESC);
    CREATE INDEX IF NOT EXISTS idx_events_name ON events (name, block_number DESC);

    CREATE TABLE IF NOT EXISTS transfers (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      token        TEXT NOT NULL,
      from_addr    TEXT NOT NULL,
      to_addr      TEXT NOT NULL,
      value        TEXT NOT NULL,
      tx_hash      TEXT NOT NULL,
      block_number INTEGER NOT NULL,
      log_index    INTEGER NOT NULL,
      UNIQUE (tx_hash, log_index)
    );

    CREATE INDEX IF NOT EXISTS idx_transfers_from ON transfers (from_addr, block_number DESC);
    CREATE INDEX IF NOT EXISTS idx_transfers_to ON transfers (to_addr, block_number DESC);

    CREATE TABLE IF NOT EXISTS proposals (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      contract     TEXT NOT NULL,
      proposal_id  TEXT NOT NULL,
      proposer     TEXT,
      created_block INTEGER,
      created_tx   TEXT,
      created_at   INTEGER,
      description  TEXT,
      status       TEXT DEFAULT 'open',
      UNIQUE (contract, proposal_id, created_tx)
    );

    CREATE INDEX IF NOT EXISTS idx_proposals_contract ON proposals (contract, created_block DESC);

    CREATE TABLE IF NOT EXISTS votes (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      contract     TEXT NOT NULL,
      proposal_id  TEXT NOT NULL,
      voter        TEXT,
      support      TEXT,
      weight       TEXT,
      tx_hash      TEXT NOT NULL,
      block_number INTEGER NOT NULL,
      log_index    INTEGER NOT NULL,
      UNIQUE (tx_hash, log_index)
    );

    CREATE INDEX IF NOT EXISTS idx_votes_proposal ON votes (contract, proposal_id);
  `);

  // Added after the initial schema shipped: track when a proposal's status was
  // last set so out-of-order logs cannot overwrite a newer state with an older
  // one. CREATE TABLE IF NOT EXISTS never alters an existing table.
  const proposalColumns = d.prepare("PRAGMA table_info(proposals)").all() as Array<{ name: string }>;
  if (!proposalColumns.some((c) => c.name === "status_block")) {
    d.exec("ALTER TABLE proposals ADD COLUMN status_block INTEGER NOT NULL DEFAULT 0");
  }

  // Natural key: one row per (contract, proposal id). The original UNIQUE
  // included created_tx, so a proposal seen in two transactions (Created then
  // Queued, or an ABI decode plus a topic decode) was stored twice and showed
  // up twice in the API. Dedupe first (richest/newest status wins), then add
  // the unique index that the ingest upsert targets.
  const hasNaturalKey = d
    .prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND name = 'idx_proposals_natural'")
    .get();
  if (!hasNaturalKey) {
    d.exec(`
      DELETE FROM proposals WHERE id NOT IN (
        SELECT id FROM (
          SELECT id, ROW_NUMBER() OVER (
            PARTITION BY contract, proposal_id
            ORDER BY status_block DESC, (description IS NOT NULL) DESC, id ASC
          ) AS rn FROM proposals
        ) WHERE rn = 1
      );
      CREATE UNIQUE INDEX idx_proposals_natural ON proposals (contract, proposal_id);
    `);
  }
}

export const getMeta = (key: string): string | undefined => {
  const row = getDb().prepare("SELECT value FROM meta WHERE key = ?").get(key) as
    | { value: string }
    | undefined;
  return row?.value;
};

export const setMeta = (key: string, value: string) => {
  getDb()
    .prepare(
      "INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run(key, value);
};
