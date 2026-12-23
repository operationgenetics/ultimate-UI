#!/usr/bin/env node
/**
 * Backend API smoke test: exercises every route handler and its validation
 * branches against a running server.
 *
 *   BASE_URL=http://localhost:3000 node scripts/api-smoke.mjs
 *   FULL_SYNC=1 ...                 include POST /api/sync (heavy, hits the RPC)
 *   INDEXER_SYNC_SECRET=... BASE_URL=...  also test an instance started with
 *                                  INDEXER_SYNC_SECRET set (SYNC_SECRET also works)
 *
 * Exits non-zero if any check fails.
 */
const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const SECRET = process.env.INDEXER_SYNC_SECRET ?? process.env.SYNC_SECRET;
const FULL_SYNC = process.env.FULL_SYNC === "1";

let pass = 0;
let fail = 0;
const lines = [];

async function check(name, fn) {
  try {
    await fn();
    pass++;
    lines.push(`✔ ${name}`);
  } catch (e) {
    fail++;
    lines.push(`✖ ${name} — ${e.message}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function req(path, init) {
  // A hung server must fail the run, not hang it forever.
  const res = await fetch(BASE + path, { ...init, signal: AbortSignal.timeout(15_000) });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = undefined;
  }
  return { status: res.status, json, text, headers: res.headers };
}

// The sync route's fixed-window limiter is shared by the whole run (and any
// other caller within the minute): 429 is a valid answer, not a regression.
const rateLimited = (r) => {
  if (r.status !== 429) return false;
  console.log("  (429 rate limited - sync checks skipped for this window)");
  return true;
};

const okJson = (r) =>
  assert(
    r.status === 200 && r.json?.ok === true,
    `expected 200 {ok:true}, got ${r.status} ${r.text.slice(0, 160)}`,
  );

const badRequest = (r, msg) => {
  assert(r.status === 400, `expected 400, got ${r.status} ${r.text.slice(0, 120)}`);
  assert(r.json?.ok === false && typeof r.json.error === "string", "expected structured {ok:false,error}");
  if (msg) assert(r.json.error.includes(msg), `error "${r.json.error}" does not mention "${msg}"`);
};

// When testing an instance with INDEXER_SYNC_SECRET set, the generic sync
// checks must authenticate too (the gate itself is tested separately below).
// Header-only: query-string secrets are not accepted by the server.
const authHeaders = () => (SECRET ? { "x-sync-secret": SECRET } : undefined);
const withSecret = (path, init) =>
  req(path, { ...init, headers: { ...(init?.headers ?? {}), ...(authHeaders() ?? {}) } });

// ---- /api/status -----------------------------------------------------------
await check("GET /api/status → indexer status", async () => {
  const r = await req("/api/status");
  okJson(r);
  assert(r.json.contracts === 11, `contracts should be 11, got ${r.json.contracts}`);
  assert(typeof r.json.counts?.events === "number", "counts.events must be a number");
  assert(typeof r.json.stale === "boolean", "stale must be a boolean (healthcheck contract)");
  assert(Array.isArray(r.json.skippedRanges), "skippedRanges must be an array");
});
await check("GET /api/status?fresh=0 → still ok", async () => {
  okJson(await req("/api/status?fresh=0"));
});
await check("POST /api/status → 405 (method not allowed)", async () => {
  const r = await req("/api/status", { method: "POST" });
  assert(r.status === 405, `expected 405, got ${r.status}`);
});

// ---- /api/events -----------------------------------------------------------
await check("GET /api/events → page of events", async () => {
  const r = await req("/api/events");
  okJson(r);
  assert(Array.isArray(r.json.items), "items must be an array");
  assert(typeof r.json.total === "number", "total must be a number");
  // The designed deployment splits the static UI (IPFS) from this API origin.
  assert(
    r.headers.get("access-control-allow-origin"),
    "public API must send Access-Control-Allow-Origin",
  );
  assert(
    (r.headers.get("cache-control") ?? "").includes("s-maxage"),
    "public API must send a shared cache window",
  );
});
await check("GET /api/events?limit=1 → at most one item", async () => {
  const r = await req("/api/events?limit=1");
  okJson(r);
  assert(r.json.limit === 1 && r.json.items.length <= 1, "limit not applied");
});
await check("GET /api/events?contract=obs", async () => {
  const r = await req("/api/events?contract=obs");
  okJson(r);
  assert(r.json.items.every((i) => i.contract === "obs"), "contract filter leaked");
});
await check("GET /api/events?contract=obs,bee (multi)", async () => {
  const r = await req("/api/events?contract=obs,bee");
  okJson(r);
  assert(r.json.items.every((i) => ["obs", "bee"].includes(i.contract)), "multi filter leaked");
});
await check("GET /api/events?name=Voted", async () => {
  const r = await req("/api/events?name=Voted");
  okJson(r);
  assert(r.json.items.every((i) => i.name === "Voted"), "name filter leaked");
});
await check("GET /api/events?q=0x (LIKE escaped)", async () => {
  okJson(await req("/api/events?q=0x&limit=5"));
});
await check("GET /api/events?contract=nope → 400", async () => {
  badRequest(await req("/api/events?contract=nope"), "Unknown contract");
});
for (const bad of ["limit=0", "limit=501", "limit=abc", "limit=1.5", "offset=-1", "offset=1000001"]) {
  await check(`GET /api/events?${bad} → 400`, async () => {
    badRequest(await req(`/api/events?${bad}`));
  });
}

// ---- /api/proposals --------------------------------------------------------
await check("GET /api/proposals", async () => {
  const r = await req("/api/proposals");
  okJson(r);
  assert(Array.isArray(r.json.items), "items must be an array");
});
await check("GET /api/proposals?contract=bee", async () => {
  const r = await req("/api/proposals?contract=bee");
  okJson(r);
  assert(r.json.items.every((i) => i.contract === "bee"), "contract filter leaked");
});
await check("GET /api/proposals?contract=nope → 400", async () => {
  badRequest(await req("/api/proposals?contract=nope"), "Unknown contract");
});
await check("GET /api/proposals?limit=501 → 400", async () => {
  badRequest(await req("/api/proposals?limit=501"));
});

// ---- /api/transfers --------------------------------------------------------
await check("GET /api/transfers", async () => {
  const r = await req("/api/transfers");
  okJson(r);
  assert(Array.isArray(r.json.items) && Array.isArray(r.json.leaderboard), "items + leaderboard arrays");
});
await check("GET /api/transfers?address=<obs contract>", async () => {
  const r = await req("/api/transfers?address=0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8");
  okJson(r);
});
await check("GET /api/transfers?address=bad → 400", async () => {
  badRequest(await req("/api/transfers?address=0xzz"), "address must be");
});
await check("GET /api/transfers?offset=abc → 400", async () => {
  badRequest(await req("/api/transfers?offset=abc"));
});

// ---- /api/stats -----------------------------------------------------------
await check("GET /api/stats → live OBS + index aggregates", async () => {
  const r = await req("/api/stats");
  okJson(r);
  assert(r.json.chainId === 42161, "chainId must be 42161");
  assert(typeof r.json.obs === "object" && typeof r.json.index === "object", "obs + index sections");
});

// ---- /api/sync ------------------------------------------------------------
await check("GET /api/sync?blocks=5 → bounded live sync", async () => {
  const r = await withSecret("/api/sync?blocks=5");
  if (rateLimited(r)) return;
  okJson(r);
  assert(r.json.scanned <= 5, `scanned ${r.json.scanned} > 5`);
  assert(typeof r.json.cursor === "string" && typeof r.json.latest === "string", "serialized bigints");
});
for (const bad of ["blocks=0", "blocks=abc", "blocks=1000001"]) {
  await check(`GET /api/sync?${bad} → 400`, async () => {
    const r = await withSecret(`/api/sync?${bad}`);
    if (rateLimited(r)) return;
    badRequest(r);
  });
}
if (FULL_SYNC) {
  await check("POST /api/sync → capped pass", async () => {
    const started = Date.now();
    const r = await withSecret("/api/sync", { method: "POST" });
    if (rateLimited(r)) return;
    okJson(r);
    console.log(`  (POST /api/sync took ${((Date.now() - started) / 1000).toFixed(1)}s, scanned ${r.json.scanned} blocks)`);
  });
}

// ---- unknown route --------------------------------------------------------
await check("GET /api/nope → 404", async () => {
  const r = await req("/api/nope");
  assert(r.status === 404, `expected 404, got ${r.status}`);
});

// ---- optional: secret-gated sync ------------------------------------------
if (SECRET) {
  await check("GET /api/sync without secret → 401", async () => {
    const r = await req("/api/sync?blocks=1");
    assert(r.status === 401, `expected 401, got ${r.status}`);
  });
  await check("GET /api/sync with wrong x-sync-secret → 401", async () => {
    const r = await req("/api/sync?blocks=1", { headers: { "x-sync-secret": "wrong" } });
    assert(r.status === 401, `expected 401, got ${r.status}`);
  });
  await check("GET /api/sync?secret=… → 401 (query secrets not accepted)", async () => {
    const r = await req(`/api/sync?blocks=1&secret=${encodeURIComponent(SECRET)}`);
    assert(r.status === 401, `expected 401, got ${r.status}`);
  });
  await check("GET /api/sync with x-sync-secret header → 200", async () => {
    const r = await req("/api/sync?blocks=1", { headers: { "x-sync-secret": SECRET } });
    if (rateLimited(r)) return;
    okJson(r);
  });
}

for (const line of lines) console.log(line);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
