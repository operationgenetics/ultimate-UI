#!/usr/bin/env node
/**
 * Builds a manifest for on-chain publishing of the static `out/` directory.
 * Usage: node scripts/onchain-ui-manifest.mjs [--out out] [--max-chunk 15000] [--exclude-deploy-html]
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const args = process.argv.slice(2);
const get = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const has = (name) => args.includes(name);
const outDir = get('--out', 'out');
const maxChunk = Number(get('--max-chunk', '15000')); // bytes per SSTORE2 chunk (safe under 24KB code limit)
const excludeDeployHtml = has('--exclude-deploy-html');

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.isFile()) out.push(p);
  }
  return out;
}

const files = walk(outDir).sort();
const assets = [];
let totalBytes = 0;
let totalChunks = 0;
for (const file of files) {
  const rel = '/' + relative(outDir, file).replace(/\\/g, '/');
  if (excludeDeployHtml && /^\/(deploy\.html|deploy-batch\.html|deploy-all\.html)$/.test(rel)) continue;
  const body = readFileSync(file);
  const contentType = CONTENT_TYPES[extname(file).toLowerCase()] || 'application/octet-stream';
  const hash = '0x' + createHash('sha3-256').update(body).digest('hex'); // informational; on-chain uses keccak256
  const keccak = '0x' + createHash('sha3-256').update(body).digest('hex'); // placeholder; real keccak filled by deploy script
  // We'll store keccak256 in manifest via a small JS keccak. For now use sha256 label and compute keccak in deploy.
  const sha256 = '0x' + createHash('sha256').update(body).digest('hex');
  const chunkCount = Math.max(1, Math.ceil(body.length / maxChunk));
  totalBytes += body.length;
  totalChunks += chunkCount;
  assets.push({ path: rel, file, contentType, size: body.length, sha256, chunkCount });
}
const manifest = {
  generatedAt: new Date().toISOString(),
  outDir,
  maxChunk,
  excludeDeployHtml,
  totalBytes,
  totalChunks,
  estimatedSstore2Contracts: totalChunks,
  assets,
};
mkdirSync('onchain-ui', { recursive: true });
writeFileSync('onchain-ui/manifest.json', JSON.stringify(manifest, null, 2));
console.log(JSON.stringify({ totalBytes, totalChunks, files: assets.length, manifest: 'onchain-ui/manifest.json' }, null, 2));
