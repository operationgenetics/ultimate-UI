# Bee DAO — joinDAO update (resolved)

- **Contract (Arbitrum One):** `0x139628533218Fedfa99e1e8B92a434f4EabBDb05`
- **Deploy transaction:** `0x8238081f6a4ed059fd70b101eb8f87908540c5ea3403d926dee2398fa973380f`
- **UI route:** `/daos/bee`
- **Status (live-verified):** `joinDAO()` (`0xf63d13d7`), `member(address)`, and `MemberJoined(address)` are present in the new deployment's runtime bytecode and ABI.

## Summary

The earlier Bee DAO deployment did not expose `joinDAO()`, so the UI could not send a real on-chain join transaction. The updated deployment adds open membership joining:

- `joinDAO()` records `member[msg.sender] = true` and emits `MemberJoined(msg.sender)`.
- Joining is open, costs no ETH, and grants no LP voting weight.
- Proposals additionally require `getVotingPower(msg.sender) >= PROPOSAL_THRESHOLD` (50e18 unexpired monthly LP voting power).

## What changed

- Updated the canonical Bee address in `src/lib/contracts.ts` and `scripts/probe.ts`.
- Updated the commented `NEXT_PUBLIC_BEE_ADDRESS` example in `.env.example`.
- Replaced `reverse-engineering/bee-abi.json` with the new deployment's ABI and regenerated `src/lib/abis/bee.ts`.
- Updated `src/components/dao-console.tsx`:
  - Bee join reads `member(address)` and sends `joinDAO()`.
  - Bee `vote` uses the named `vote(uint256,bool)` entry point.
  - Bee proposal creation references `createOffGridBeeHabitatProposal(...)`.
  - Bee join copy and proposal threshold text reflect the updated contract.

## Verified entry points

- **Join (write):** `joinDAO()` (`0xf63d13d7`)
- **Membership (read):** `member(address) -> bool`
- **Proposal (write):** `createOffGridBeeHabitatProposal(string,uint256,uint256,uint256,address,bool,bool,bool,bool,bool)` (`0x9332b48f`)
- **Vote (write):** `vote(uint256,bool)` (`0xc9d27afe`)
- **Eligibility (read):** `getVotingPower(address) -> uint256` and `PROPOSAL_THRESHOLD() -> uint256`
- **Events:** `MemberJoined(address)`, `OffGridBeeHabitatProposalCreated(...)`, `Voted(uint256,address,uint256,bool)`

## Verification

```bash
pnpm test:chain
pnpm probe
pnpm lint
pnpm build:ipfs
pnpm verify:gateway
```

The static export post-checks expect `failures: 0` from `verify:gateway`.
