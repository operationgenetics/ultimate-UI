# Reverse-engineering notes

All 11 deployments live on **Arbitrum One (chain 42161)**. None were
explorer-verified, so ABIs were recovered from runtime bytecode with
Heimdall (`*-abi.json`, `*-decompiled.sol`). Placeholder names
`Unresolved_<selector>` / `Event_<topic0>` are preserved exactly; calls are
encoded with the recorded 4-byte selector, never a recomputed one.

## Live probe

`pnpm probe` (scripts/probe.ts) exercises every recovered function with safe
zero/dummy arguments: `eth_call` for view/pure, `eth_estimateGas` for writes.
**No transaction is ever broadcast.** Results land in
`chain-probe-report.json`. Reverts on writes with dummy args are expected
(access control, empty proposals, zero amounts, malformed proofs).

## Live redeployment — Bee DAO (2026-12-24)

The Bee Habit DAO was redeployed at `0x139628533218Fedfa99e1e8B92a434f4EabBDb05`
(tx `0x8238081f6a4ed059fd70b101eb8f87908540c5ea3403d926dee2398fa973380f`).
Its ABI was exported from the compiled deployment artifact and includes the new
`joinDAO()`, `member(address)`, `vote(uint256,bool)`, and
`createOffGridBeeHabitatProposal(...)` entries plus the new lifecycle events.
`src/lib/contracts.ts`, `scripts/probe.ts`, and `reverse-engineering/bee-abi.json`
were updated together.

## ABI corrections (verified against live calls)

Three getters were recovered with missing inputs; a bare-selector call
reverts with empty data, but adding one `uint256` argument returns data.
Inputs were added (selectors unchanged, names still `Unresolved_*`):

| Contract | Entry | Evidence |
|---|---|---|
| bee | `Unresolved_81e60031(uint256)` | bare call reverts `0x`; with `uint256(0)` returns 192 bytes |
| iskon | `Unresolved_c7f758a8(uint256)` | same selector resolves as `getProposal(uint256)` on ant; returns 352 bytes |
| iskon | `Unresolved_d6833693(uint256)` | bare call reverts `0x`; with `uint256(0)` returns 352 bytes |

## Governance vote entry points (inferred from decompilation)

| DAO | Vote selector | Args | Corroboration |
|---|---|---|---|
| bee / grow / iskon / forest | `0xc9d27afe` | `(proposalId, direction)` | shared signature across all four |
| corral | `0xd46a5d7e` | `(proposalId, direction, weight)` | emits `Voted(id, voter, direction, weight)`; checks membership, deadline, monthly spend window |
| dac | `0xd46a5d7e` | `(proposalId, direction, weight)` | EIP-712 struct-hash helper `Unresolved_f3cfed04(uint256,uint256,uint256)` mirrors the three args; `votesCast(id, address)` reads back recorded weight; weight rail is `lpBalances(address)` |
| ant | `0x8e3abd59` | `(proposalId, direction)` | reentrancy guard, proposal-state + voting-window checks, for/against tallies |

DAC monthly LP rail: `joinDAO()` (`0xf63d13d7`) → `depositOBS(uint256)`
(`0x2a67d080`) → claim `Unresolved_cd19ffc4()` once per epoch
(`currentEpoch() = timestamp / 2592000`) → vote with LP weight.
`Unresolved_83eb1b1a` / `Unresolved_a8dab383` are the EIP-712 signature-based
variants (ecrecover + domain separator checks); they remain console-only.

## POS semantics

- `registerMerchant(bytes32 commitment)` — PQC root required.
- `Unresolved_22c796a5(address, uint256, …)` — consent-proof entry point; the
  bytecode reads ~8.8 KB of calldata (WOTS+ proof material), so it cannot be
  reduced to a simple `pay(amount)` form. Console-only by design.
- `Unresolved_b4399f54(uint256)` — merchant self-service flag (non-zero value,
  registered + unfrozen merchant), emits `Event_563eeb51(sender, value, 0)`.
- `Unresolved_47066932(address, uint256)` — owner-only merchant flag setter,
  emits `Event_563eeb51(merchant, value, 1)`.

## Event attribution

Several DAOs share identical event signatures (e.g. `VaultDeposit(address,uint256)`
on bee and corral, `Voted(uint256,address,bool,uint256)` on corral and iskon).
`decodeLog` therefore selects the ABI by the **emitting contract address**
before matching topic0; matching topic0 across all ABIs would misattribute
events. The local index was rebuilt after this fix.

## Known limitations

- Heimdall output is noisy: condition polarity and storage-slot names are not
  reliable. Semantic labels above are inferences, flagged as such in the UI.
- Some getters return opaque `bytes` (struct dumps); the UI shows raw hex or
  best-effort UTF-8 unwrapping rather than guessing field layouts.
- `Unresolved_*` outputs were left empty where the return structure could not
  be recovered; results display as raw hex.
