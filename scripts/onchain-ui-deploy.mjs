#!/usr/bin/env node
/**
 * Deploys on-chain UI assets to an OnchainAssetRegistry on Arbitrum One (or local anvil).
 *
 * SAFETY: dry-run by default. No transactions are broadcast unless --execute is passed.
 * Live broadcast additionally requires --confirm-live and explicit RPC_URL + PRIVATE_KEY env vars.
 *
 * Required for execution:
 *   RPC_URL=... PRIVATE_KEY=... REGISTRY_ADDRESS=0x... node scripts/onchain-ui-deploy.mjs --execute --confirm-live
 *
 * Optional:
 *   CHUNK_WRITER_ADDRESS=0x... (SSTORE2Writer; deployed automatically if omitted in execute mode)
 *   VERSION_LABEL=... MANIFEST_HASH=...
 *   --max-chunk 15000 --exclude-deploy-html --start 0 --limit 50
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { keccak256, toHex, createPublicClient, createWalletClient, http, getAddress } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { arbitrum } from 'viem/chains';

const args = process.argv.slice(2);
const get = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const has = (name) => args.includes(name);
const EXECUTE = has('--execute');
const CONFIRM_LIVE = has('--confirm-live');
const outDir = get('--out', 'out');
const maxChunk = Number(get('--max-chunk', '15000'));
const excludeDeployHtml = has('--exclude-deploy-html');
const start = Number(get('--start', '0'));
const limit = Number(get('--limit', '999999'));
const planFile = get('--plan', 'onchain-ui/deploy-plan.json');

const CONTENT_TYPES = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf' };
function walk(dir){const out=[];for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name); if(e.isDirectory()) out.push(...walk(p)); else if(e.isFile()) out.push(p);} return out;}

const files = walk(outDir).sort();
const assets = [];
for (const file of files) {
  const rel = '/' + relative(outDir, file).replace(/\\/g, '/');
  if (excludeDeployHtml && /^\/(deploy\.html|deploy-batch\.html|deploy-all\.html)$/.test(rel)) continue;
  const body = readFileSync(file);
  const contentType = CONTENT_TYPES[extname(file).toLowerCase()] || 'application/octet-stream';
  const contentHash = keccak256(body);
  const chunks = [];
  for (let i=0;i<body.length;i+=maxChunk) chunks.push({ offset:i, size: Math.min(maxChunk, body.length-i) });
  assets.push({ path: rel, file, contentType, size: body.length, contentHash, chunkCount: chunks.length, chunks });
}
const selected = assets.slice(start, start+limit);
const totalBytes = selected.reduce((a,b)=>a+b.size,0);
const totalChunks = selected.reduce((a,b)=>a+b.chunkCount,0);
const plan = { generatedAt:new Date().toISOString(), chainId:42161, outDir, maxChunk, excludeDeployHtml, start, limit, selectedCount:selected.length, totalBytes, totalChunks, estimatedDataTxBytes: totalBytes, note:'Each chunk is a contract creation (SSTORE2). Each asset also needs a registry publish tx. Actual Arbitrum cost = L2 gas + L1 data fee; measure with --dry-run on a fork or with cast estimate.', assets:selected.map(a=>({path:a.path,contentType:a.contentType,size:a.size,contentHash:a.contentHash,chunkCount:a.chunkCount})) };
mkdirSync('onchain-ui',{recursive:true});
writeFileSync(planFile, JSON.stringify(plan,null,2));
console.log(`Plan written: ${planFile}`);
console.log(`Assets: ${selected.length}  bytes: ${totalBytes}  chunks: ${totalChunks}`);
console.log(`Estimated SSTORE2 chunk contract creations: ${totalChunks}`);
console.log(`Estimated registry publish txs: ${selected.length} (+ beginVersion/finalize)`);

if (!EXECUTE) {
  console.log('\nDRY RUN (no transactions). To execute: set RPC_URL, PRIVATE_KEY, REGISTRY_ADDRESS and pass --execute --confirm-live');
  process.exit(0);
}

if (!CONFIRM_LIVE) { console.error('Refusing to execute without --confirm-live'); process.exit(2); }
const RPC_URL = process.env.RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const REGISTRY_ADDRESS = process.env.REGISTRY_ADDRESS;
if (!RPC_URL || !PRIVATE_KEY || !REGISTRY_ADDRESS) {
  console.error('Missing required env: RPC_URL, PRIVATE_KEY, REGISTRY_ADDRESS');
  process.exit(2);
}

const account = privateKeyToAccount(PRIVATE_KEY.startsWith('0x') ? PRIVATE_KEY : `0x${PRIVATE_KEY}`);
const transport = http(RPC_URL);
const publicClient = createPublicClient({ transport, chain: arbitrum });
const wallet = createWalletClient({ account, transport, chain: arbitrum });
console.log(`\nEXECUTING as ${account.address} -> registry ${REGISTRY_ADDRESS}`);
console.log('This will spend funds on Arbitrum One. Ctrl+C now to abort.');
await new Promise(r=>setTimeout(r,5000));

const registryAbi = [
  {type:'function',name:'beginVersion',stateMutability:'nonpayable',inputs:[{name:'label',type:'string'},{name:'manifestHash',type:'string'}],outputs:[{name:'version',type:'uint256'}]},
  {type:'function',name:'publishAssetUnchecked',stateMutability:'nonpayable',inputs:[{name:'version',type:'uint256'},{name:'path',type:'string'},{name:'contentType',type:'string'},{name:'chunks',type:'address[]'},{name:'totalSize',type:'uint256'},{name:'contentHash',type:'bytes32'}],outputs:[]},
  {type:'function',name:'finalizeVersion',stateMutability:'nonpayable',inputs:[{name:'version',type:'uint256'}],outputs:[]},
  {type:'function',name:'latestVersion',stateMutability:'view',inputs:[],outputs:[{type:'uint256'}]},
];
const writerAbi = [
  {type:'function',name:'write',stateMutability:'nonpayable',inputs:[{name:'data',type:'bytes'}],outputs:[{name:'pointer',type:'address'}]},
  {type:'function',name:'writeBatch',stateMutability:'nonpayable',inputs:[{name:'data',type:'bytes[]'}],outputs:[{name:'pointers',type:'address[]'}]},
  {type:'event',name:'ChunkWritten',inputs:[{name:'pointer',type:'address',indexed:true},{name:'size',type:'uint256',indexed:false},{name:'dataHash',type:'bytes32',indexed:false}]}
];

let writerAddress = process.env.CHUNK_WRITER_ADDRESS;
if (!writerAddress) {
  console.error('CHUNK_WRITER_ADDRESS env required (deploy SSTORE2Writer first). Refusing to auto-deploy without explicit artifact path.');
  process.exit(2);
}
writerAddress = getAddress(writerAddress);
const registry = getAddress(REGISTRY_ADDRESS);

const label = process.env.VERSION_LABEL || new Date().toISOString().slice(0,10);
const manifestHash = process.env.MANIFEST_HASH || planFile;
console.log(`beginVersion label=${label}`);
const beginHash = await wallet.writeContract({ address: registry, abi: registryAbi, functionName: 'beginVersion', args: [label, manifestHash] });
const beginRcpt = await publicClient.waitForTransactionReceipt({ hash: beginHash });
const version = await publicClient.readContract({ address: registry, abi: registryAbi, functionName: 'latestVersion' });
console.log(`version=${version} beginTx=${beginHash}`);

const results = [];
const BATCH_SIZE = Number(process.env.CHUNK_BATCH_SIZE || '10'); // chunks per tx (lower overhead)
for (const asset of selected) {
  const body = readFileSync(asset.file);
  const chunkAddrs = [];
  const chunkDatas = [];
  for (let i=0;i<body.length;i+=maxChunk) chunkDatas.push(body.subarray(i, Math.min(i+maxChunk, body.length)));
  for (let i=0;i<chunkDatas.length;i+=BATCH_SIZE) {
    const batch = chunkDatas.slice(i,i+BATCH_SIZE).map(c=>toHex(c));
    const tx = await wallet.writeContract({ address: writerAddress, abi: writerAbi, functionName: 'writeBatch', args: [batch], maxPriorityFeePerGas: 0n });
    const rcpt = await publicClient.waitForTransactionReceipt({ hash: tx });
    const pointers = rcpt.logs.filter(l => l.address.toLowerCase() === writerAddress.toLowerCase() && l.topics[1]).map(l => getAddress('0x' + l.topics[1].slice(26)));
    if (pointers.length !== batch.length) throw new Error(`ChunkWritten count mismatch for ${asset.path}: got ${pointers.length} expected ${batch.length}`);
    chunkAddrs.push(...pointers);
    console.log(`  chunks ${chunkAddrs.length}/${asset.chunkCount} ${asset.path}`);
  }
  const pubTx = await wallet.writeContract({ address: registry, abi: registryAbi, functionName: 'publishAssetUnchecked', args: [version, asset.path, asset.contentType, chunkAddrs, BigInt(body.length), asset.contentHash], maxPriorityFeePerGas: 0n });
  await publicClient.waitForTransactionReceipt({ hash: pubTx });
  console.log(`published ${asset.path} (${body.length} bytes, ${chunkAddrs.length} chunks)`);
  results.push({ path: asset.path, contentHash: asset.contentHash, chunks: chunkAddrs, publishTx: pubTx });
}
const finTx = await wallet.writeContract({ address: registry, abi: registryAbi, functionName: 'finalizeVersion', args: [version] });
await publicClient.waitForTransactionReceipt({ hash: finTx });
writeFileSync('onchain-ui/deploy-result.json', JSON.stringify({ version: version.toString(), registry, writerAddress, results, finalizeTx: finTx }, null, 2));
console.log(`Done. version=${version} result=onchain-ui/deploy-result.json`);
