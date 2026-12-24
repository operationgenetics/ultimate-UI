# Bee DAO — What Needs Fixing

**Contract (Arbitrum One):** `0x689d8c105bbD958a74dA485eFdd845D8b6345cFF`  
**UI route:** `/daos/bee`  
**Status (live-verified):** no `joinDAO()` in recovered ABI/bytecode; membership is voting-power based.

## Summary

Bee DAO is the only “join” gap among the 7 DAOs: the deployed contract does **not** expose a `joinDAO()` (or equivalent) function in the recovered ABI/bytecode, so the UI cannot send a real on-chain join transaction. All other joinable DAOs (`corral`, `grow`, `iskon`, `dac`, `forest`) have `joinDAO()` and work with the normal Join button.

## What works now (live)

- **Eligibility / membership (read):** `getVotingPower(address) -> uint256` and `PROPOSAL_THRESHOLD()` are live.
- **Join rule (current contract):** a wallet is eligible when `getVotingPower(wallet) >= PROPOSAL_THRESHOLD` (UI shows this as “50 OBS voting power” threshold).
- **UI behavior:** shows explicit join requirement, auto-detects eligibility on-chain, and provides “Join DAO (check eligibility)” + “Get OBS to qualify” link. No fake tx is sent.
- **Other live actions:** `depositToVault`, `completeProject`, `syncVault`, proposal/vote-related functions present in ABI (proposal creation is unresolved/complex; see below).

## What needs fixing (contract-side)

To make Bee joinable with a real on-chain “Join DAO” transaction like the other DAOs:

1. **Add a join function to the Bee DAO contract**
   - Implement `joinDAO()` (recommended, to match the UI) or an equivalent `join()`/`register()`.
   - Suggested behavior: record the caller as a member (or mint/grant membership state) and emit a `MemberJoined(address)` event.
   - Decide the rule: either keep the existing OBS voting-power gate (require `getVotingPower(msg.sender) >= PROPOSAL_THRESHOLD`) or make it open-join. The rule must be explicit.
   - Keep it non-payable unless ETH is required (other DAOs reject unexpected ETH).

2. **Redeploy/upgrade the contract on Arbitrum One**
   - Deploy the updated Bee DAO contract (or upgrade if using a proxy pattern).
   - Verify the new deployment exposes `joinDAO()` in ABI and bytecode.

3. **Update frontend config/ABI**
   - Update Bee address in `src/lib/contracts.ts` (or set `NEXT_PUBLIC_BEE_ADDRESS`) if the address changes.
   - Regenerate/update `src/lib/abis/bee.ts` and reverse-engineering artifacts so `joinDAO` is present.
   - Update `src/components/dao-console.tsx` only if the join function name/args differ (current UI expects `joinDAO()` with no args).

4. **Re-verify and deploy UI**
   - Run: `npm run test:chain && npm run probe`
   - Run: `npm run lint && npm run build:ipfs && npm run verify:gateway` (must be `failures: 0`)
   - Deploy: `bash scripts/deploy-pages.sh`

## Proposal creation note (separate issue)

- Bee proposal creation is exposed as unresolved selector `0x9332b48f` (`Unresolved_9332b48f`) with a complex argument layout (10 args, payable) and is **not** fully verified for description-only submission.
- The UI shows the warning and uses simulation before signing; a revert means the args/layout do not match.
- To make proposals fully “textbox -> propose” reliable, publish a verified ABI/source for the proposal-create function (name + exact arg types) and update `PROPOSE_SPEC`/ABI.

## On-chain evidence

- `joinDAO` selector `0xf63d13d7`: **not present** in Bee deployed bytecode (probe + manual check).
- `getVotingPower(address)` / `PROPOSAL_THRESHOLD()`: present and readable.
- Live probe/tests (Arbitrum One): gates/tests pass; Bee has no joinDAO selector.

## Recommended minimal contract interface

```solidity
function joinDAO() external; // or external payable only if required
function getVotingPower(address account) external view returns (uint256);
function PROPOSAL_THRESHOLD() external view returns (uint256);
event MemberJoined(address indexed member);
```

This keeps the UI simple: the existing “Join DAO” button will work once `joinDAO()` exists in the ABI/addressed contract.
