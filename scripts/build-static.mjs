#!/usr/bin/env node
/**
 * Static export build for decentralized hosting (IPFS/ENS).
 *
 *   pnpm build:static        # writes out/
 *
 * The JSON API is a Node server feature and cannot be statically exported
 * (it reads the request and SQLite at request time), so the API route handlers
 * are parked outside src/app for the duration of the build and restored
 * afterwards. Restoration runs on normal exit, SIGINT/SIGTERM and process
 * 'exit' (uncaught exceptions); a leftover parked copy from a SIGKILLed run is
 * restored at the start of the next run, so the tree can never silently lose
 * its API routes. Client pages reach the API through NEXT_PUBLIC_API_BASE_URL
 * (see src/lib/contracts.ts); wallet + contract reads work without any
 * backend.
 *
 * app/sitemap.ts is parked for the same reason: metadata routes are route
 * handlers, and `output: "export"` requires an explicitly static segment
 * config that cacheComponents forbids in the server build. The PWA manifest
 * lives in public/manifest.webmanifest, so it exports in both modes.
 */
import { existsSync, renameSync } from "node:fs";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { join } from "node:path";

const root = process.cwd();
const api = join(root, "src", "app", "api");
const parked = join(root, "src", ".api-server-only");
const sitemap = join(root, "src", "app", "sitemap.ts");
const sitemapParked = join(root, "src", ".sitemap-server-only.ts");

let apiMoved = false;
let sitemapMoved = false;

function restore() {
  if (apiMoved && existsSync(parked) && !existsSync(api)) {
    renameSync(parked, api);
    apiMoved = false;
  }
  if (sitemapMoved && existsSync(sitemapParked) && !existsSync(sitemap)) {
    renameSync(sitemapParked, sitemap);
    sitemapMoved = false;
  }
}

// Recover from a previous run that was killed before it could restore
// (SIGKILL cannot run handlers). Without this the next server build would
// silently ship without the API routes.
if (existsSync(parked) && !existsSync(api)) {
  renameSync(parked, api);
  console.warn("[build-static] restored src/app/api from an interrupted static build");
}
if (existsSync(sitemapParked) && !existsSync(sitemap)) {
  renameSync(sitemapParked, sitemap);
  console.warn("[build-static] restored src/app/sitemap.ts from an interrupted static build");
}

// If both copies exist the tree is ambiguous: never delete either one.
if (existsSync(parked)) {
  console.error(
    "[build-static] both src/app/api and src/.api-server-only exist; move or remove one first.",
  );
  process.exit(1);
}
if (existsSync(sitemapParked)) {
  console.error(
    "[build-static] both src/app/sitemap.ts and src/.sitemap-server-only.ts exist; move or remove one first.",
  );
  process.exit(1);
}

// Register cleanup before parking anything, so every later exit path restores.
process.on("exit", restore);

if (existsSync(api)) {
  renameSync(api, parked);
  apiMoved = true;
}
if (existsSync(sitemap)) {
  renameSync(sitemap, sitemapParked);
  sitemapMoved = true;
}

// Resolve the project's own Next CLI and run it with the current Node binary:
// works under npm, pnpm and yarn alike (no package-manager binary needed).
const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, "build"], {
  stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1" },
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    child.kill(signal);
    restore();
    process.exit(130);
  });
}

child.on("error", (err) => {
  console.error("[build-static] failed to start next build:", err.message);
  restore();
  process.exit(1);
});
child.on("close", (code) => {
  restore();
  process.exit(code ?? 1);
});
