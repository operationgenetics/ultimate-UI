#!/usr/bin/env node
/**
 * Make the static export (out/) work on PATH gateways (e.g.
 * https://ipfs.filebase.io/ipfs/<cid>/...) where the site is nested under a
 * CID directory instead of being served at an origin root.
 *
 * Next's static export emits root-absolute URLs (/_next/...). On a path
 * gateway those escape the /ipfs/<cid>/ prefix and 404. This script:
 *   1. injects <base href="../.."> per page depth (directory-index routes),
 *   2. rewrites root-absolute asset and link URLs to relative ones in HTML
 *      markup (href/src/poster/action/srcset and content= on meta tags) and in
 *      flight payloads (.txt RSC payloads and the inline ones embedded in
 *      HTML, including their backslash-escaped forms),
 *   3. emits gateway-prefix.js (scripts/path-gateway-shim.js) and loads it
 *      right after the <base>: the Next app-router runtime issues origin-root
 *      URLs (RSC fetches, prefetch, pushState) that markup rewriting cannot
 *      reach, so client-side navigation would escape the prefix without it.
 *      The shim is an external same-origin file (strict-CSP gateways block
 *      inline scripts) and is a no-op at the origin root.
 *   4. externalizes inline scripts to files under _next/static/inline/ so the
 *      app can hydrate under strict gateway CSPs (e.g. Filebase's
 *      default-src 'self' blocks inline scripts).
 *
 * What is NOT rewritten: JavaScript string constants baked into chunks
 * ("/artwork/...") and URLs built at runtime. Those are covered by the shim's
 * fetch/XHR/history/setAttribute hooks, not by this static pass.
 *
 * Run after `STATIC_EXPORT=1 pnpm build:static`:
 *   node scripts/relativize-static.mjs
 */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, dirname, sep } from "node:path";

const OUT = join(process.cwd(), "out");
if (!existsSync(OUT)) {
  console.error("out/ is missing - run `npm run build:static` (or `pnpm build:static`) first.");
  process.exit(1);
}

// The export already contains NEXT_BASE_PATH in every URL; rewriting it again
// would double the prefix. The runtime shim derives the gateway prefix from
// <base> instead, so the export is built without a base path.
const basePath = process.env.NEXT_BASE_PATH?.trim();
if (basePath) {
  console.error(
    `NEXT_BASE_PATH=${basePath} is set, but out/ already contains that prefix.\n` +
      "Relativizing now would double-prefix every URL.\n" +
      "Rebuild without NEXT_BASE_PATH, then run this script again.",
  );
  process.exit(1);
}

const SHIM_SOURCE = readFileSync(join(import.meta.dirname, "path-gateway-shim.js"), "utf8");
writeFileSync(join(OUT, "gateway-prefix.js"), SHIM_SOURCE);

const INLINE_DIR = join(OUT, "_next", "static", "inline");
mkdirSync(INLINE_DIR, { recursive: true });

function hashContent(content) {
  return createHash("sha256").update(content).digest("hex").slice(0, 16);
}

/**
 * Externalize inline executable scripts so the app hydrates under strict-CSP
 * gateways (e.g. Filebase sets default-src 'self' with no 'unsafe-inline').
 * Preserves attributes (id, async, nonce, data-*, etc.) and execution order.
 */
function externalizeInlineScripts(html) {
  return html.replace(/<script(\b[^>]*)>([\s\S]*?)<\/script>/g, (full, attrs, content) => {
    if (/\bsrc\s*=/.test(attrs)) return full; // already external
    const type = attrs.match(/\btype\s*=\s*["']([^"']*)["']/i)?.[1]?.toLowerCase();
    // Only externalize executable JS; leave JSON/importmap/speculationrules etc. alone.
    if (type && type !== "text/javascript" && type !== "application/javascript" && type !== "module") {
      return full;
    }
    if (!content) return full;
    const name = `inline-${hashContent(content)}.js`;
    const outPath = join(INLINE_DIR, name);
    if (!existsSync(outPath)) writeFileSync(outPath, content);
    // Root-absolute path is rewritten to relative by the URL pass below.
    return `<script${attrs} src="/_next/static/inline/${name}"></script>`;
  });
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

/** Directory depth of a file relative to out/ (out/index.html -> 0, out/token/index.html -> 1). */
function depthOf(file) {
  const relDir = dirname(relative(OUT, file));
  if (relDir === ".") return 0;
  return relDir.split(sep).length;
}

/** Rewrite the URLs of a srcset value ("/a.png 1x, /b.png 2x"). */
function relativizeSrcset(value) {
  return value
    .split(",")
    .map((part) => {
      const m = part.match(/^(\s*)(\S+)([\s\S]*)$/);
      return m ? m[1] + collapseParents(m[2].replace(/^\/(?!\/)/, "")) + m[3] : part;
    })
    .join(",");
}

/**
 * Next emits document-relative links for a page's depth ("../", "../../foo").
 * The injected <base> already points at the site root, so applying them again
 * escapes the gateway prefix: collapse the leading parent segments.
 */
function collapseParents(value) {
  if (!value.startsWith("../")) return value;
  const rest = value.replace(/^(?:\.\.\/)+/, "");
  return rest === "" ? "." : rest;
}

const URL_ATTRS = "href|src|poster|action";
const META_URL_KEYS =
  /^(?:og:(?:image(?::url|:secure_url)?|url)|twitter:image(?::src)?|msapplication-tileimage)$/i;

const files = walk(OUT);
let htmlCount = 0;
let txtCount = 0;

for (const file of files) {
  const isHtml = file.endsWith(".html");
  if (!isHtml && !file.endsWith(".txt")) continue;
  const depth = depthOf(file);
  const prefix = "../".repeat(depth) || "./";
  let text = readFileSync(file, "utf8");
  const before = text;

  // 0. Externalize inline scripts (strict-CSP gateways block them). Must run
  //    before URL rewriting so the injected /_next/ src is relativized below.
  if (isHtml) {
    text = externalizeInlineScripts(text);
  }

  // 1. Root-absolute Next assets. The quote in front of the slash is present
  //    in markup, plain flight JSON and escaped inline flight JSON alike.
  text = text.replace(/"\/_next\//g, '"_next/');

  // 2. Markup attributes (HTML only: .txt payloads have no markup).
  if (isHtml) {
    text = text.replace(new RegExp(`\\b(${URL_ATTRS})="\\/(?!\\/)`, "g"), '$1="');
    text = text.replace(/\bsrcset="([^"]*)"/g, (_, value) => `srcset="${relativizeSrcset(value)}"`);
    // content= is only a URL on meta tags with URL semantics (og:image, …);
    // elsewhere (description, theme-color, …) it is plain text.
    text = text.replace(/<meta\b[^>]*>/gi, (tag) => {
      const key = tag.match(/\b(?:property|name)="([^"]*)"/)?.[1];
      if (!key || !META_URL_KEYS.test(key)) return tag;
      return tag.replace(
        /\bcontent="([^"]*)"/,
        (_, value) => `content="${collapseParents(value.replace(/^\/(?!\/)/, ""))}"`,
      );
    });
  }

  // 3. Flight payload JSON links: "href":"/token" and escaped
  //    \"href\":\"/token\" inside inline scripts.
  text = text.replace(new RegExp(`"(${URL_ATTRS})":"\\/(?!\\/)`, "g"), '"$1":"');
  text = text.replace(
    new RegExp(String.raw`\\"(${URL_ATTRS})\\":\\"/(?!/)`, "g"),
    String.raw`\"$1\":\"`,
  );
  text = text.replace(/"srcset":"([^"]*)"/g, (_, value) => `"srcset":"${relativizeSrcset(value)}"`);
  text = text.replace(
    new RegExp(String.raw`\\"srcset\\":\\"([^"\\]*)\\"`, "g"),
    (_, value) => String.raw`\"srcset\":\"` + relativizeSrcset(value) + String.raw`\"`,
  );

  // 4. Next's depth-relative links ("../", "../../foo") double-apply under the
  //    injected <base>: collapse the leading parent segments.
  if (isHtml) {
    text = text.replace(
      new RegExp(`\\b(${URL_ATTRS})="([^"]*)"`, "g"),
      (_, attr, value) => `${attr}="${collapseParents(value)}"`,
    );
  }
  text = text.replace(
    new RegExp(`"(${URL_ATTRS})":"([^"]*)"`, "g"),
    (_, attr, value) => `"${attr}":"${collapseParents(value)}"`,
  );
  text = text.replace(
    new RegExp(String.raw`\\"(${URL_ATTRS})\\":\\"([^"\\]*)\\"`, "g"),
    (_, attr, value) => String.raw`\"${attr}\":\"` + collapseParents(value) + String.raw`\"`,
  );

  if (isHtml) {
    // Empty href (was "/") resolves to the base itself.
    text = text.replace(/href=""/g, 'href="."');
    text = text.replace(/\\"href\\":\\"\\"/g, String.raw`\"href\":\".\"`);
    // 5. Inject <base> + the gateway-prefix shim (which also sets the
    //    Turbopack chunk base) right after <head>.
    text = text.replace(
      /<head([^>]*)>/,
      `<head$1><base href="${prefix}"><script src="gateway-prefix.js"></script>`,
    );
    if (text !== before) htmlCount++;
  } else if (text !== before) {
    txtCount++;
  }

  if (text !== before) writeFileSync(file, text);
}

console.log(`relativized ${htmlCount} html pages and ${txtCount} rsc payloads for path gateways`);
