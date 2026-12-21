#!/usr/bin/env node
/**
 * Static export build for decentralized hosting (IPFS/ENS).
 *
 *   pnpm build:static        # writes out/
 *
 * The JSON API is a Node server feature and cannot be statically exported
 * (it reads the request and SQLite at request time), so the API route handlers
 * are parked outside src/app for the duration of the build and restored
 * afterwards, even on failure. Client pages reach the API through
 * NEXT_PUBLIC_API_BASE_URL (see src/lib/contracts.ts); wallet + contract reads
 * work without any backend.
 */
import { existsSync, renameSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const root = process.cwd();
const api = join(root, "src", "app", "api");
const parked = join(root, "src", ".api-server-only");

let moved = false;
try {
  if (existsSync(api)) {
    rmSync(parked, { recursive: true, force: true });
    renameSync(api, parked);
    moved = true;
  }
  const result = spawnSync("pnpm", ["exec", "next", "build"], {
    stdio: "inherit",
    env: { ...process.env, STATIC_EXPORT: "1" },
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  if (moved) renameSync(parked, api);
}
