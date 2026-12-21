#!/usr/bin/env node
/**
 * Standalone indexer backfill / worker.
 *
 *   pnpm indexer            # backfill from the deployment window to chain head
 *   pnpm indexer --watch    # keep following the head every 15s (cron alternative)
 *
 * Uses the same sync engine as the API routes (src/lib/indexer.ts), with an
 * unlimited block budget per pass. Run it on the persistent Node host before
 * serving traffic so the first API request never waits for a full backfill.
 */
import { sync } from "../src/lib/indexer";
import { getMeta } from "../src/lib/db";

const watch = process.argv.includes("--watch");

async function pass() {
  const r = await sync({ chunk: 20_000n, maxBlocks: 0n });
  console.log(
    `[indexer] cursor ${r.cursor} / head ${r.latest} · scanned ${r.scanned} blocks · ${r.logs} new events · ${r.durationMs}ms`,
  );
  const skipped = getMeta("skippedRanges");
  if (skipped) console.warn(`[indexer] skipped ranges recorded: ${skipped}`);
  return r;
}

async function main() {
  console.log(`[indexer] backfill start${watch ? " (watch mode)" : ""}`);
  if (!watch) {
    for (;;) {
      const r = await pass();
      if (r.cursor >= r.latest) break;
    }
    console.log("[indexer] backfill complete");
    return;
  }
  for (;;) {
    try {
      await pass();
    } catch (e) {
      // A watch worker must survive transient RPC/database errors and retry.
      console.error("[indexer] pass failed (will retry):", e);
    }
    await new Promise((res) => setTimeout(res, 15_000));
  }
}

main().catch((e) => {
  console.error("[indexer] fatal:", e);
  process.exit(1);
});
