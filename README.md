# Ultimate UI

Production-ready control surface for the live OBS / Obscura ecosystem on
**Arbitrum One (chain ID 42161)**:

- OBS ERC-20 + DAI bonding curve + delegated voting
- Send & receive: QR generation, camera QR scanning, DAO vault recipients
- PQC WOTS+ verifier and consent-proof lab
- OBS lending market
- Point-of-sale merchant registry
- Bee, Corral Farm, USA Vertical Grow, Off-Grid Iskon, DAC, Arizona
  Forestation and Antarctica DAOs
- DAC LP monthly-voting dashboard
- SQLite event indexer and JSON API
- raw recovered-ABI contract console for every function and selector

## Contract addresses

The canonical address registry is in `src/lib/contracts.ts`. The ABI/source
recovery artifacts are in `reverse-engineering/`. All contracts are on
Arbitrum One.

RPC and contract addresses are env-configurable: `NEXT_PUBLIC_RPC_URL` for the
browser, `INDEXER_RPC_URL` for the backend, and per-contract overrides
`NEXT_PUBLIC_<KEY>_ADDRESS` (e.g. `NEXT_PUBLIC_OBS_ADDRESS`,
`NEXT_PUBLIC_BEE_ADDRESS`; full list in `.env.example`). Unset values fall back
to the canonical deployments; malformed addresses are ignored with a warning.
`NEXT_PUBLIC_*` values are inlined at build time, so rebuild after changing
them.

The source was not verified by the explorer. ABI entries named
`Unresolved_<selector>` are preserved intentionally: the app calls them using
their real recorded 4-byte selector rather than guessing a function name.

## Local development

Requirements: Node 24+, pnpm.

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000>. Set `NEXT_PUBLIC_RPC_URL` to an Arbitrum RPC
endpoint if you do not want to use the public default.

WalletConnect (mobile/QR wallets) needs a real project ID from
<https://cloud.walletconnect.com>; injected/browser wallets work without one:

```bash
cp .env.example .env.local
# set NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
```

Reads work without a wallet. A wallet is required for writes. The UI never
holds a private key or uses a backend signer. Every write is gas-simulated
first, blocked when the wallet is not on Arbitrum One, and a mined-but-reverted
receipt is reported as a failure, never as success.

## Live verification (read-only)

The chain suite has been run successfully against the live deployments:

```bash
pnpm test:chain
pnpm probe
```

`test:chain` checks chain identity, bytecode at all 11 addresses, selector
presence, OBS supply/price/cap invariants, WOTS constants, lending reads, POS
state and DAO counters. `probe` calls every recovered ABI function with safe
zero/dummy arguments; view functions use `eth_call` and writes use
`eth_estimateGas`. It never broadcasts a transaction.

Offline tests (no RPC needed):

```bash
pnpm test:db    # SQLite transfer/leaderboard query regressions
pnpm test:gov   # topic-based proposal/vote decoding for unresolved events
pnpm test:qr    # QR / EIP-681 payload parsing (camera scanner)
pnpm test:wots  # frozen WOTS+ derivation/signature vectors
```

Backend API smoke test (against a running server — every route and its
validation branches, including a bounded live sync):

```bash
pnpm start       # one shell
pnpm test:api    # another; FULL_SYNC=1 also runs POST /api/sync
``` The report is written to
`reverse-engineering/chain-probe-report.json`.

Latest probe (against the current redeployed set in `src/lib/contracts.ts`):
**774 functions**, **628 successful**, **146 reverted under safe zero/dummy
inputs**, **0 unsupported**, and **16 selectors absent from runtime bytecode** —
the 15 Iskon sponsor/master-transfer entries and 1 OBS placeholder that the
redeploy dropped, allowlisted in `tests/chain.test.ts` (Arbitrum block
`535556771`). Point the `NEXT_PUBLIC_*_ADDRESS` overrides at the earlier
deployment set to probe that instead.

## UI: proposal creation & PQC

**Member-gated proposal creation.** Every DAO console's "Create proposal" card
now checks the connected wallet against the contract's membership rule
(bee: voting power ≥ `PROPOSAL_THRESHOLD`; corral/grow/iskon/dac:
membership, plus the DAC vault-unlock check for dac) and, for the DAOs with a
recovered create entry point (bee, corral, grow, iskon, dac), renders a form
with best-effort argument defaults recovered from the decompiled bytecode
(e.g. corral `arg1 >= 6`, `arg4 > 250`, `arg7 in 3-30 days`; grow `arg1` in
1-30 days; iskon direction 0/1 and duration days; bee `arg0/arg3 = 0`,
`arg2 > 500000`, `arg1 < 20`). The argument order is **inferred, not
verified** — the built-in simulation surfaces the real revert reason if an
encoding is wrong. Forest's hidden create entry (`0xf6d47661`) and Ant's
admin-only records remain console-only until their ABI entries are recovered.

**Universal PQC consent layer.** `/pqc` has a universal signer: any contract
× any action produces a real 67-word WOTS+ signature from your derived key
chain (verified bit-identical to the loan market's on-chain scheme). The
consent signer is wired into DAO votes, send, POS checkout and token
buy/exit. On-chain enforcement exists for the loan market (enrolled wallets),
POS consent proofs, Corral and Iskon actions. Bee, Grow, DAC, Forest, Ant and
plain OBS transfers have no on-chain PQC hook in their contracts, so the UI
labels those attestations as local-only (the transaction itself stays
wallet-signed/ECDSA).

**DAC vault unlock.** The DAC console reads `isVaultUnlocked()` (reserve-gated
on OBS `daiReserve()`); the moment the vault unlocks, the flag, membership
and proposal pipeline all activate with no code change.

## Backend indexer

Route handlers:

| Route | Purpose |
|---|---|
| `GET /api/status` | cursor, event/proposal/vote counts and last event |
| `GET/POST /api/sync` | bounded incremental scan of all 11 contracts |
| `GET /api/events` | decoded event feed; `contract` (comma-separated for several), `name`, `q`, `limit`, `offset` filters |
| `GET /api/proposals` | indexed proposals with vote tallies |
| `GET /api/transfers` | OBS transfer history and exact-uint256 holder leaderboard |
| `GET /api/stats` | live OBS stats plus index aggregates |

All routes wait for a real request (`connection()`), validate query params
(400 on bad input, never an unbounded dump), and return structured JSON errors.
Events are decoded against the ABI of the emitting contract address, so
identical event signatures on different DAOs are never misattributed.

The indexer starts at block `535218100` (the deployment window) and stores
data in `data/indexer.db`. `node:sqlite` is built into Node 24; use a
persistent disk in production. For a stateless/serverless deployment, the
wallet UI and live reads still work, but the historical API needs an external
database or a persistent Node host.

Operational notes:

- **Backfill before serving:** `pnpm indexer` scans from the deployment window
  to chain head and exits; `pnpm indexer --watch` follows the head every 15s
  (a cron alternative). API requests only ever run a *bounded* top-up pass, so
  a fresh deploy never blocks a request on a full backfill.
- **Reorg guard:** block hashes are stored; if the indexed tip hash no longer
  matches the canonical chain, the indexer rewinds 128 blocks and re-scans.
- **Gaps are recorded:** ranges the RPC refuses to return are logged in the
  `skippedRanges` meta key instead of silently advancing the cursor.
- `INDEXER_RPC_URL` optionally points the backend at a dedicated/private RPC
  (never exposed to the browser bundle).
- `INDEXER_SYNC_SECRET` optionally protects `/api/sync` (send as `?secret=` or
  the `x-sync-secret` header). Both sync methods are block-capped regardless.

## Deployment

### Vercel / static UI

```bash
pnpm build
```

Set `NEXT_PUBLIC_RPC_URL` and `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`. For
Vercel, configure an external persistent indexer separately or deploy the
indexer routes on a Node host with a mounted `INDEXER_DB`.

### Persistent Node host

```bash
pnpm install --frozen-lockfile
pnpm build
INDEXER_DB=/var/lib/ultimate-ui/indexer.db pnpm indexer   # initial backfill
INDEXER_DB=/var/lib/ultimate-ui/indexer.db pnpm start
```

Mount `/var/lib/ultimate-ui` as persistent storage and keep the service on
Node 24+ (enforced via `engines`). Follow the head with `pnpm indexer --watch`,
a cron hitting `/api/sync`, or the Activity page's “Sync now” button.

### Docker (standalone, non-root)

One command with compose (build args read from `.env`, indexer data kept in a
named volume):

```bash
docker compose up -d --build
```

Or manually:

```bash
docker build \
  --build-arg NEXT_PUBLIC_RPC_URL=https://your-arbitrum-rpc \
  --build-arg NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your-wc-id \
  -t ultimate-ui .
docker run -p 3000:3000 -v ultimate-data:/data ultimate-ui
```

The image runs `node server.js` from Next's standalone output as the `node`
user, stores SQLite in the `/data` volume, and has a healthcheck on
`/api/status`. `NEXT_PUBLIC_*` values are inlined at build time — pass them as
build args, not runtime env. `.dockerignore` keeps `.env*`, the local DB,
`node_modules` and `.next` out of the image.

### Static export for IPFS / ENS (decentralized hosting)

The UI can be exported as a fully static site and hosted on content-addressed
storage, with ENS pointing at it:

```bash
# The JSON API is server-only and is excluded from the export (the build
# script parks it and restores it afterwards). Point the UI at an external
# indexer if you want the Activity page to show history.
NEXT_PUBLIC_API_BASE_URL=https://your-indexer.example.com pnpm build:static

# out/ is plain HTML/CSS/JS: pin it to IPFS (Pinata, Fleek, 4EVERLAND, ...)
# then set your ENS contenthash to ipfs://<CID> (served at <name>.eth.limo).
```

Wallet connect, live contract reads and every write flow work from the static
site because they go straight to Arbitrum One through the RPC. Only the
indexer-backed API pages need a backend. Set
`NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` before building for mobile wallets.

## Fully decentralized Arbitrum One deployment (on-chain site pointer)

Besides the static export (Pinata/gateway), the site can be made discoverable
through a tiny on-chain contract: `contracts/site-pointer.sol` (contract
`SitePointer`) with `siteUrl()` (view), `owner()` (view) and `setSite(string)`
(owner-only). The home page shows a "Decentralized site pointer" card that reads
`siteUrl()` once the address is configured.

To deploy (needs a funded Arbitrum One wallet; compile the .sol with Remix or
any solc and export the artifact):

```bash
# 1. Compile contracts/site-pointer.sol (Remix → copy "Contract ABI" + "Bytecode")
# 2. Deploy with the deployer key:
SITE_POINTER_ARTIFACT=/path/to/artifact.json \
SITE_POINTER_DEPLOYER_KEY=0x... node scripts/deploy-site-pointer.mjs
# 3. Point the UI at the deployed address:
#    NEXT_PUBLIC_SITE_POINTER_ADDRESS=0x...
pnpm build
```

Then the site URL set via `setSite(...)` is visible on the home page.

## IPFS folder hosting (live view)

```bash
pnpm build:static
# upload out/ as a folder (e.g. pinata.upload.folder) and note the returned CID:
# it IS the site root (index.html, _next/, ... sit directly under it).
```

Open the site through a **subdomain** gateway so the absolute `/_next/...`
asset paths resolve against the CID root:

```
https://<cid>.ipfs.dweb.link/          # or https://dweb.link/ipfs/<cid>/ (redirects)
https://<cid>.ipfs.inbrowser.link/     # alternative public gateway
```

Notes:

- `*.mypinata.cloud` gateways refuse to serve HTML without a custom domain
  ("HTML content cannot be served through the pinata public gateway"), so
  the Pinata gateway itself is not usable for the site.
- `NEXT_BASE_PATH=/prefix` is supported if you ever host the export under a
  real path prefix; the default export works as-is at the CID root.

## Safety

- Never put a private key in this repository or an environment variable used
  by the web app.
- The raw contract console requires an explicit confirmation before any
  unresolved-selector write, and blocks execution on malformed arguments.
  Verify argument semantics in `reverse-engineering/*-decompiled.sol` first.
- Writes are refused while the wallet is on any chain other than Arbitrum One.
- Token deposits require an ERC-20 approval before the DAO/loan contract can
  transfer funds.
- WOTS is one-time signature material. Do not reuse a WOTS key for multiple
  messages.
- PQC application verification does not make Arbitrum consensus
  post-quantum.
