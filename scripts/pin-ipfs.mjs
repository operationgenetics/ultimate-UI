#!/usr/bin/env node
/**
 * Pin the static export (out/) to Pinata and print the IPFS URL.
 *
 *   pnpm build:ipfs            # produce + relativize out/
 *   PINATA_JWT=... pnpm pin:ipfs [--dry-run]
 *
 * Uses the Pinata SDK's folder upload: it sends the folder file by file into
 * ONE folder (30,000-file limit), unlike a single multipart request (150-file
 * cap) or a CAR upload (paid plans only). The free plan's 500-file / 1 GB
 * storage fits the export (~311 files, ~10 MB).
 *
 * The JWT (Pinata dashboard → API Keys) is read from the environment or from
 * .env (quotes and inline comments are stripped). The returned CID IS the site
 * root: open it through a SUBDOMAIN gateway (https://<cid>.ipfs.dweb.link/) or
 * a path gateway (https://ipfs.filebase.io/ipfs/<cid>/). Pinata's
 * *.mypinata.cloud gateway refuses to serve HTML.
 *
 * --dry-run lists the files without reading the JWT or touching the network.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep, basename } from "node:path";
import { PinataSDK } from "pinata";

const OUT = join(process.cwd(), "out");

/** Value parser for .env: strips matching quotes and unquoted # comments. */
function parseDotEnvValue(raw) {
  let value = raw.trim();
  if (!value.startsWith('"') && !value.startsWith("'")) {
    // Unquoted inline comment: KEY=value # comment (a # inside a value stays).
    return value.replace(/\s+#.*$/, "").trim();
  }
  const quote = value[0];
  // Closing quote, skipping escaped quotes in double-quoted values.
  let end = -1;
  for (let i = 1; i < value.length; i++) {
    if (value[i] !== quote) continue;
    let backslashes = 0;
    for (let j = i - 1; j >= 0 && value[j] === "\\"; j--) backslashes++;
    if (backslashes % 2 === 0) {
      end = i;
      break;
    }
  }
  if (end === -1) return value.slice(1);
  value = value.slice(1, end);
  if (quote === '"') {
    value = value.replace(/\\([n"\\])/g, (_, ch) => (ch === "n" ? "\n" : ch));
  }
  return value;
}

function readDotEnv() {
  try {
    const env = {};
    const source = readFileSync(join(process.cwd(), ".env"), "utf8");
    for (const line of source.split(/\r?\n/)) {
      const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (m) env[m[1]] = parseDotEnvValue(m[2]);
    }
    return env;
  } catch {
    return {};
  }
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

if (!existsSync(join(OUT, "index.html"))) {
  console.error("out/index.html is missing — run `pnpm build:ipfs` first.");
  process.exit(1);
}
if (!existsSync(join(OUT, "gateway-prefix.js"))) {
  console.warn(
    "warning: out/gateway-prefix.js is missing — out/ was not relativized for path gateways.\n" +
      "         Run `pnpm build:ipfs` (build + relativize) before pinning.",
  );
}

// Relative POSIX paths: the folder's directory tree is rebuilt from them.
const files = walk(OUT).map((full) => ({
  full,
  path: relative(OUT, full).split(sep).join("/"),
  size: statSync(full).size,
}));
const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
console.log(`out/: ${files.length} files, ${(totalBytes / 1024 / 1024).toFixed(1)} MB`);

if (process.argv.includes("--dry-run")) {
  for (const f of files.slice(0, 10)) console.log(`  ${f.path} (${f.size} B)`);
  if (files.length > 10) console.log(`  … and ${files.length - 10} more`);
  console.log("dry run: nothing uploaded (PINATA_JWT not required)");
  process.exit(0);
}

const jwt = (process.env.PINATA_JWT || readDotEnv().PINATA_JWT || "").trim();
if (!jwt) {
  console.error(
    "PINATA_JWT is not set. Add it to .env (never commit it) or pass it inline:\n  PINATA_JWT=... pnpm pin:ipfs",
  );
  process.exit(1);
}

const pinata = new PinataSDK({ pinataJwt: jwt });

try {
  const limits = await pinata.upload.limits();
  console.log(`account folder limit: ${limits.folder_max_files} files`);
  if (files.length > limits.folder_max_files) {
    console.error("The export has more files than one folder can hold on this account.");
    process.exit(1);
  }
} catch (error) {
  console.warn(`could not read upload limits (${error?.message ?? error}) — continuing`);
}

const folderName = `ultimate-ui-${new Date().toISOString().slice(0, 10)}`;
const entries = files.map((f) => ({
  path: f.path,
  file: new File([readFileSync(f.full)], basename(f.path)),
}));

console.log(`uploading ${files.length} files to Pinata (folder "${folderName}")…`);
let done = 0;
let lastPct = -10;
let upload;
try {
  upload = await pinata.upload.public
    .folder(entries, {
      onProgress: (event) => {
        if (event.status !== "complete") return;
        done++;
        const pct = Math.floor((done / files.length) * 100);
        if (pct >= lastPct + 10) {
          lastPct = pct;
          console.log(`  ${pct}% (${done}/${files.length})`);
        }
      },
    })
    .name(folderName);
} catch (error) {
  console.error(`Pinata upload failed: ${error?.message ?? error}`);
  process.exit(1);
}

const cid = upload.cid;
console.log(`\npinned folder CID: ${cid}`);
if (upload.is_duplicate) console.log("(identical content was already pinned — reused)");
console.log("\nOpen on iPhone / desktop (subdomain gateway):");
console.log(`  https://${cid}.ipfs.dweb.link/`);
console.log("Path-gateway alternative:");
console.log(`  https://ipfs.filebase.io/ipfs/${cid}/`);
