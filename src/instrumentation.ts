/**
 * Server startup hook.
 *
 * The Docker/Node deployment has no separate indexer worker, so without this a
 * fresh volume is never synced and the /api/status healthcheck (which reports
 * `stale` when lastSyncAt is missing or >15 min old) can never be healthy.
 * This keeps a bounded background sync running in the server process:
 * - production only (a dev server should not hammer the public RPC),
 * - never for the static export (no server),
 * - INDEXER_AUTO_SYNC=0 disables it for a deployment that runs pnpm indexer
 *   --watch or a cron instead.
 *
 * Every pass is bounded (ensureFresh), so this can never turn into an
 * unbounded backfill competing with request work.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (process.env.STATIC_EXPORT === "1") return;
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.INDEXER_AUTO_SYNC === "0") return;

  // One timer per process even if register is evaluated more than once.
  const g = globalThis as typeof globalThis & { __indexerAutoSync?: boolean };
  if (g.__indexerAutoSync) return;
  g.__indexerAutoSync = true;

  const { ensureFresh } = await import("@/lib/indexer");
  const INTERVAL_MS = 5 * 60_000;
  const tick = () => {
    // 60s freshness window: a pass every 5 min keeps lastSyncAt well inside
    // the healthcheck's 15 min stale threshold.
    void ensureFresh(60_000).catch((e: unknown) => {
      console.error("[indexer] background sync failed:", e);
    });
  };
  tick();
  setInterval(tick, INTERVAL_MS).unref();
}
