#!/usr/bin/env node
/**
 * Verify out/ works when served under a PATH gateway prefix (/ipfs/<cid>/).
 *
 * Starts a local path-gateway emulator, then statically checks every internal
 * reference the export can emit:
 *   - HTML markup: href/src/poster/action/srcset and URL-valued <meta content>
 *   - inline flight payloads, plain and backslash-escaped JSON
 *   - every .txt RSC payload
 *   - CSS url() and @import
 * Each internal reference is resolved like a browser would (the injected
 * <base href> points at the site root) and must resolve 200. It also asserts
 * out/gateway-prefix.js exists, is loaded before the Next scripts, and still
 * contains the runtime hooks the export depends on.
 *
 * LIMIT: this is static analysis. It never executes the shim or the Next
 * runtime, so client-side navigation (link clicks, prefetch) and browser
 * back/forward still need a manual browser check.
 *
 *   node scripts/verify-path-gateway.mjs
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, relative, sep, extname } from "node:path";

const OUT = join(process.cwd(), "out");
const CID = "bafytestcid";
const START_PORT = Number(process.env.GATEWAY_PORT ?? 4199);

if (!existsSync(OUT) || !statSync(OUT).isDirectory()) {
  console.error("out/ is missing - run `npm run build:ipfs` (or `pnpm build:ipfs`) first.");
  process.exit(1);
}

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const pathname = decodeURIComponent(url.pathname);
  if (pathname !== `/ipfs/${CID}` && !pathname.startsWith(`/ipfs/${CID}/`)) {
    res.writeHead(404).end("outside gateway prefix");
    return;
  }
  let rest = pathname.slice(`/ipfs/${CID}`.length);
  if (rest === "") {
    res.writeHead(301, { location: `/ipfs/${CID}/` }).end();
    return;
  }
  const fsPath = join(OUT, rest);
  if (!fsPath.startsWith(OUT)) {
    res.writeHead(404).end("outside export");
    return;
  }
  if (existsSync(fsPath) && statSync(fsPath).isDirectory()) {
    if (!rest.endsWith("/")) {
      res.writeHead(301, { location: `/ipfs/${CID}${rest}/` }).end();
      return;
    }
    const index = join(fsPath, "index.html");
    if (existsSync(index)) {
      res.writeHead(200, { "content-type": "text/html" }).end(readFileSync(index));
      return;
    }
  }
  if (existsSync(fsPath) && statSync(fsPath).isFile()) {
    res
      .writeHead(200, { "content-type": MIME[extname(fsPath)] ?? "application/octet-stream" })
      .end(readFileSync(fsPath));
    return;
  }
  res.writeHead(404).end("not found");
});

/** Listen on the first free port (a leftover dev server must not crash us). */
async function listenOnFreePort(start, attempts = 10) {
  for (let port = start; port < start + attempts; port++) {
    try {
      await new Promise((resolve, reject) => {
        const onError = (error) => {
          server.off("listening", onListening);
          reject(error);
        };
        const onListening = () => {
          server.off("error", onError);
          resolve();
        };
        server.once("error", onError);
        server.once("listening", onListening);
        server.listen(port, "127.0.0.1");
      });
      return port;
    } catch (error) {
      if (error?.code !== "EADDRINUSE") throw error;
    }
  }
  throw new Error(
    `No free port in ${start}-${start + attempts - 1}; stop the other server or set GATEWAY_PORT.`,
  );
}

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

/** Add the URLs of a srcset value ("/a.png 1x, /b.png 2x"). */
function addSrcset(refs, value) {
  for (const part of value.split(",")) {
    const url = part.trim().split(/\s+/)[0];
    if (url) refs.add(url);
  }
}

/** Undo the JSON string escaping of inline flight payloads. */
function unescapeFlight(text) {
  return text
    .replace(/\\+u002[fF]/g, "/")
    .replace(/\\+\//g, "/")
    .replace(/\\+"/g, '"');
}

/** URL-bearing values from a flight payload (.txt or inline in HTML). */
function collectPayloadRefs(text) {
  const refs = new Set();
  for (const variant of [text, unescapeFlight(text)]) {
    for (const m of variant.matchAll(/"(href|src|poster|action)":"([^"]*)"/g)) refs.add(m[2]);
    for (const m of variant.matchAll(/"srcset":"([^"]*)"/g)) addSrcset(refs, m[1]);
    for (const m of variant.matchAll(/"(_next\/[^"]+)"/g)) refs.add(m[1].replace(/\\+$/, ""));
  }
  return refs;
}

const META_URL_KEYS =
  /^(?:og:(?:image(?::url|:secure_url)?|url)|twitter:image(?::src)?|msapplication-tileimage)$/i;

/** URL-bearing values from HTML markup (flight payloads are handled apart). */
function collectHtmlRefs(html) {
  const refs = new Set();
  // The <base> itself is the resolver, not a reference.
  const markup = html.replace(/<base\b[^>]*>/gi, "");
  for (const m of markup.matchAll(/\b(href|src|poster|action)="([^"]*)"/g)) refs.add(m[2]);
  for (const m of markup.matchAll(/\bsrcset="([^"]*)"/g)) addSrcset(refs, m[1]);
  for (const m of markup.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const key = tag.match(/\b(?:property|name)="([^"]*)"/)?.[1];
    if (!key || !META_URL_KEYS.test(key)) continue;
    const content = tag.match(/\bcontent="([^"]*)"/)?.[1];
    if (content) refs.add(content);
  }
  return refs;
}

// Hooks the shim must keep implementing: a stale/empty shim would otherwise
// pass the URL crawl while client-side navigation silently breaks.
const EXPECTED_SHIM_HOOKS = [
  ["Turbopack chunk base", /TURBOPACK_CHUNK_BASE_PATH/],
  ["fetch hook", /window\.fetch\s*=/],
  ["XHR hook", /XMLHttpRequest\.prototype\.open\s*=/],
  ["history pushState hook", /"pushState"/],
  ["history replaceState hook", /"replaceState"/],
  ["setAttribute hook", /Element\.prototype\.setAttribute\s*=/],
  ["srcset hook", /srcset/],
];

const results = { pages: 0, payloads: 0, css: 0, refs: 0, failed: [] };
const fetchCache = new Map();
let ORIGIN = "";

async function probe(url) {
  let promise = fetchCache.get(url.href);
  if (!promise) {
    promise = fetch(url, { redirect: "follow" }).then(async (res) => {
      // Drain the body so sockets are released and the process can exit.
      await res.arrayBuffer();
      return { ok: res.ok, status: res.status };
    });
    fetchCache.set(url.href, promise);
  }
  return promise;
}

function isExternal(ref) {
  // scheme (https:, data:, mailto:, …), protocol-relative (//host) or anchor.
  return /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref);
}

async function checkRef(ref, base, context) {
  const value = ref.trim();
  if (value && isExternal(value)) return;
  let url;
  try {
    url = new URL(value, base);
  } catch {
    results.failed.push(`${context} : cannot resolve ${JSON.stringify(ref)}`);
    return;
  }
  if (url.origin !== ORIGIN) return;
  results.refs++;
  try {
    const res = await probe(url);
    if (!res.ok) results.failed.push(`${context} : ${ref} -> ${url.pathname}${url.search} (${res.status})`);
  } catch (error) {
    results.failed.push(`${context} : ${ref} -> ${url.pathname} (${error?.message ?? error})`);
  }
}

try {
  const port = await listenOnFreePort(START_PORT);
  ORIGIN = `http://127.0.0.1:${port}`;
  console.log(`path-gateway emulator on ${ORIGIN}/ipfs/${CID}/`);
  const ROOT = new URL(`/ipfs/${CID}/`, ORIGIN);
  const files = walk(OUT);

  // 1. HTML pages: markup + inline flight payloads, resolved with their <base>.
  for (const file of files.filter((f) => f.endsWith(".html"))) {
    const relDir = relative(OUT, join(file, ".."));
    const route = relDir === "." || relDir === "" ? "" : `${relDir.split(sep).join("/")}/`;
    const docUrl = new URL(`/ipfs/${CID}/${route}`, ORIGIN);
    const html = readFileSync(file, "utf8");
    const baseMatch = html.match(/<base href="([^"]*)"/);
    if (!baseMatch) {
      results.failed.push(`${route || "/"} : missing <base href>`);
      continue;
    }
    results.pages++;

    const shimAt = html.indexOf("gateway-prefix.js");
    const nextAt = html.indexOf("_next/");
    if (shimAt === -1) results.failed.push(`${route || "/"} : gateway-prefix.js is not loaded`);
    else if (nextAt !== -1 && nextAt < shimAt) {
      results.failed.push(`${route || "/"} : gateway-prefix.js loads after the Next scripts`);
    }

    const base = new URL(baseMatch[1], docUrl);
    const refs = new Set([...collectHtmlRefs(html), ...collectPayloadRefs(html)]);
    for (const ref of refs) await checkRef(ref, base, route || "/");
  }

  // 2. .txt RSC payloads. They are data consumed by the page runtime, and
  //    every page's <base> points at the site root, so resolve against ROOT.
  for (const file of files.filter((f) => f.endsWith(".txt"))) {
    results.payloads++;
    const refs = collectPayloadRefs(readFileSync(file, "utf8"));
    const label = relative(OUT, file).split(sep).join("/");
    for (const ref of refs) await checkRef(ref, ROOT, label);
  }

  // 3. CSS: url() and @import resolve against the stylesheet's own URL.
  for (const file of files.filter((f) => f.endsWith(".css"))) {
    results.css++;
    const css = readFileSync(file, "utf8");
    const label = relative(OUT, file).split(sep).join("/");
    const cssUrl = new URL(`/ipfs/${CID}/${label}`, ORIGIN);
    const refs = new Set();
    for (const m of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"]*))\s*\)/g)) {
      refs.add((m[1] ?? m[2] ?? m[3] ?? "").trim());
    }
    for (const m of css.matchAll(/@import\s+(?:"([^"]+)"|'([^']+)')/g)) refs.add(m[1] ?? m[2]);
    for (const ref of refs) await checkRef(ref, cssUrl, label);
  }

  // 4. The shim itself must still implement its hooks.
  const shimFile = join(OUT, "gateway-prefix.js");
  if (!existsSync(shimFile)) {
    results.failed.push("gateway-prefix.js : missing from out/ (run scripts/relativize-static.mjs)");
  } else {
    const shim = readFileSync(shimFile, "utf8");
    for (const [name, pattern] of EXPECTED_SHIM_HOOKS) {
      if (!pattern.test(shim)) results.failed.push(`gateway-prefix.js : missing ${name}`);
    }
  }

  console.log(
    `pages: ${results.pages} · rsc payloads: ${results.payloads} · css: ${results.css} · refs checked: ${results.refs} · failures: ${results.failed.length}`,
  );
  for (const f of results.failed.slice(0, 40)) console.log("FAIL", f);
  if (results.failed.length > 40) console.log(`… and ${results.failed.length - 40} more failures`);
  console.log(
    "\nnote: static references only - client-side navigation and browser back/forward still need a manual browser check.",
  );
  process.exitCode = results.failed.length ? 1 : 0;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  if (server.listening) server.close();
}
