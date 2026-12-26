# On-chain UI hosting (Arbitrum One)

This folder/workflow publishes the built static UI assets on-chain (Arbitrum One / chain ID 42161) using an SSTORE2-style bytecode-data pattern, and serves them back to a browser through a local reader.

## What was inspected

- App: `ultimate-UI` is a Next.js 16 / React 19 app (not Leptos/Yew). Existing static export flow is `pnpm run build:static` (`scripts/build-static.mjs`) which produces `out/`.
- Frontend framework preserved. No framework switch.
- Contracts/tests already exist in the repo for DAO products; this on-chain UI system is isolated under `onchain-ui/`.
- Existing decentralization scripts already present: `build:ipfs`, `pin:ipfs`, `verify:gateway`.

## Contracts (`onchain-ui/`)

- `src/SSTORE2.sol` — minimal SSTORE2-style data writer/reader. Stores bytes as runtime bytecode of a created contract with a leading `0x00` STOP byte; reads with `extcodecopy`.
  - **Not an audited dependency.** This is a small local implementation of the well-known SSTORE2 pattern for transparency. It was not copied from Solady; verify before production use.
- `src/SSTORE2Writer.sol` — helper that writes a chunk and emits `ChunkWritten(pointer,size,dataHash)`.
- `src/OnchainAssetRegistry.sol` — versioned registry (owner-controlled publishing).
  - Stores only metadata/pointers (path, contentType, totalSize, keccak256 content hash, chunk pointers). **No bulk asset bytes in ordinary storage slots.**
  - `beginVersion` creates a new version; old versions remain readable/immutable.
  - `publishAsset` verifies chunk pointers, total size, and full content hash (on-chain reassembly).
  - `publishAssetUnchecked` verifies pointers + total size but skips on-chain reassembly hash check (cheaper for large assets; client/reader still verifies hash).
  - Same path cannot be published twice in the same version.
  - `readAsset` reassembles on-chain (view) — useful for small assets; clients should prefer per-chunk reads.

## Tests

Foundry tests: `onchain-ui/test/OnchainAssetRegistry.t.sol`

Covers:
- chunking + reconstruction roundtrip
- content-hash verification (wrong hash rejected)
- missing/incorrect chunk pointer rejected
- size mismatch rejected
- versioning immutability (new version does not overwrite old)
- duplicate path in same version rejected
- owner-only publishing

Run:

```bash
cd ultimate-UI/onchain-ui
/home/bobjacks991/.foundry/bin/forge test -vv
```

## Build / manifest workflow

1. Build static export (existing flow):

```bash
cd ultimate-UI
pnpm install
pnpm run build:static
```

2. Generate manifest / chunk plan (dry, no chain):

```bash
node scripts/onchain-ui-manifest.mjs --out out --max-chunk 15000 --exclude-deploy-html
# writes onchain-ui/manifest.json
```

`--max-chunk 15000` keeps each chunk well under the EIP-170/Arbitrum contract code size limit (24,576 bytes max deployed bytecode; SSTORE2 stores data as runtime code with a 1-byte STOP prefix).

## Measured bundle size (current build)

Measured from `out/` (Next.js static export, 365 files, 13,677,475 bytes total):

- Total: **13.68 MB** (365 files)
- Without `deploy.html` / `deploy-batch.html` / `deploy-all.html`: **11.73 MB** (363 files)
- Optimized on-chain dist (`onchain-ui/dist`, deploy htmls removed + images compressed, same app): **9,941,502 bytes, 362 files, 887 chunks @15KB** (deploy-plan dry run). This is the full UI app bundle.
- Largest remaining items: Next.js JS chunks (~7.2 MB total under `_next/static/chunks/`) and compressed `artwork/obs.png` (499 KB).

For lowest Arbitrum gas: deploy script uses `writeBatch` (default 10 chunks/tx) + `maxPriorityFeePerGas=0` (base-fee only). Chunks = SSTORE2 contract creations (data stored as runtime bytecode).

### Practicality / size issue

This is **too large to be practical/cheap to publish fully on-chain** as raw SSTORE2 chunks (1,027 chunk-contract creations + 363 registry publish txs, before considering large-image chunks). It is technically representable by the system, but cost would be significant.

Recommendations (no framework switch required):
- **Do not publish `deploy*.html` bytecode bundles on-chain** (they embed large deployment bytecodes and are duplicated). Exclude with `--exclude-deploy-html`.
- **Optimize/compress images** (`artwork/obs.png` is 2.1 MB; convert to webp/avif and resize appropriately). This is the biggest single win.
- **Split “app UI” vs “large artifacts”**: publish the app shell on-chain; keep large artwork on IPFS/Arweave or serve optimized versions.
- **Consider route-level code splitting / fewer heavy client chunks** (Next/React + wallet deps produce ~7.2 MB JS). If a truly small fully-on-chain UI is required, build a minimal static HTML/JS reader-facing shell for critical actions; keep the full Next app as the primary IPFS/HTTPS deployment. That would be a separate, explicit tradeoff — not done here.
- The existing IPFS export (`build:ipfs`) remains the practical decentralized hosting path for the full bundle.

## Deploy workflow (NO automatic broadcast)

`node scripts/onchain-ui-deploy.mjs` is **dry-run by default**. Uses batched chunk writes (`CHUNK_BATCH_SIZE`, default 10) and `maxPriorityFeePerGas=0` for lowest Arbitrum gas.

Dry run (no funds, no txs):

```bash
cd ultimate-UI
node scripts/onchain-ui-deploy.mjs --out onchain-ui/dist --max-chunk 15000
# writes onchain-ui/deploy-plan.json
```

Live execution (requires explicit env + confirmation; spends funds):

```bash
# 1) Deploy contracts (user supplies RPC/private key; review gas first)
cd onchain-ui
OWNER=0xYOUR_OWNER_ADDRESS forge script script/DeployOnchainUI.s.sol:DeployOnchainUI --rpc-url $RPC_URL --broadcast
# note REGISTRY_ADDRESS and SSTORE2Writer address from output

# 2) Publish assets (dry-run first, then execute)
cd ..
node scripts/onchain-ui-deploy.mjs --out onchain-ui/dist --max-chunk 15000   # dry run
RPC_URL=https://arb1.arbitrum.io/rpc PRIVATE_KEY=0x... REGISTRY_ADDRESS=0x... CHUNK_WRITER_ADDRESS=0x...   node scripts/onchain-ui-deploy.mjs --out onchain-ui/dist --max-chunk 15000 --execute --confirm-live
```

Safety controls in script: requires `--execute --confirm-live` + `RPC_URL` + `PRIVATE_KEY` + `REGISTRY_ADDRESS`; prints plan and waits 5 seconds before first tx; does not auto-deploy contracts.

## Reader (local browser rendering)

`scripts/onchain-ui-reader.mjs` reads the registry from Arbitrum One RPC, fetches chunk contract bytecode (`eth_getCode`), strips the SSTORE2 STOP prefix, concatenates chunks, verifies `keccak256`, and serves files over local HTTP.

```bash
cd ultimate-UI
RPC_URL=https://arb1.arbitrum.io/rpc REGISTRY_ADDRESS=0x... VERSION=latest \
  node scripts/onchain-ui-reader.mjs --port 8787
# open http://127.0.0.1:8787/
```

Requirements:
- Node.js >= 24 (repo engine).
- An Arbitrum One RPC endpoint (public or user-provided). RPC is a centralized dependency unless you run your own node.
- A deployed `OnchainAssetRegistry` address and published version.

## Remaining centralized dependencies / limits

- **RPC provider** is required to read chain data (centralized unless self-hosted Arbitrum node).
- **Browser wallet/RPC** still needed for on-chain writes inside the app itself (the UI’s normal Web3 behavior).
- **Publishing is owner-gated** in the registry (centralized control by design for safety; can be transferred to multisig/timelock).
- Full bundle is large for on-chain storage (see measurements). On-chain hosting is implemented and testable, but IPFS/HTTPS remains the practical path for the complete 13.7MB bundle.
- `SSTORE2.sol` is a local minimal implementation (not audited). For production, consider replacing with a well-reviewed audited SSTORE2/SSTORE2-like library compatible with Solidity 0.8.24 and Arbitrum One after verification.
- The reader serves over local HTTP (not an on-chain HTTP server). A contract does not serve HTTP by itself.
- No live Arbitrum deployment was performed; no funds spent.
