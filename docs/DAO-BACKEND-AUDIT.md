# OBS / DAO / PQC backend audit — per-contract punch list

Scope: the Node/SQLite indexer and JSON API (`src/lib/indexer.ts`,
`src/lib/governance.ts`, `src/lib/db.ts`, `src/app/api/*`), the DAO console
(`src/components/dao-console.tsx`) and the PQC surfaces, checked against the
live Arbitrum One deployments and bytecode-level audits.

## Contracts

- [Bee DAO](#bee-dao)
- [Corral Farm DAO](#corral-farm-dao)
- [USA Vertical Grow](#usa-vertical-grow)
- [Off-Grid Iskon DAO](#off-grid-iskon-dao)
- [DAC DAO](#dac-dao)
- [Arizona Forestation DAO](#arizona-forestation-dao)
- [Antarctica DAO](#antarctica-dao)
- [OBS Token](#obs-token)
- [PQC WOTS+ Verifier](#pqc-wots-verifier)
- [Applies to every DAO](#applies-to-every-dao)
- [Contract-limited (cannot be fixed in UI/backend)](#contract-limited-cannot-be-fixed-in-uibackend)

---

## Bee DAO

`0x8Ba629324dc888F0Ace5767fAE36C87e1F710a93` · funding DAO

**Wrong / missing**
- No membership function at all (no `joinDAO`): the Join card can never work.
  Participation is by OBS deposit and per-address voting power.
- Proposal creation is `Unresolved_9332b48f` with **10 positional args**
  (4×uint256, address, 5×uint256) whose meaning is unrecovered; requires
  ≥50e18 voting power. The UI can only link to the console.
- Proposal-created event `0xc5872a20` has **no ABI inputs**, so the Activity
  feed shows it without named args (indexing works via the topic decoder).
- `Voted` is named in the ABI but the proposal lifecycle is not reflected:
  executed proposals stay "open" in the API.

**Fix**
- Backend: update proposal status from `executeProposal`/project events.
  **Done:** terminal lifecycle events (`ProposalExecuted`/`Finalized`/
  `Canceled`/`Queued`/`TimedOut`/`Expired`) now update `proposals.status`
  (guarded by `status_block` against out-of-order logs), with a one-time
  reconcile of already-indexed events.
- UI: describe bee as an open funding DAO instead of a joinable one (done).
- Optional: document `Unresolved_9332b48f` argument order from decompilation.

---

## Corral Farm DAO

`0xfb2822b86707ed4d4d50c9b5507e78f037bd528c` · monthly farm DAO

**Wrong / missing**
- `joinDAO` is marked **payable in the ABI but the bytecode rejects any ETH
  value** (empty revert). The UI now sends no value.
- `ProposalCreated` is named in the ABI but the ABI says **all inputs are
  non-indexed**, while the bytecode emits `LOG3` (2 indexed topics). Decoded
  args (and therefore the indexed proposal id) may be **mis-mapped**.
- Same risk for the shared `Voted(uint256,address,bool,uint256)` event.
- Proposal lifecycle (`finalizeProposal`) is not reflected in the API status.

**Fix**
- Backend: decode corral proposal/vote events by topic layout, not the ABI's
  indexed flags; update status on finalize.

---

## USA Vertical Grow

`0xD8F809e73c0D65894CE5ca64Cea871dC8E9608e6` · grow-op DAO

**Wrong / missing**
- Join is open and free (grants 100 voting weight) — works.
- Proposal creation `Unresolved_35facf78(uint256,uint256)`: members only,
  duration 1–30 days, burns 50 monthly LP.
- **ABI is missing both governance events**: `0x6c98a8c9` (proposal
  created) and `0x7c2de587` (voted). Indexing works only through the topic
  decoder; the feed shows raw `Event_<topic0>`.

**Fix**
- Add those two event entries to the recovered ABI (or keep topic decoding).
- Verify the positional layout on the first real event.

---

## Off-Grid Iskon DAO

`0x065daAC1da822B884B2B96BBD92b6C8e23A0Db3e` · mutual-aid DAO

**Wrong / missing**
- **Join is blocked for normal users**: `joinDAO` reverts
  `"Membership not approved"`, and `approveMember(address)` is
  **master-controller only**. A wallet cannot join on its own.
- Proposal creation `Unresolved_22e2e12d(uint256,uint256,uint256)`:
  members only, burns 50 monthly LP.
- `Voted(uint256,address,bool,uint256)` shares the corral signature and the
  same indexed-flag risk.

**Fix**
- Product decision: have the master wallet approve members, or treat iskon
  as invitation-only in the UI copy (done).
- Backend: same topic-layout decode as corral.

---

## DAC DAO

`0xb5FC8408ff9b2FAFb249D39C4c198d4C906F0DEC` · LP + milestone DAO

**Wrong / missing**
- Join is open and free (grants 100 LP); `depositOBS` adds LP.
- Proposal creation `Unresolved_f092fe55(uint256,uint256,uint256,uint256,uint256)`:
  members only, burns 50 LP, **requires the vault to be unlocked** and a fresh
  project id.
- Proposal-created event `0x81ec6a3c` and vote event `0x7c2de587` have **no
  ABI inputs**; indexing relies on the topic decoder.
- `LPClaimed`/`lastClaimEpoch` flow exists; status updates on finalize are
  missing in the backend.

**Fix**
- Backend: status updates on `finalizeProposal`; validate vote weight against
  `votesCast(id, voter)` once a real vote exists.

---

## Arizona Forestation DAO

`0x705e75701a014e23e43f4349D50497f4d78901df` · reforestation DAO

**Wrong / missing**
- Join is open and free but **grants no LP weight**; proposing needs ≥50
  monthly LP weight from `0x883587d3` (claim) or admin `0x5aec71e3`.
- The create-proposal function **`0xf6d47661` is missing from the recovered
  ABI entirely**, so the console cannot call it.
- Proposal-created event `0x963980e3` is missing from the ABI (topic decoding
  only). `executeProposal`/`timeoutProposal` are named but status is not
  updated in the backend.

**Fix**
- Add `0xf6d47661` to the ABI manually (calldata shape: bytes/string head at
  0x04 with words at 0x24/0x44/0x64/0x84) or add raw-calldata entry to the
  console.
- Backend: status updates on execute/timeout.

---

## Antarctica DAO

`0x97dc000EBCaE35C840a5B69DDD255286Ced0a7AE` · epoch research DAO

**Wrong / missing**
- No membership: participation via `contributeDAI`/`depositOBS`.
- **Proposal creation is admin-only**: `0x75cc4328` and `0x05b57c34` require
  `msg.sender == 0xaF570ce3b32D765b1236635B0f541a7487A1fB8e`. A normal wallet
  cannot propose.
- `proposalCount` (slot 8) is 0 and **no external function was proven to
  increment it**; proposal ids appear to come from args/hash.
- Events `0x4671ed81` (created) and `0x77a255f4` (VoteCast) are missing from
  the ABI; topic decoding only.

**Fix**
- Product decision: admin-gated proposals are by design or not.
- Backend: keep topic decoding; add the two events to the ABI when possible.

---

## OBS Token

`0x0EBa7906FbEF9cba9B18A25e407A004A7dd9eAc8` · core ERC-20

**Wrong / missing**
- **PQC verifier is unreachable.** Storage proved by state overrides: slot
  `0x20` (`pqVerifier`) = 0, `0x21` (pending) = 0, `0x22` (activation) = 0.
  `schedule(address)` `0xc3893d54` and `cancel()` `0x4f9b281e` require
  `msg.sender == pqVerifier`; `finalize()` `0x87aa8799` is permissionless but
  is the only writer of `pqVerifier` and needs a pending verifier plus an
  elapsed 7-day timelock. No admin, initializer or proxy path exists in the
  full 23,807-byte runtime.
- **No Merkle logic and no WOTS-verifier address constant** in OBS bytecode:
  even with a verifier set, OBS has no root commitment or proof-checking code
  to consume it.
- `0x4c65bf1a(address,uint256,uint256,uint256)` is an ecrecover function that
  **requires `pqVerifier != 0`** (the opposite of a setter) and writes only a
  mapping slot.
- **No on-chain token image**: ERC-20 defines no image field. The UI shows
  the pinned IPFS artwork plus live name/symbol from the contract.
- Source is unverified; many entry points remain `Unresolved_*` and argument
  semantics are bytecode-inferred.

**Fix**
- If PQC on OBS is a product requirement, the contract must be **redeployed
  with the verifier set at construction** (or an admin path added) — this
  cannot be fixed in the UI or backend.
- UI: keep the PQC panel showing the real blocker instead of a fake toggle
  (done in `src/app/pqc/page.tsx`).
- Indexing: OBS `Transfer` events index correctly; no proposal lifecycle
  applies to OBS itself.

---

## PQC WOTS+ Verifier

`0x13C5E242e0dE4edB17Eba6eB466Fb8Cda6440c92` · stateless verifier

**Wrong / missing**
- **Interface is almost entirely unresolved**: 6 pure functions, only
  `ERR_MERKLE()` (returns 2) and `OK()` are named. The verification entry
  points are `Unresolved_0bef247f(8×uint256)`,
  `Unresolved_524575e3(uint256,uint256)` and
  `Unresolved_c3ed4ce1(uint0) returns bytes`; their argument meaning is not
  recovered.
- **Stateless**: it stores no keys or Merkle roots. Every consumer (loan,
  POS, corral, iskon) must keep its own commitment/root, so wiring it to OBS's
  `pqVerifier` would still not give OBS a root to verify against.
- Probe: 4 of 6 functions answer with zero/dummy inputs; 2 revert because the
  proof material is malformed — expected, not evidence of failure.
- **WOTS+ is a one-time signature scheme**: reusing a key for two messages
  breaks security; rotation is the consumer's responsibility (loan rotates on
  every action).
- It does not make ordinary EOA transactions post-quantum; that needs a PQ
  account/wallet layer, not this verifier.

**Fix**
- Recover the `verify` semantics from bytecode and add named ABI entries;
  then the UI can offer a real on-chain verification form.
- Document the root registration each consuming contract requires.

---

## Applies to every DAO

1. ~~**Proposal status never changes**~~ — **Fixed:** terminal lifecycle
   events update `proposals.status`, guarded by `status_block` so an older log
   cannot overwrite a newer state; existing rows are reconciled once from the
   events table.
2. **Governance layouts are inferred** (`src/lib/governance.ts`): id/actor from
   topics, support/weight from data words. No governance log has ever been
   emitted, so this cannot be validated yet; decode defensively until then.
3. ~~**`/api/sync` is unthrottled**~~ — **Fixed:** fails closed (503) in
   production without `INDEXER_SYNC_SECRET`, header-only secret with a
   constant-time compare, and a hard-capped fixed-window rate limiter.
4. ~~**Double insert path**~~ — **Fixed:** one branch per log, and the natural
   key `(contract, proposal_id)` dedupes proposals that appear in several txs.
5. ~~**No `ingest()` test**~~ — **Fixed:** `tests/ingest.test.mts` covers
   transfers (both topic layouts), governance creation/vote, the status
   lifecycle, idempotency, poison-log isolation and a failing block fetch.
6. **Holder leaderboard** does a full-table scan per request (fine at current
   scale). The aggregation itself is now exact SQLite integer limb math.
7. **`ensureFresh` is capped at 100k blocks/request**, so a lagging backend
   serves stale data until a backfill runs. A failed RPC is no longer retried
   by every request (60s backoff), and requests never queue behind an
   in-flight backfill.
8. Deployment: SQLite needs a persistent disk; a fresh host needs
   `pnpm indexer` before serving; static exports have no API and need
   `NEXT_PUBLIC_API_BASE_URL`. In production the server also runs a bounded
   background sync every 5 min (`INDEXER_AUTO_SYNC=0` to disable).

---

## Contract-limited (cannot be fixed in UI/backend)

- **OBS `pqVerifier` cannot be enabled**: `schedule`/`cancel` require
  `msg.sender == pqVerifier` (currently zero) and `finalize` needs a scheduled
  pending verifier. No admin/proxy path exists in the bytecode.
- **iskon join** requires master-controller approval.
- **bee/ant** have no membership concept.
- **ant** proposal writes are admin-only.
- Exact event **signatures** cannot be recovered from topic0 (keccak preimage).
