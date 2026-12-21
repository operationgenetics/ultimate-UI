# DAO backend audit — what needs fixing

Scope: the Node/SQLite indexer and the JSON API (`src/lib/indexer.ts`,
`src/lib/governance.ts`, `src/lib/db.ts`, `src/app/api/*`), verified against
the 11 live Arbitrum One deployments and bytecode-level audits.

## High priority

### 1. Proposal status never changes
Proposals are inserted with `status = 'open'` and nothing updates them when
`ProposalFinalized` / `Executed` / `Canceled` events arrive (corral finalize,
forest execute/timeout, ant cancel, dac finalize, …). `/api/proposals` will
show every proposal as "open" forever.
- Fix: handle lifecycle events in `src/lib/indexer.ts` and `UPDATE proposals
  SET status = ? WHERE contract = ? AND proposal_id = ?`.

### 2. Governance layouts are inferred, not proven
`src/lib/governance.ts` assumes:

```
creation: topics[1] = proposal id, topics[2] = actor, rest in data
vote:     topics[1] = proposal id, topics[2] = voter,
          data word 0 = support/direction, word 1 = weight
```

The seven DAOs have emitted only 4 logs in total since deployment, none of
them governance events, so the first real proposal/vote is the first chance
to validate this. A wrong indexed/data split would file bad rows silently.
- Fix: validate against the first real logs, or decode defensively (trust the
  topic-derived id, leave weight/voter null when ambiguous).

### 3. `/api/sync` has no rate limit
Any caller can trigger repeated 1M-block scans against the public RPC.
`INDEXER_SYNC_SECRET` exists but is optional.
- Fix: make the secret mandatory in production, or add a cooldown.

## Medium

### 4. ABI event entries are incomplete
- grow: `0x7c2de587` (Voted) and `0x6c98a8c9` (ProposalCreated)
- forest: `0x963980e3` (ProposalCreated)
- ant: `0x4671ed81` (ProposalCreated) and `0x77a255f4` (VoteCast)

Topic decoding covers indexing, but the Activity feed shows them as
`Event_<topic0>` with raw args instead of named events.

### 5. forest's hidden create selector is missing from the ABI
`0xf6d47661` exists in the bytecode (requires ≥50 monthly LP weight) but has
no ABI entry, so the console cannot call it.

### 6. ant's proposal counter is unattributed
`proposalCount` is 0 on-chain and no external function was proven to
increment it; the record writers `0x75cc4328` / `0x05b57c34` are admin-only.

### 7. Double insert path
Logs that both decode via the ABI and match a governance topic are inserted
twice (deduped by UNIQUE constraints, but wasteful and confusing).

## Low / scale

### 8. No test for `ingest()` itself
Only the governance decoder has unit tests. A fixture-based ingest test with
a temporary SQLite DB would catch regressions (like the reserved-word alias
bug fixed earlier).

### 9. Holder leaderboard is a full-table scan per request
Fine at current scale; materialize it when transfer volume grows.

### 10. `ensureFresh` is capped at 100k blocks per request
A fresh or lagging backend serves stale data until a backfill or repeated
sync runs.

## Deployment constraints (not bugs)

- SQLite requires a persistent disk (Docker volume / Node host).
- A fresh host needs `pnpm indexer` before serving traffic.
- Static exports (IPFS/ENS) have no API at all; the UI must point at an
  external indexer via `NEXT_PUBLIC_API_BASE_URL`.

## Contract-limited items (cannot be fixed in the UI/backend)

- OBS `pqVerifier` cannot be enabled: `schedule`/`cancel` require
  `msg.sender == pqVerifier` (currently zero) and `finalize` needs a
  scheduled pending verifier.
- iskon join needs master-controller approval; bee/ant have no membership.
- ant proposal writes are admin-only.
