#!/usr/bin/env node
/**
 * Local reader/server for on-chain UI assets stored in OnchainAssetRegistry.
 * Fetches chunks from Arbitrum One RPC, verifies keccak256, serves to browser.
 *
 * Usage:
 *   RPC_URL=https://arb1.arbitrum.io/rpc REGISTRY_ADDRESS=0x... VERSION=latest \
 *     node scripts/onchain-ui-reader.mjs --port 8787
 *
 * Then open http://localhost:8787/
 */
import http from 'node:http';
import { createPublicClient, http as viemHttp, keccak256, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';

const args = process.argv.slice(2);
const get = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const port = Number(get('--port', process.env.PORT || '8787'));
const RPC_URL = process.env.RPC_URL || 'https://arb1.arbitrum.io/rpc';
const REGISTRY_ADDRESS = process.env.REGISTRY_ADDRESS;
const VERSION_ARG = process.env.VERSION || get('--version', 'latest');

if (!REGISTRY_ADDRESS) {
  console.error('REGISTRY_ADDRESS env is required (deployed OnchainAssetRegistry address on Arbitrum One).');
  console.error('Example: RPC_URL=https://arb1.arbitrum.io/rpc REGISTRY_ADDRESS=0x... node scripts/onchain-ui-reader.mjs');
  process.exit(2);
}

const registry = getAddress(REGISTRY_ADDRESS);
const client = createPublicClient({ transport: viemHttp(RPC_URL), chain: arbitrum });
const abi = [
  {type:'function',name:'latestVersion',stateMutability:'view',inputs:[],outputs:[{type:'uint256'}]},
  {type:'function',name:'currentVersion',stateMutability:'view',inputs:[],outputs:[{type:'uint256'}]},
  {type:'function',name:'getPaths',stateMutability:'view',inputs:[{name:'version',type:'uint256'}],outputs:[{type:'string[]'}]},
  {type:'function',name:'getAsset',stateMutability:'view',inputs:[{name:'version',type:'uint256'},{name:'path',type:'string'}],outputs:[{name:'contentType',type:'string'},{name:'totalSize',type:'uint256'},{name:'contentHash',type:'bytes32'},{name:'chunks',type:'address[]'},{name:'exists',type:'bool'}]},
];

const cache = new Map(); // key -> {body, contentType}
let version;
let paths = [];

async function init() {
  if (VERSION_ARG === 'latest' || VERSION_ARG === 'current') {
    let v = 0n;
    try { v = await client.readContract({ address: registry, abi, functionName: 'currentVersion' }); } catch {}
    if (v === 0n) v = await client.readContract({ address: registry, abi, functionName: 'latestVersion' });
    version = v;
  } else {
    version = BigInt(VERSION_ARG);
  }
  paths = await client.readContract({ address: registry, abi, functionName: 'getPaths', args: [version] });
  console.log(`Registry ${registry} version ${version} assets ${paths.length}`);
}

async function readChunk(pointer) {
  const code = await client.getBytecode({ address: getAddress(pointer) });
  if (!code || code === '0x') throw new Error(`Missing chunk bytecode at ${pointer}`);
  // runtime code is 0x00 + data
  const bytes = Buffer.from(code.slice(2), 'hex');
  if (bytes.length < 2) throw new Error(`Chunk too small at ${pointer}`);
  if (bytes[0] !== 0x00) throw new Error(`Chunk missing STOP prefix at ${pointer}`);
  return bytes.subarray(1);
}

async function loadAsset(path) {
  const key = `${version}:${path}`;
  if (cache.has(key)) return cache.get(key);
  const [contentType, totalSize, contentHash, chunks, exists] = await client.readContract({ address: registry, abi, functionName: 'getAsset', args: [version, path] });
  if (!exists) return null;
  const parts = [];
  for (const chunk of chunks) parts.push(await readChunk(chunk));
  const body = Buffer.concat(parts);
  if (BigInt(body.length) !== totalSize) throw new Error(`Size mismatch for ${path}: got ${body.length} expected ${totalSize}`);
  const actual = keccak256(new Uint8Array(body));
  if (actual.toLowerCase() !== contentHash.toLowerCase()) throw new Error(`Hash mismatch for ${path}: got ${actual} expected ${contentHash}`);
  const value = { body, contentType: contentType || 'application/octet-stream' };
  cache.set(key, value);
  return value;
}

function resolvePath(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  if (!p.startsWith('/')) p = '/' + p;
  if (p.endsWith('/')) p = p + 'index.html';
  return p;
}

await init();
const server = http.createServer(async (req, res) => {
  try {
    const p = resolvePath(req.url || '/');
    let asset = await loadAsset(p);
    if (!asset && !p.endsWith('.html')) asset = await loadAsset(p + '/index.html');
    if (!asset && !p.endsWith('.html')) asset = await loadAsset(p + '.html');
    if (!asset) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(`Not found in on-chain registry version ${version}: ${p}\n`);
      return;
    }
    res.writeHead(200, {
      'content-type': asset.contentType,
      'content-length': asset.body.length,
      'cache-control': 'no-store',
      'x-onchain-registry': registry,
      'x-onchain-version': String(version),
      'x-onchain-verified': 'keccak256',
    });
    res.end(asset.body);
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(String(err && err.message ? err.message : err));
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`On-chain UI reader serving http://127.0.0.1:${port}/`);
  console.log(`RPC: ${RPC_URL}`);
  console.log(`Registry: ${registry}  version: ${version}`);
  console.log('Files are fetched from Arbitrum RPC, hash-verified (keccak256), then served locally.');
});
