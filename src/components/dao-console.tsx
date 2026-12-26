"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { encodeFunctionData, parseUnits } from "viem";
import { functionSelector, getContractAbi } from "@/lib/abi-utils";
import { CONTRACTS, apiUrl, type ContractKey } from "@/lib/contracts";
import { ARB_DAI, erc20Abi } from "@/lib/external";
import { isReadCallError, useAction, useRead, useReadMany } from "@/lib/hooks";
import { useReadContract } from "wagmi";
import { fmt, normalizeAmountInput, shortAddr, unwrapBytes } from "@/lib/format";
import {
  ActionBanner,
  AddressLink,
  Card,
  Empty,
  PageHeader,
  Row,
  SectionTitle,
  Stat,
} from "@/components/ui";
import { TokenPair } from "@/components/token-images";
import { PqcConsent } from "@/components/pqc-consent";

const DUMMY = "0x0000000000000000000000000000000000000001" as const;

function hasFn(key: ContractKey, fn: string) {
  return getContractAbi(key).abi.some((i) => i.type === "function" && i.name === fn);
}

/**
 * Writes to placeholder selectors ask first: the name and argument semantics
 * were recovered from bytecode, not verified source. The prompt shows the
 * exact selector, raw argument values and target contract before signing.
 */
function confirmRecoveredWrite(dao: ContractKey, fn: string, args: readonly unknown[], value?: bigint) {
  const meta = CONTRACTS[dao];
  const selector = `0x${fn.slice(11)}`;
  const argText = args.length ? args.map((a) => String(a)).join(", ") : "(none)";
  return window.confirm(
    `Call ${selector} on ${meta.name} (${meta.address})?\nArguments: ${argText}${value && value > 0n ? `\nmsg.value: ${value} wei` : ""}\n\nThis selector was recovered from bytecode, not verified source. Continue?`,
  );
}

function readConfig(key: ContractKey, address?: string) {
  const who = address ?? DUMMY;
  const common: Record<ContractKey, { fn: string; args?: readonly unknown[] }[]> = {
    bee: [
      { fn: "getProposalCount" },
      { fn: "getProjectCount" },
      { fn: "getVaultBalance" },
      { fn: "currentEpoch" },
      { fn: "availableVaultBalance" },
      { fn: "getVotingPower", args: [who] },
      { fn: "PROPOSAL_THRESHOLD" },
      { fn: "MONTHLY_LP_ISSUANCE" },
    ],
    corral: [
      { fn: "proposalCount" },
      { fn: "memberCount" },
      { fn: "currentMonth" },
      { fn: "quorumRequired" },
      { fn: "vaultBalance" },
      { fn: "votingPower", args: [who] },
      { fn: "windowSpent" },
      { fn: "windowCap" },
    ],
    grow: [
      { fn: "proposalCount" },
      { fn: "members", args: [who] },
      { fn: "obsToken" },
      { fn: "getVaultDAIBalance" },
      { fn: "_getCurrentMonth" },
      { fn: "adminAddress" },
      { fn: "isImmutable" },
    ],
    iskon: [
      { fn: "proposalCount" },
      { fn: "getMemberCount" },
      { fn: "getCurrentMonth" },
      { fn: "getVotingPower", args: [who] },
      { fn: "fundsUnlocked" },
      { fn: "obsToken" },
    ],
    dac: [
      { fn: "proposalCount" },
      { fn: "memberCount" },
      { fn: "currentEpoch" },
      { fn: "lpBalances", args: [who] },
      { fn: "lastClaimEpoch", args: [who] },
      { fn: "isMember", args: [who] },
      { fn: "isVaultUnlocked" },
    ],
    forest: [
      { fn: "proposalCount" },
      { fn: "getCurrentMonthId" },
      { fn: "isMember", args: [who] },
      { fn: "getVotingWeight", args: [who] },
    ],
    ant: [
      { fn: "proposalCount" },
      { fn: "memberCount" },
      { fn: "getCurrentEpoch" },
      { fn: "obsBondingCurveDaiRaised" },
      { fn: "fundsUnlocked" },
      { fn: "getVotingWeight", args: [who] },
      { fn: "proposalPassed", args: [0n] },
    ],
    art: [
      { fn: "proposalCount" },
      { fn: "activeMemberCount" },
      { fn: "getCurrentEpoch" },
      { fn: "getBondingCurveDaiRaised" },
      { fn: "isFundsUnlocked" },
      { fn: "getVaultBalance" },
      { fn: "getVotingPower", args: [who] },
    ],
    water: [
      { fn: "proposalCount" },
      { fn: "memberCount" },
      { fn: "_getCurrentMonth" },
      { fn: "getBondingCurveDaiRaised" },
      { fn: "isFundsUnlocked" },
      { fn: "vaultOBSBalance" },
      { fn: "getEffectiveLPBalance", args: [who] },
    ],
    ecobrick: [
      { fn: "proposalCount" },
      { fn: "memberCount" },
      { fn: "_getCurrentMonth" },
      { fn: "getBondingCurveDaiRaised" },
      { fn: "isFundsUnlocked" },
      { fn: "vaultOBSBalance" },
      { fn: "getEffectiveLPBalance", args: [who] },
    ],
    hemp: [
      { fn: "proposalCount" },
      { fn: "memberCount" },
      { fn: "currentPeriod" },
      { fn: "bondingCurveUnlocked" },
      { fn: "bondingCurveReserveDAI" },
      { fn: "totalDeposited" },
      { fn: "votingPower", args: [who] },
    ],
    leyline: [
      { fn: "proposalCount" },
      { fn: "memberCount" },
      { fn: "currentPeriod" },
      { fn: "bondingCurveUnlocked" },
      { fn: "bondingCurveReserveDAI" },
      { fn: "vaultObsBalance" },
      { fn: "getEffectiveLPBalance", args: [who] },
    ],
    mexico: [
      { fn: "proposalCount" },
      { fn: "_getCurrentMonth" },
      { fn: "bondingCurveDaiCollected" },
      { fn: "checkFundsUnlocked" },
      { fn: "getVaultObsBalance" },
      { fn: "getEffectiveLPBalance", args: [who] },
    ],
    vault: [
      { fn: "proposalCount" },
      { fn: "_getCurrentMonth" },
      { fn: "bondingCurveDaiCollected" },
      { fn: "fundsUnlocked" },
      { fn: "getVaultBalance" },
      { fn: "getVotingPower", args: [who] },
    ],
    obs: [],
    wots: [],
    loan: [],
    pos: [],
  };
  return common[key].filter((c) => hasFn(key, c.fn));
}

const PROPOSAL_READ_LABELS: Record<string, string> = {
  proposals: "Proposal exists",
  getProposalId: "Proposal id",
  getProposalProposer: "Proposer",
  getProposalDescription: "Description",
  getProposalEndTime: "Voting ends (unix)",
  getProposalExecuted: "Executed",
  getProposalAgainstVotes: "Against votes",
  getProposalCount: "Proposals",
  getProjectCount: "Projects",
};

/**
 * Proposal lifecycle → chip tone. The indexer only writes terminal statuses
 * from lifecycle events (executed/finalized/queued/canceled/expired); a
 * missing or unmapped status must not render as a healthy open proposal.
 */
const PROPOSAL_STATUS_TONE: Record<string, string> = {
  open: "chip-ok",
  queued: "chip-warn",
  executed: "chip-violet",
  finalized: "chip-violet",
  canceled: "chip-bad",
  rejected: "chip-bad",
  expired: "chip-bad",
};

const READ_LABELS: Record<string, string> = {
  getProposalCount: "Proposals",
  proposalCount: "Proposals",
  getProjectCount: "Projects",
  projectCount: "Projects",
  getVaultBalance: "Vault",
  vaultBalance: "Vault",
  vaultOBSBalance: "OBS vault",
  getVaultOBSBalance: "OBS vault",
  getVaultDAIBalance: "DAI vault",
  getVaultDaiBalance: "DAI vault",
  totalDaiRaised: "DAI raised",
  getBondingCurveDaiRaised: "DAI raised",
  obsBondingCurveDaiRaised: "DAI raised",
  bondingCurveRaised: "DAI raised",
  bondingCurveDaiCollected: "DAI raised",
  bondingCurveReserveDAI: "Curve reserve (DAI)",
  totalDeposited: "Total deposited",
  currentEpoch: "Epoch",
  getCurrentEpoch: "Epoch",
  currentMonth: "Month",
  getCurrentMonth: "Month",
  _getCurrentMonth: "Month",
  getCurrentMonthId: "Month",
  currentPeriod: "Period",
  memberCount: "Members",
  activeMemberCount: "Members",
  getMemberCount: "Members",
  quorumRequired: "Quorum",
  votingPower: "Your power",
  getVotingPower: "Your power",
  getVotingWeight: "Your weight",
  getEffectiveLPBalance: "Your LP",
  lpBalances: "Your LP",
  lastClaimEpoch: "Last claim",
  windowSpent: "Spent",
  windowCap: "Window cap",
  PROPOSAL_THRESHOLD: "Proposal threshold",
  MONTHLY_LP_ISSUANCE: "Monthly LP cap",
  getTotalActiveLpSupply: "Active LP supply",
  monthlyLpBalances: "LP ledger (bal, epoch)",
  fundsUnlocked: "Funds unlocked",
  isFundsUnlocked: "Funds unlocked",
  isTreasuryUnlocked: "Treasury unlocked",
  isBondingCurveUnlocked: "Curve unlocked",
  bondingCurveUnlocked: "Curve unlocked",
  checkFundsUnlocked: "Funds unlocked",
  obsToken: "Vault token",
  isVaultUnlocked: "Vault unlocked",
  isImmutable: "Immutable",
  members: "Member",
  isMember: "Member",
  isMemberAddress: "Member",
  adminAddress: "Admin",
  masterController: "Controller",
};

function valueDisplay(value: unknown, fn: string) {
  if (value === undefined || value === null) return "—";
  if (typeof value === "object" && "__error" in (value as Record<string, unknown>)) return "—";
  if (typeof value === "bigint") {
    const tokenish = /vault|lp|power|dai|raised|spent|cap|threshold|issuance|supply/i.test(fn);
    return tokenish ? fmt(value, 18, 3) : value.toString();
  }
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "bigint" && /^(isMember|members)$/.test(fn)) return value > 0n ? "Yes" : "No";
  if (typeof value === "string" && value.startsWith("0x") && value.length === 42) return shortAddr(value, 5);
  if (typeof value === "object") return JSON.stringify(value, (_, v) => (typeof v === "bigint" ? v.toString() : v));
  return String(unwrapBytes(value) ?? "—");
}

/**
 * Membership getters across the recovered ABIs return bool on some deployments
 * and a non-zero uint word on others; a failed or missing read is undefined,
 * never "not a member".
 */
function memberState(v: unknown): boolean | undefined {
  if (v === undefined || v === null || isReadCallError(v)) return undefined;
  if (typeof v === "boolean") return v;
  if (typeof v === "bigint") return v > 0n;
  if (typeof v === "number") return v > 0;
  if (Array.isArray(v)) return v.length ? memberState(v[0]) : undefined;
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    if ("isMember" in o) return memberState(o.isMember);
    if ("0" in o) return memberState(o["0"]);
  }
  return undefined;
}

/** Reads whose label says "your" must never show the placeholder wallet's data. */
const WALLET_SCOPED_READ = /power|weight|lpBalance|lpBalances|getEffectiveLPBalance|lastClaimEpoch|members|isMember|hasStaked|stakedOn|monthlyClaimed|approvedMembers/i;

function DaoStats({ dao }: { dao: ContractKey }) {
  const { address } = useAccount();
  const calls = useMemo(() => readConfig(dao, address), [dao, address]);
  const { data, isLoading, error, refetch } = useReadMany(dao, calls, {
    allowFailure: true,
    refetchInterval: 15_000,
  });
  const anyUnavailable = data ? Object.values(data).some(isReadCallError) : false;
  return (
    <div>
      {(error || anyUnavailable) && <div className="mb-3 text-xs text-amber-300">Some live reads are unavailable until the contract exposes that state.</div>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {calls.slice(0, 8).map((call) => {
          const raw = data?.[call.fn];
          return (
            <Stat
              key={call.fn}
              label={READ_LABELS[call.fn] ?? call.fn}
              value={
                isLoading
                  ? undefined
                  : !address && WALLET_SCOPED_READ.test(call.fn)
                    ? "Connect a wallet"
                    : isReadCallError(raw)
                      ? "unavailable"
                      : valueDisplay(raw, call.fn)
              }
              sub={call.fn}
              tone={/power|lp|member/i.test(call.fn) ? "violet" : undefined}
            />
          );
        })}
      </div>
      <button onClick={() => void refetch()} className="mt-3 inline-flex min-h-10 items-center text-xs text-ink-500 underline decoration-dotted hover:text-ink-300">Refresh reads</button>
    </div>
  );
}

function Proposals({ dao }: { dao: ContractKey }) {
  // One open vote form per list: the button on a row pins VoteBox to that
  // proposal id, so voting never needs a separate id round-trip.
  const [voteFor, setVoteFor] = useState<string | null>(null);
  const [support, setSupport] = useState(true);
  const voteSpec = (() => {
    const s = VOTE_SPEC[dao];
    if (s && hasFn(dao, s.fn)) return s;
    const fn = (["vote", "castVote"] as const).find((n) => hasFn(dao, n));
    return fn ? { fn, boolDirection: true } : undefined;
  })();
  const voteAvailable = !!voteSpec;
  const { data, isLoading, error } = useQuery({
    queryKey: ["proposals-rpc", dao],
    queryFn: async () => {
      const { createPublicClient } = await import("viem");
      const { arbitrum } = await import("viem/chains");
      const { RPC_URL } = await import("@/lib/contracts");
      const { cspResilientRpcTransport } = await import("@/lib/rpc-transport");
      const client = createPublicClient({
        chain: arbitrum,
        transport: cspResilientRpcTransport(RPC_URL),
      });
      const addr = CONTRACTS[dao].address as `0x${string}`;
      const abi = (CONTRACTS[dao] as any).abi as any;
      const countFn = ["proposalCount","getProposalCount"].find((n) => (abi as any[]).some((f:any)=>f?.type==="function" && f?.name===n));
      if (!countFn) return { items: [] as Array<Record<string, unknown>>, total: 0 };
      const total = Number(await client.readContract({ address: addr, abi, functionName: countFn as any }) as bigint);
      const ids = Array.from({length: Math.min(total, 50)}, (_,i)=> total - i); // newest first
      const getter = ["getProposal","proposals","getProposalDetails"].find((n) => (abi as any[]).some((f:any)=>f?.type==="function" && f?.name===n));
      const items: Array<Record<string, unknown>> = [];
      for (const id of ids) {
        let raw: any = undefined;
        if (getter) {
          try { raw = await client.readContract({ address: addr, abi, functionName: getter as any, args: [BigInt(id)] }); } catch {}
        }
        // best-effort decode common shapes
        const obj: any = Array.isArray(raw) ? {} : (raw ?? {});
        const get = (k:string) => obj?.[k] ?? undefined;
        const desc = get('description') ?? get('desc') ?? (Array.isArray(raw) ? raw.find((x:any)=>typeof x==="string" && x.length>3 && !x.startsWith("0x")) : undefined);
        const forVotes = get('forVotes') ?? get('yesVotes') ?? get('votesFor') ?? get('forWeight');
        const againstVotes = get('againstVotes') ?? get('noVotes') ?? get('votesAgainst') ?? get('againstWeight');
        const executed = get('executed');
        const passed = get('passed');
        const status = executed === true ? 'executed' : passed === true ? 'passed' : passed === false && executed === false ? 'active' : 'on-chain';
        items.push({
          proposalId: id,
          description: typeof desc === 'string' ? desc : "On-chain proposal",
          status,
          tally: {
            for: typeof forVotes === 'bigint' ? Number(forVotes/10n**18n) : (typeof forVotes === 'number' ? forVotes : 0),
            against: typeof againstVotes === 'bigint' ? Number(againstVotes/10n**18n) : (typeof againstVotes === 'number' ? againstVotes : 0),
            total: typeof forVotes === 'bigint' && typeof againstVotes === 'bigint' ? Number((forVotes+againstVotes)/10n**18n) : 0,
          },
          blockNumber: "—",
        });
      }
      return { items, total };
    },
    staleTime: 15_000,
  });
  if (isLoading) return <div className="space-y-3"><div className="skeleton h-20 w-full" /><div className="skeleton h-20 w-full" /></div>;
  if (error) return <Empty text="Could not load proposals on-chain. Direct proposal counts remain available in the live reads below." />;
  if (!data?.items.length)
    return (
      <Empty
        text={
          <>
            No proposals found on-chain yet. Use the proposal form above to create one (members, 50 LP).
          </>
        }
      />
    );
  return (
    <div className="space-y-3">
      {data.items.map((proposal, i) => {
        const tally = proposal.tally as { for?: number; against?: number; total?: number } | undefined;
        // Absent status is "unknown", not "open": the indexer leaves rows at
        // their default until a lifecycle event is decoded, so a missing value
        // must never read as a healthy live proposal.
        const status =
          typeof proposal.status === "string" && proposal.status.trim()
            ? proposal.status.trim().toLowerCase()
            : "unknown";
        return (
          <div key={`${dao}-${proposal.proposalId}-${i}`} className="rounded-xl border border-ink-800 bg-ink-900/50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="label">Proposal #{String(proposal.proposalId)}</div>
                <div className="mt-1 text-sm text-ink-100">{String(unwrapBytes(proposal.description) || "On-chain proposal")}</div>
              </div>
              <span className={`chip ${PROPOSAL_STATUS_TONE[status] ?? ""}`}>{status}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-400">
              <span>For <b className="text-emerald-300">{tally?.for ?? 0}</b></span>
              <span>Against <b className="text-red-300">{tally?.against ?? 0}</b></span>
              <span>Votes <b className="text-ink-200">{tally?.total ?? 0}</b></span>
              <span>Block <b className="mono text-ink-300">{String(proposal.blockNumber ?? "—")}</b></span>
            </div>
            {voteAvailable ? (
              <div className="mt-3">
                <button
                  className="btn btn-ghost btn-sm"
                  aria-expanded={voteFor === String(proposal.proposalId)}
                  onClick={() => setVoteFor(voteFor === String(proposal.proposalId) ? null : String(proposal.proposalId))}
                >
                  {voteFor === String(proposal.proposalId) ? "Close vote" : "Vote"}
                </button>
                {voteFor === String(proposal.proposalId) ? (
                  <div className="mt-3">
                    <VoteBox key={String(proposal.proposalId)} dao={dao} proposalId={String(proposal.proposalId)} support={support} setSupport={setSupport} />
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Vote entry points. Bee's redeployed ABI exposes named vote(uint256,bool);
 * grow/iskon/forest share selector 0xc9d27afe(proposalId, direction);
 * corral and DAC share 0xd46a5d7e(proposalId, direction, weight) — corral
 * emits Voted(id, voter, direction, weight) and DAC checks the same three-arg
 * EIP-712 struct hash; ant uses 0x8e3abd59(proposalId, direction). Selectors
 * are kept exact.
 */
const VOTE_SPEC: Partial<Record<ContractKey, { fn: string; weightFn?: string; boolDirection?: boolean }>> = {
  bee: { fn: "vote", boolDirection: true },
  grow: { fn: "vote", boolDirection: true },
  iskon: { fn: "vote", boolDirection: true },
  forest: { fn: "vote", boolDirection: true },
  corral: { fn: "vote", weightFn: "votingPower", boolDirection: true },
  dac: { fn: "Unresolved_d46a5d7e", weightFn: "lpBalances" },
  ant: { fn: "vote", weightFn: "getVotingWeight", boolDirection: true },
  art: { fn: "vote", boolDirection: true },
  water: { fn: "vote", boolDirection: true },
  ecobrick: { fn: "vote", boolDirection: true },
  hemp: { fn: "vote", weightFn: "votingPower", boolDirection: true },
  leyline: { fn: "vote", weightFn: "getEffectiveLPBalance", boolDirection: true },
  mexico: { fn: "vote", boolDirection: true },
  vault: { fn: "vote", boolDirection: true },
};

/**
 * Balance each DAO counts as voting power, read next to the vote button so
 * the weight a voter is about to sign is visible before signing. Weighted
 * DAOs (corral/dac) reuse their own weightFn, so the rail and the vote
 * argument can never disagree. grow/ant expose no such getter — no rail.
 */
const VOTE_POWER: Partial<Record<ContractKey, { fn: string; args?: (who: `0x${string}`) => readonly unknown[] }>> = {
  bee: { fn: "getVotingPower" },
  corral: { fn: "votingPower" },
  iskon: { fn: "getVotingWeight" },
  dac: { fn: "lpBalances" },
  forest: { fn: "getVotingWeight", args: (who) => [who] },
  ant: { fn: "getVotingWeight" },
  grow: { fn: "getEffectiveLPBalance" },
  art: { fn: "getVotingPower" },
  water: { fn: "getEffectiveLPBalance" },
  ecobrick: { fn: "getEffectiveLPBalance" },
  hemp: { fn: "votingPower" },
  leyline: { fn: "getEffectiveLPBalance" },
  mexico: { fn: "getEffectiveLPBalance" },
  vault: { fn: "getVotingPower" },
};

interface DaoOp {
  fn: string;
  label: string;
  kind: "amount" | "proposal" | "address" | "none";
  hint?: string;
}

/** Additional named writes verified against each recovered ABI. */
const DAO_OPS: Partial<Record<ContractKey, DaoOp[]>> = {
  bee: [
    { fn: "executeProposal", label: "Execute proposal", kind: "proposal" },
    { fn: "syncVault", label: "Sync vault balance", kind: "none" },
  ],
  grow: [{ fn: "depositDAI", label: "Deposit DAI", kind: "amount", hint: "Approve DAI first" }],
  // The redeployed Iskon dropped the sponsor-approval / master-transfer
  // surface (approveMember, sweepETH, cancelMasterTransfer, masterController
  // are absent from its bytecode — see tests/chain.test.ts KNOWN_ABSENT).
  // Joining is open via joinDAO() below; no extra ops are exposed.
  forest: [{ fn: "timeoutProposal", label: "Timeout proposal", kind: "proposal" }],
  ant: [{ fn: "depositOBS", label: "Deposit OBS", kind: "amount", hint: "Approve OBS first" }],
};

/**
 * Proposal-creation entry points identified in the decompiled bytecode: the
 * function that increments proposalCount and emits the creation event.
 * Argument semantics are positional and NOT verified.
 */
const PROPOSE_SPEC: Partial<Record<ContractKey, { fn: string; note?: string }>> = {
  bee: { fn: "createOffGridBeeHabitatProposal", note: "Requires ≥50 unexpired Bee LP voting power (getVotingPower ≥ PROPOSAL_THRESHOLD). Claim monthly LP first (100 LP/month, self-claim via claimMonthlyLpTokens, expires each 30-day epoch). joinDAO() grants membership only (no admin). Use the 10-argument form below (all five habitat booleans must be true, target acres ≥20, bee index ≤500000, requested funding > 0)." },
  corral: { fn: "createProposal", note: "Members only; burns 50 monthly LP (joining grants 100). Real signature: createProposal(string, uint8 category, address payee, uint32 siteId, uint32 headcount, uint256 budgetOBS, uint8 milestones, uint256 votingDays)." },
  grow: { fn: "createProposal", note: "Members only; burns 50 monthly LP. Real signature: createProposal(string description, uint256 durationDays)." },
  iskon: { fn: "createProposal", note: "Members only; burns 50 monthly LP. Real signature: createProposal(string description, uint256 durationDays)." },
  dac: { fn: "Unresolved_f092fe55", note: "Members only; burns 50 LP; the vault must be unlocked. LP comes from joinDAO() and the monthly epoch claim — depositing OBS into the vault never grants LP. The recovered argument layout could not be validated by live simulation; use the console with exact selectors." },
  forest: { fn: "createProposal", note: "Members only; burns 50 monthly LP weight. Real signature (simple): createProposal(string description, uint256 lpAmount). An overloaded 5-arg createProposal also exists (description,address,uint256,uint8,uint256) for funded projects." },
  ant: { fn: "createProposal", note: "Members only; costs 50 LP (monthly). Real signature: createProposal(uint256 projectId, uint256 obsAmount, address recipient, string description)." },
  art: { fn: "createArtProposal", note: "Active members only; burns 50 LP. Real signature: createArtProposal(string description, uint256 requiredBudgetDAI, uint256 durationDays)." },
  water: { fn: "createProposal", note: "Members only; burns 50 LP. Real signature: createProposal(string description, uint256 requestedFunds, address recipient, uint8 category, uint256 durationDays). Category: 0=LocalFarmProduce 1=OffGridInfrastructure 2=AtmosphericWaterSystem 3=FoodBankDelivery." },
  ecobrick: { fn: "createProposal", note: "Members only; burns 50 LP. Real signature: createProposal(string description, uint256 durationDays)." },
  leyline: { fn: "createProposal", note: "Members only; burns 50 LP. Real signature: createProposal(string description, uint256 amount, address beneficiary, uint16 milestoneCount, uint256 durationDays)." },
  mexico: { fn: "createProposal", note: "Members only; burns 50 LP. Real signature: createProposal(string description, uint256 durationDays)." },
  vault: { fn: "createProposal", note: "Active members only; burns 50 LP. Real signature: createProposal(string description, string projectScope, uint256 requestedAmount, uint256 durationDays)." },
};

const PROPOSE_FALLBACK: Partial<Record<ContractKey, string>> = {
  dac: "DAC proposal creation uses a recovered selector layout that could not be safely validated by live simulation; use the Contract Console with exact selectors.",
  hemp: "Hemp proposal creation takes a ProposalInput struct (10 fields including 3 covenant booleans that must be true). Use the Contract Console to call createProposal with the full tuple.",
};

const JOIN_NOTES: Partial<Record<ContractKey, string>> = {
  bee: "Normal join: press Join DAO to call joinDAO() on-chain (permissionless, no admin). Then claim monthly LP with the claim button (amount, max 100 LP/epoch) to get voting power.",
  ant: "Normal join: press Join DAO to call joinDAO() on-chain. You can also contribute DAI via contributeDAI(amount) (approve DAI first).",
  corral: "Normal join: press Join DAO to call joinDAO() on-chain (open join, grants 100 monthly LP). No ETH value required.",
  grow: "Normal join: press Join DAO to call joinDAO() on-chain (open join, grants 100 voting weight).",
  dac: "Normal join: press Join DAO to call joinDAO() on-chain (open join, grants 100 LP for the current epoch). No ETH value required.",
  forest: "Normal join: press Join DAO to call joinDAO() on-chain (registers member; grants no LP weight). No ETH value required.",
  iskon: "Normal join: press Join DAO to call joinDAO() on-chain (open join on this deployment).",
  art: "Normal join: press Join DAO to call joinDAO() on-chain (open join). Then claim monthly LP to gain voting power.",
  water: "Normal join: press Join DAO to call joinDAO() on-chain (open join). Then claim monthly LP to gain voting power.",
  ecobrick: "Normal join: press Join DAO to call joinDAO() on-chain (open join). Then claim monthly LP to gain voting power.",
  hemp: "Normal join: press Join DAO to call joinDAO() on-chain (permissionless, no admin). Then claim monthly LP (100 LP/month, expires at epoch end) and vote.",
  leyline: "Normal join: press Join DAO to call joinDAO() on-chain (open join). Then claim monthly LP to gain voting power.",
  mexico: "Normal join: press Join DAO to call joinDAO() on-chain (open join). Then claim monthly LP to gain voting power.",
  vault: "Normal join: press Join DAO to call joinDAO() on-chain (open join). Then claim monthly LP to gain voting power.",
};

function VoteBox({
  dao,
  proposalId,
  setProposalId,
  support,
  setSupport,
}: {
  dao: ContractKey;
  proposalId: string;
  /** Absent when the id is pinned to a proposal row; the box then locks it. */
  setProposalId?: (v: string) => void;
  support: boolean;
  setSupport: (v: boolean) => void;
}) {
  const { address } = useAccount();
  const spec = (() => {
    const s = VOTE_SPEC[dao];
    if (s && hasFn(dao, s.fn)) return s;
    const fn = (["vote", "castVote"] as const).find((n) => hasFn(dao, n));
    return fn ? { fn, boolDirection: true } : undefined;
  })();
  const action = useAction();
  const [weight, setWeight] = useState("");
  const who = address ?? DUMMY;
  const weighted = !!spec?.weightFn;
  const isDac = dao === "dac";
  const proposalIndex = BigInt(proposalId || "0");

  // On-chain record for the entered proposal id: proves the id exists before
  // voting (indexer events are not authoritative). Bee exposes named getters
  // instead of the `proposals(id)` mapping.
  const inspectCalls = useMemo(() => {
    if (dao === "bee") {
      return [
        { fn: "getProposalCount" },
        { fn: "getProjectCount" },
        { fn: "getProposalId", args: [proposalIndex] },
        { fn: "getProposalProposer", args: [proposalIndex] },
        { fn: "getProposalDescription", args: [proposalIndex] },
        { fn: "getProposalEndTime", args: [proposalIndex] },
        { fn: "getProposalExecuted", args: [proposalIndex] },
        { fn: "getProposalAgainstVotes", args: [proposalIndex] },
      ].filter((c) => hasFn("bee", c.fn));
    }
    return hasFn(dao, "proposals") ? [{ fn: "proposals", args: [proposalIndex] }] : [];
  }, [dao, proposalIndex]);
  const { data: record } = useReadMany(dao, inspectCalls, { enabled: inspectCalls.length > 0 });

  // Voting-power rail: what this wallet can vote with, read straight from the
  // DAO's own getter (votingPower / lpBalances / getVotingPower / weight).
  const powerSpec: { fn: string; args?: (who: `0x${string}`) => readonly unknown[] } | undefined =
    spec?.weightFn ? { fn: spec.weightFn } : VOTE_POWER[dao];
  const { data: power } = useRead<bigint>(
    dao,
    powerSpec?.fn ?? "proposalCount",
    powerSpec ? (powerSpec.args?.(who) ?? [who]) : [],
    { enabled: !!powerSpec, refetchInterval: isDac || dao === "bee" ? 15_000 : undefined, staleTime: 0 },
  );
  // DAC's vote() only counts LP when the wallet is a member AND claimed in
  // the current epoch (lastClaimEpoch >= currentEpoch); raw lpBalances alone
  // reverts with NotAMember / InsufficientLP. Read the gates alongside it.
  const { data: dacMemberData } = useRead<boolean>("dac", "isMember", [who], {
    enabled: isDac && !!address,
    refetchInterval: 15_000,
  });
  const { data: dacLastClaimData } = useRead<bigint>("dac", "lastClaimEpoch", [who], {
    enabled: isDac && !!address,
    refetchInterval: 15_000,
  });
  const { data: dacEpochData } = useRead<bigint>("dac", "currentEpoch", [], {
    enabled: isDac,
    refetchInterval: 15_000,
  });
  const { data: cast } = useRead<bigint>("dac", "votesCast", [BigInt(proposalId || "0"), who], { enabled: dao === "dac" });
  // "Have I voted?" rail: bee hasVoted, corral voteDirection, grow/iskon
  // hasVotedOnProposal (all keyed by proposal id + wallet).
  const votedFn = hasFn(dao, "hasVotedOnProposal")
    ? "hasVotedOnProposal"
    : hasFn(dao, "hasVoted")
      ? "hasVoted"
      : hasFn(dao, "voteDirection")
        ? "voteDirection"
        : undefined;
  const { data: voted } = useRead<boolean>(
    dao,
    votedFn ?? "proposalCount",
    votedFn ? [BigInt(proposalId || "0"), who] : [],
    { enabled: !!votedFn && !!address },
  );
  if (!spec) return null;

  const dacMember = memberState(dacMemberData);
  const dacLastClaim = typeof dacLastClaimData === "bigint" ? dacLastClaimData : undefined;
  const dacEpoch = typeof dacEpochData === "bigint" ? dacEpochData : undefined;
  const dacStateKnown =
    dacMember !== undefined && dacEpoch !== undefined && dacLastClaim !== undefined && power !== undefined;
  const dacEligible =
    isDac && dacMember === true && dacEpoch !== undefined && dacLastClaim !== undefined && dacLastClaim >= dacEpoch;
  // Effective voting weight: DAC requires membership plus a claim in the
  // current epoch, so an ineligible wallet has 0 spendable LP even if a stale
  // lpBalances value remains on-chain.
  const effectivePower: bigint | undefined = !isDac
    ? power
    : !address || !dacStateKnown
      ? undefined
      : dacEligible
        ? power
        : 0n;

  // A malformed weight must never fall back to the wallet's full balance:
  // the user would see their typed value while a full-weight vote is sent.
  // Blank means "use my full effective balance"; invalid input disables the button.
  const weightWei = (() => {
    if (!weight.trim()) return effectivePower ?? 0n;
    try { return parseUnits(weight, 18); } catch { return undefined; }
  })();
  const badWeight = weight.trim() !== "" && weightWei === undefined;
  const overWeight =
    weighted && weightWei !== undefined && effectivePower !== undefined && weightWei > effectivePower;
  const selector = functionSelector(dao, spec.fn);
  const recovered = spec.fn.startsWith("Unresolved_");
  const weightPlaceholder =
    !address
      ? "weight · connect a wallet for your balance"
      : isDac
        ? effectivePower === undefined
          ? "weight · checking membership and epoch…"
          : dacEligible
            ? `weight · blank = available LP (${fmt(effectivePower, 18, 4)})`
            : dacMember === false
              ? "weight · join DAC DAO first"
              : "weight · claim this epoch to activate LP"
        : `weight · blank = full balance (${fmt(power, (dao==='forest'||dao==='ant')?0:18, 4)})`;

  return (
    <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
      <div className="text-sm font-semibold">Cast a monthly vote</div>
      <div className="mt-1 text-xs leading-5 text-ink-400">
        {recovered ? "Recovered selector" : "Selector"} <span className="mono text-violet-300">{selector}</span>.
        {weighted
          ? " The bytecode expects proposal id + direction + weight and enforces membership/window rules."
          : " The bytecode expects proposal id + direction and enforces membership/window rules."}
        {" "}{spec.boolDirection
          ? `Direction is sent as bool: ${support ? "true" : "false"} for the selected ${support ? "For" : "Against"} option.`
          : `Direction is a raw word: ${support ? "1" : "0"} is sent for the selected ${support ? "For" : "Against"} option. That encoding is inferred from bytecode, not verified source; the confirmation repeats the exact values.`}
      </div>
      {voted ? (
        <div className="mt-2 text-xs text-emerald-300">
          You already voted on proposal #{proposalId}.
        </div>
      ) : null}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <input
          className="input"
          value={proposalId}
          onChange={(e) => setProposalId?.(e.target.value.replace(/\D/g, ""))}
          readOnly={!setProposalId}
          placeholder="proposal id"
          aria-label="Proposal id"
          inputMode="numeric"
          autoCapitalize="none"
          autoCorrect="off"
        />
        <select className="input" value={support ? "for" : "against"} onChange={(e) => setSupport(e.target.value === "for")} aria-label="Vote direction">
          <option value="for">For</option>
          <option value="against">Against</option>
        </select>
      </div>
      {/* Voting power on the same screen as the vote: the weight rail below
          reads the same getter, so a voter never signs blind. */}
      {powerSpec ? (
        <div className="mt-2 flex items-center justify-between rounded-lg border border-ink-800 bg-ink-950/50 px-3 py-2 text-xs">
          <span className="text-ink-400">
            {isDac ? "Spendable LP weight" : "Your voting power"} · <span className="mono text-ink-500">{powerSpec.fn}</span>
          </span>
          <span className="mono text-ink-100">
            {address ? fmt(isDac ? effectivePower : power, 18, 4) : "Connect a wallet"}
          </span>
        </div>
      ) : null}
      {dao === "bee" && address && power === 0n && (
        <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-100">
          Bee&apos;s <span className="mono">getVotingPower(address)</span> is genuinely 0 for this wallet.
          Bee&apos;s 100 LP/month is a ceiling issued by the admin/robot via{" "}
          <span className="mono">issueMonthlyLpTokens(address,uint256)</span> and expires every 30-day epoch;{" "}
          <span className="mono">joinDAO()</span> only records membership. The open 100 LP/month rail is DAC DAO
          (membership + monthly claim) — see the LP rail below.
        </p>
      )}
      {isDac && (
        <>
          <div className="mt-2 rounded-lg border border-ink-800 bg-ink-950/50 px-3 py-2">
            <Row
              k="Membership"
              v={
                !address
                  ? "Connect a wallet"
                  : dacMember === undefined
                    ? "Checking…"
                    : dacMember
                      ? "Member"
                      : "Not a member"
              }
            />
            <Row k="Your LP balance" v={address ? fmt(power, ((dao as string)==='forest'||(dao as string)==='ant')?0:18, 4) : "Connect a wallet"} />
            <Row
              k="Current epoch / last claim"
              v={
                dacEpoch !== undefined
                  ? `${dacEpoch.toString()} / ${dacLastClaim !== undefined ? dacLastClaim.toString() : "—"}`
                  : "—"
              }
            />
            <Row
              k="Available voting weight"
              v={!address ? "Connect a wallet" : effectivePower !== undefined ? `${fmt(effectivePower, 18, 4)} LP` : "Checking…"}
            />
          </div>
          {address && (
            <p className={`mt-1 text-xs leading-5 ${dacEligible ? "text-emerald-300" : "text-amber-300"}`}>
              {!dacStateKnown
                ? "Checking membership and current epoch…"
                : dacMember === false
                  ? "Join DAC DAO first — voting requires membership and an LP claim in the current epoch."
                  : dacLastClaim !== undefined && dacEpoch !== undefined && dacLastClaim < dacEpoch
                    ? `Your LP was last claimed in epoch ${dacLastClaim.toString()}; claim epoch ${dacEpoch.toString()} on the LP dashboard to activate voting weight.`
                    : `Current epoch ${dacEpoch?.toString() ?? "—"} is claimed; up to ${fmt(power, ((dao as string)==='forest'||(dao as string)==='ant')?0:18, 4)} LP is spendable.`}
            </p>
          )}
        </>
      )}
      {inspectCalls.length > 0 && (
        <div className="mt-3 rounded-lg border border-ink-800 bg-ink-950/50 p-3">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="label">On-chain record</span>
            <span className="mono text-xs text-ink-500">proposal #{proposalId || "0"}</span>
          </div>
          {inspectCalls.map((call) => (
            <Row key={call.fn} k={PROPOSAL_READ_LABELS[call.fn] ?? call.fn} v={valueDisplay(record?.[call.fn], call.fn)} />
          ))}
          {dao === "bee" && (
            <p className="mt-1 text-xs leading-4 text-ink-500">
              Project detail reads (creator, deadline, milestones) remain in the raw console.
            </p>
          )}
        </div>
      )}
      {weighted && (
        <div className="mt-2">
          <input
            className="input"
            value={weight}
            onChange={(e) => setWeight(normalizeAmountInput(e.target.value))}
            placeholder={weightPlaceholder}
            inputMode="decimal"
            aria-label="Vote weight"
          />
          <div className="mt-1 text-xs text-ink-500">
            {spec.weightFn === "lpBalances"
              ? "Weight rail: DAC lpBalances(address) — requires membership and a current-epoch claim."
              : "Weight rail: votingPower(address)."}
            {dao === "dac" && address && <> Recorded weight for this proposal: <span className="mono text-ink-300">{fmt(cast, 18, 4)}</span>.</>}
          </div>
          {badWeight && (
            <p className="mt-1 text-xs text-red-300">
              Invalid weight: enter a decimal amount (max 18 decimals) or leave it blank to use your full balance.
            </p>
          )}
          {overWeight && effectivePower !== undefined && (
            <p className="mt-1 text-xs text-amber-300">
              Weight exceeds your available voting weight of {fmt(effectivePower, 18, 4)}{isDac ? " LP" : ""}.
            </p>
          )}
        </div>
      )}
      <button
        className="btn btn-violet mt-3 w-full"
        disabled={
          !address || action.isPending || (dao === "bee" && power === 0n) ||
          (weighted && (
            weightWei === undefined || weightWei <= 0n || effectivePower === undefined || overWeight ||
            (isDac && !dacEligible)
          ))
        }
        onClick={() => {
          const id = BigInt(proposalId || "0");
          const direction = spec.boolDirection ? support : support ? 1n : 0n;
          // Never encode a malformed weight as 0 or as the full balance: the
          // button is disabled, and this guard keeps the raw args undefined.
          const args = weighted
            ? weightWei === undefined || effectivePower === undefined || (isDac && !dacEligible)
              ? undefined
              : [id, direction, weightWei]
            : [id, direction];
          if (!args) return;
          if (recovered && !confirmRecoveredWrite(dao, spec.fn, args)) return;
          void action.write({ contract: dao, fn: spec.fn, args });
        }}
      >
        {action.isPending
          ? "Voting…"
          : dao === "bee" && power === 0n
            ? "No Bee LP voting power"
            : "Cast vote"}
      </button>
      <PqcConsent
        contract={dao}
        action="vote"
        arg1={BigInt(proposalId || "0")}
        arg2={support ? 1n : 0n}
        label="Sign vote consent (PQC)"
      />
      <ActionBanner {...action} onReset={action.reset} successText="Vote submitted" />
    </div>
  );
}

function OpRow({ dao, op }: { dao: ContractKey; op: DaoOp }) {
  const action = useAction();
  const [value, setValue] = useState("");
  const valid =
    op.kind === "none" ? true :
      op.kind === "address" ? /^0x[0-9a-fA-F]{40}$/.test(value) :
        /^\d+$/.test(value);
  const args = op.kind === "none" ? [] : op.kind === "address" ? [value] : [BigInt(value || "0")];
  return (
    <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold">{op.label}</div>
          <div className="mono mt-0.5 text-xs text-ink-500">{op.fn}({op.kind === "none" ? "" : op.kind === "address" ? "address" : "uint256"}){op.hint ? ` · ${op.hint}` : ""}</div>
        </div>
        <div className="flex items-center gap-2">
          {op.kind !== "none" && (
            <input
              className="input w-44"
              value={value}
              onChange={(e) => setValue(op.kind === "address" ? e.target.value : e.target.value.replace(/\D/g, ""))}
              placeholder={op.kind === "address" ? "0x…" : op.kind === "proposal" ? "proposal id" : "amount in wei"}
              aria-label={`${op.label} argument`}
              inputMode={op.kind === "address" ? undefined : "numeric"}
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
            />
          )}
          <button className="btn btn-ghost btn-sm" disabled={!valid || action.isPending} onClick={() => void action.write({ contract: dao, fn: op.fn, args })}>
            {action.isPending ? "…" : "Run"}
          </button>
        </div>
      </div>
      <ActionBanner {...action} onReset={action.reset} />
    </div>
  );
}

function DaoOps({ dao }: { dao: ContractKey }) {
  const ops = (DAO_OPS[dao] ?? []).filter((op) => hasFn(dao, op.fn));
  if (!ops.length) return null;
  return (
    <Card>
      <SectionTitle right={<span className="chip">recovered writes</span>}>DAO operations</SectionTitle>
      <div className="space-y-3">
        {ops.map((op) => <OpRow key={op.fn} dao={dao} op={op} />)}
      </div>
      <p className="mt-3 text-xs leading-5 text-ink-500">
        Every action simulates gas before your wallet signs. Token deposits need an ERC-20 approval first;
        admin-only calls revert in simulation unless your wallet is authorised.
      </p>
    </Card>
  );
}

type ProposeArgSpec = { key: string; label: string; kind: "uint" | "uint32" | "address" | "bool" | "string"; def: string; hint?: string };

/**
 * Best-effort argument layouts recovered from the create entry points in the
 * decompiled bytecode (positional; argN names are the ABI's). The defaults
 * encode the observed constraints (e.g. arg1 >= 6, arg4 > 250, arg7 in 3-30
 * days, arg1 < 20, arg2 > 500000). These are NOT verified — the built-in
 * simulation shows the real revert reason if an encoding is wrong.
 */
const PROPOSE_ARGS: Partial<Record<ContractKey, ProposeArgSpec[]>> = {
  bee: [
    { key: "desc", label: "description (string)", kind: "string", def: "Off-grid bee habitat proposal", hint: "non-empty" },
    { key: "acres", label: "targetAcresForBees (uint256)", kind: "uint", def: "20", hint: "≥ 20" },
    { key: "index", label: "proposedBeePopulationIndex (uint256)", kind: "uint", def: "1000", hint: "≤ 500000" },
    { key: "funding", label: "requestedFunding (uint256, wei)", kind: "uint", def: "1000000000000000000", hint: "> 0 (1 OBS)" },
    { key: "recipient", label: "payoutRecipient (address)", kind: "address", def: DUMMY, hint: "non-zero" },
    { key: "solar", label: "solarAndBatteryEquipped (bool)", kind: "bool", def: "true", hint: "must be true" },
    { key: "water", label: "atmosphericWaterGenEquipped (bool)", kind: "bool", def: "true", hint: "must be true" },
    { key: "land", label: "landAcquisitionIncluded (bool)", kind: "bool", def: "true", hint: "must be true" },
    { key: "equipment", label: "equipmentAcquisitionIncluded (bool)", kind: "bool", def: "true", hint: "must be true" },
    { key: "honey", label: "honeyProductionAndDistribution (bool)", kind: "bool", def: "true", hint: "must be true" },
  ],
  corral: [
    { key: "desc", label: "description (string)", kind: "string", def: "Corral farm proposal" },
    { key: "category", label: "category (uint8)", kind: "uint", def: "0", hint: "enum Category (0-based)" },
    { key: "payee", label: "payee (address)", kind: "address", def: DUMMY, hint: "recipient must not be zero" },
    { key: "siteId", label: "siteId (uint32)", kind: "uint32", def: "0" },
    { key: "headcount", label: "headcount (uint32)", kind: "uint32", def: "251", hint: "must be > 250" },
    { key: "budgetOBS", label: "budgetOBS (uint256, wei)", kind: "uint", def: "0" },
    { key: "milestones", label: "milestones (uint8)", kind: "uint", def: "1", hint: "1-255" },
    { key: "votingDays", label: "votingDays (uint256)", kind: "uint", def: "7", hint: "3–30 days" },
  ],
  grow: [
    { key: "desc", label: "description (string)", kind: "string", def: "Proposal description" },
    { key: "days", label: "durationDays (uint256)", kind: "uint", def: "7", hint: "1–30 days" },
  ],
  iskon: [
    { key: "desc", label: "description (string)", kind: "string", def: "Proposal description" },
    { key: "days", label: "durationDays (uint256)", kind: "uint", def: "7", hint: "> 0 days" },
  ],
  forest: [
    { key: "desc", label: "description (string)", kind: "string", def: "Reforestation proposal" },
    { key: "lp", label: "lpAmount (uint256, wei)", kind: "uint", def: "50000000000000000000", hint: "LP amount (e.g. 50 LP = 50000000000000000000)" },
  ],
  ant: [
    { key: "projectId", label: "projectId (uint256)", kind: "uint", def: "0" },
    { key: "obsAmount", label: "obsAmount (uint256, wei)", kind: "uint", def: "0" },
    { key: "recipient", label: "recipient (address)", kind: "address", def: DUMMY },
    { key: "desc", label: "description (string)", kind: "string", def: "Antarctica research proposal" },
    { key: "days", label: "durationDays (uint256)", kind: "uint", def: "7", hint: "> 0 days" },
  ],
  art: [
    { key: "desc", label: "description (string)", kind: "string", def: "Arizona art proposal" },
    { key: "budget", label: "requiredBudgetDAI (uint256, wei)", kind: "uint", def: "0" },
    { key: "days", label: "durationDays (uint256)", kind: "uint", def: "7", hint: "> 0 days" },
  ],
  water: [
    { key: "desc", label: "description (string)", kind: "string", def: "Water generation proposal" },
    { key: "funds", label: "requestedFunds (uint256, wei)", kind: "uint", def: "0" },
    { key: "recipient", label: "recipient (address)", kind: "address", def: DUMMY },
    { key: "category", label: "category (uint8)", kind: "uint", def: "0", hint: "0=LocalFarmProduce 1=OffGridInfrastructure 2=AtmosphericWaterSystem 3=FoodBankDelivery" },
    { key: "days", label: "durationDays (uint256)", kind: "uint", def: "7", hint: "> 0 days" },
  ],
  ecobrick: [
    { key: "desc", label: "description (string)", kind: "string", def: "EcoBrick proposal" },
    { key: "days", label: "durationDays (uint256)", kind: "uint", def: "7", hint: "1-365 days" },
  ],
  leyline: [
    { key: "desc", label: "description (string)", kind: "string", def: "Ley line / ziggurat proposal" },
    { key: "amount", label: "amount (uint256, wei)", kind: "uint", def: "0" },
    { key: "beneficiary", label: "beneficiary (address)", kind: "address", def: DUMMY },
    { key: "milestones", label: "milestoneCount (uint16)", kind: "uint32", def: "1", hint: "1-24" },
    { key: "days", label: "durationDays (uint256)", kind: "uint", def: "7", hint: "> 0 days" },
  ],
  mexico: [
    { key: "desc", label: "description (string)", kind: "string", def: "Mexico off-grid proposal" },
    { key: "days", label: "durationDays (uint256)", kind: "uint", def: "7", hint: "1-365 days" },
  ],
  vault: [
    { key: "desc", label: "description (string)", kind: "string", def: "World vault proposal" },
    { key: "scope", label: "projectScope (string)", kind: "string", def: "General" },
    { key: "amount", label: "requestedAmount (uint256, wei)", kind: "uint", def: "0" },
    { key: "days", label: "durationDays (uint256)", kind: "uint", def: "7", hint: "1-90 days" },
  ],
  // dac/hemp: no safe generic form (recovered/struct args). Use console.
};

function parseProposeArg(spec: ProposeArgSpec, v: string): unknown {
  if (spec.kind === "string") return v;
  if (spec.kind === "address") return /^0x[0-9a-fA-F]{40}$/.test(v) ? v : undefined;
  if (spec.kind === "bool") return v === "true" ? true : v === "false" ? false : undefined;
  const n = v.trim();
  if (!/^\d+$/.test(n)) return undefined;
  return BigInt(n);
}

function ProposeCard({ dao }: { dao: ContractKey }) {
  const spec = PROPOSE_SPEC[dao] ?? (() => {
    const candidates = ["createProposal", "createArtProposal", "propose", "submitProposal"] as const;
    const fnName = candidates.find((n) => hasFn(dao, n));
    return fnName
      ? { fn: fnName, note: "Member-gated proposal creation (detected from ABI). Write a description and sign; the on-chain simulation will show the real revert reason if any rule is not met." }
      : undefined;
  })();
  const abi = getContractAbi(dao).abi;
  const fn = spec ? abi.find((i) => i.type === "function" && i.name === spec.fn) : undefined;
  const sig =
    spec && fn && "inputs" in fn
      ? `${spec.fn}(${(fn.inputs ?? []).map((i) => i.type).join(", ")})`
      : spec?.fn;
  /** How many words the recovered layout expects; a lone description fits only 0–1. */
  const inputCount = fn && "inputs" in fn ? fn.inputs.length : 0;

  const { address } = useAccount();
  const who = address ?? DUMMY;
  const joinAction = useAction();

  // Membership check: bee needs voting power >= PROPOSAL_THRESHOLD;
  // corral/grow/iskon/dac need membership (dac also needs the vault unlocked).
  const abiFns = getContractAbi(dao).abi.filter((i) => i.type === "function").map((i) => i.name);
  const memberFn = abiFns.includes("isMember") ? "isMember" : abiFns.includes("members") ? "members" : undefined;
  const memberCalls =
    dao === "bee"
      ? [{ fn: "getVotingPower", args: [who] }, { fn: "PROPOSAL_THRESHOLD" }]
      : memberFn
        ? [{ fn: memberFn, args: [who] }]
        : [];
  const beeReads = useReadMany("bee", memberCalls, {
    enabled: dao === "bee" && !!address,
    allowFailure: true,
    refetchInterval: 15_000,
  });
  const memReads = useReadMany(dao, memberCalls, { enabled: !!address, refetchInterval: 15_000, allowFailure: true });
  const vaultRead = useReadMany(dao, [{ fn: "isVaultUnlocked" }], { enabled: dao === "dac" && !!address });

  // LP / voting-power line: the balance this DAO counts for proposals and
  // votes (dac lpBalances, corral votingPower, bee/iskon getVotingPower,
  // forest getVotingWeight). Bee's value arrives with the membership read
  // above, so it is reused instead of issuing a second call.
  const powerSpec = VOTE_POWER[dao];
  const powerRead = useRead<bigint>(
    dao,
    powerSpec?.fn ?? "proposalCount",
    powerSpec ? (powerSpec.args?.(who) ?? [who]) : [],
    { enabled: !!address && !!powerSpec && dao !== "bee", refetchInterval: 15_000, staleTime: 0 },
  );
  const powerValue: unknown = dao === "bee" ? beeReads.data?.getVotingPower : powerRead.data;
  /** The token the proposal rules demand, lifted from the DAO-specific note. */
  const tokenWord = (spec?.note ?? "").match(/\b(LP|OBS|DAI)\b/i)?.[1]?.toUpperCase();

  let member = false;
  let memberReason = "Connect a wallet to check membership.";
  if (address && spec) {
    // Ant membership check needs joinAction available
    const antMemberCheck = dao === "ant" && address && joinAction.isSuccess;

    if (dao === "bee") {
      const power = beeReads.data?.getVotingPower;
      const threshold = beeReads.data?.PROPOSAL_THRESHOLD;
      member = typeof power === "bigint" && typeof threshold === "bigint" && power >= threshold;
      memberReason = member
        ? `Bee LP voting power (${fmt(power, ((dao as string)==='forest'||(dao as string)==='ant')?0:18, 4)}) meets the proposal threshold (${fmt(threshold, ((dao as string)==='forest'||(dao as string)==='ant')?0:18, 4)}).`
        : `Bee voting power is ${typeof power === "bigint" ? fmt(power, ((dao as string)==='forest'||(dao as string)==='ant')?0:18, 4) : "—"} / ≥${typeof threshold === "bigint" ? fmt(threshold, ((dao as string)==='forest'||(dao as string)==='ant')?0:18, 4) : "50"} LP. Claim monthly LP yourself (max 100 LP/epoch, expires each 30-day epoch; no admin issuance). joinDAO() grants membership only.`;
    } else if (dao === "dac") {
      member = memReads.data?.isMember === true && vaultRead.data?.isVaultUnlocked === true;
      memberReason = member
        ? "Member and DAC vault unlocked."
        : "Not a member, or the DAC vault is locked.";
    } else if (dao === "ant") {
      // ant: membership is earned by contributing DAI each epoch via contributeDAI();
      // no isMember()/members() function in recovered ABI; check join action success
      member = false;
      memberReason = "Connect a wallet and contribute DAI to join Ant DAO.";
      if (address && joinAction.isSuccess) {
        member = true;
        memberReason = "Member — contributed DAI this epoch.";
      }
    } else {
      // corral: members(address) returns uint256; treat non-zero as member
      // dac/other: check against true boolean
      if (dao === "corral") {
        const membersResult = memReads.data?.[memberFn ?? ""];
        member = typeof membersResult === "bigint" ? membersResult > 0n : !!membersResult;
        memberReason = member ? "Membership confirmed." : "You are not a member of this DAO.";
      } else if (memberFn) {
        member = memReads.data?.[memberFn ?? ""] === true;
        memberReason = member ? "Membership confirmed." : "You are not a member of this DAO.";
      } else {
        // No membership getter in ABI (common for newly wired DAOs) — don't block;
        // the on-chain simulation/wallet will enforce the real rule.
        member = true;
        memberReason = "Membership not readable from ABI — you can still try; the transaction will simulate before signing.";
      }
    }
  }

  // One action state per form so the banner always belongs to the button that
  // produced it: the description box and the advanced layout are separate
  // entry points with separate pending/success/error feedback.
  const descAction = useAction();
  const advAction = useAction();

  // Membership reads are async: the gate line must say it is checking instead
  // of flashing "not a member" before the first result lands.
  const memberLoading = !!address && !!spec && (beeReads.isLoading || memReads.isLoading);

  const argSpecs = PROPOSE_ARGS[dao] ?? [];
  const payable = ["corral"].includes(dao);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [valueStr, setValueStr] = useState("1");
  const [formError, setFormError] = useState("");
  const [description, setDescription] = useState("");
  const [descError, setDescError] = useState("");

  const setVal = (k: string, v: string) => setVals((s) => ({ ...s, [k]: v }));

  /**
   * Description-only create, offered for every DAO with a known proposal entry
   * point. It sends the typed text as the single argument to the recovered
   * selector; layouts that need more words are rejected by the encoder or the
   * pre-sign simulation, and the banner reports the real reason.
   */
  const submitDescription = () => {
    if (!spec || !address) return;
    const desc = description.trim();
    if (!desc) {
      setDescError("Describe the proposal before submitting.");
      return;
    }
    if (!hasFn(dao, spec.fn)) {
      setDescError(`${spec.fn} is missing from the recovered ${dao} ABI, so it cannot be encoded here — add it (or call the exact selector in the console) first.`);
      return;
    }
    if (inputCount !== 1) {
      setDescError(`${sig} expects ${inputCount} arguments, so a description-only call cannot be encoded. Use the full form below or the raw contract console.`);
      return;
    }
    setDescError("");
    if (spec.fn.startsWith("Unresolved_") && !confirmRecoveredWrite(dao, spec.fn, [desc])) return;
    void descAction.write({ contract: dao, fn: spec.fn, args: [desc] });
  };

  const submit = () => {
    if (!spec || !address) return;
    setFormError("");
    const args = argSpecs.map((s) => parseProposeArg(s, vals[s.key] ?? s.def));
    if (args.some((a) => a === undefined)) {
      setFormError("Fill every argument (defaults are best-effort; see hints).");
      return;
    }
    let value = 0n;
    if (payable) {
      const n = valueStr.trim();
      if (!/^\d+$/.test(n) || BigInt(n) <= 0n) {
        setFormError("This create is payable: enter a value > 0 (wei).");
        return;
      }
      value = BigInt(n);
    }
    if (spec.fn.startsWith("Unresolved_") && !confirmRecoveredWrite(dao, spec.fn, args as readonly unknown[], value)) return;
    void advAction.write({
      contract: dao,
      fn: spec.fn,
      args: args as readonly unknown[],
      value: value > 0n ? value : undefined,
    });
  };

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">governance</span>}>Make a proposal</SectionTitle>
      <p className="mt-1 text-sm leading-6 text-ink-400">
        Write your proposal in the text box below, then press <b className="text-ink-200">Propose &amp; sign transaction</b>. Your wallet will ask you to sign. {tokenWord ? <>This DAO uses <b className="text-ink-200">{tokenWord}</b> tokens for proposal/voting power.</> : "Proposal eligibility is based on your on-chain membership/voting power."}
      </p>
      {spec ? (
        <>
          <div className="text-sm text-ink-200">
            Entry point <span className="mono break-all text-emerald-300">{sig}</span>
          </div>
          {/* DAO-specific rules are the difference between a proposal that
              lands and one that reverts — keep them impossible to miss. */}
          <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="label text-amber-300">{CONTRACTS[dao].name} proposal rules</span>
              {tokenWord ? <span className="chip chip-warn">{tokenWord} required</span> : null}
            </div>
            <p className="mt-1.5 text-xs leading-5 text-amber-100">
              {spec.note ?? "Requires membership (or voting power)."} Argument order is inferred from the decompiled
              bytecode and NOT verified; defaults are best-effort. The built-in simulation shows the real revert
              reason before your wallet signs.
            </p>
          </div>
          {/* LP / voting power, next to the form: the balance this DAO counts
              for proposals and votes (the vote burns LP on most DAOs). */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink-800 bg-ink-950/50 px-3 py-2 text-xs">
            <span className="text-ink-400">
              {powerSpec ? (
                <>
                  Your {powerSpec.fn === "lpBalances" ? "LP balance" : "voting power"} ·{" "}
                  <span className="mono text-ink-500">{powerSpec.fn}</span>
                </>
              ) : (
                "LP / voting power"
              )}
            </span>
            <span className="mono text-ink-100">
              {!address ? "Connect a wallet" : powerSpec ? fmt(powerValue, (dao==='forest'||dao==='ant')?0:18, 4) : "not exposed in the recovered ABI"}
            </span>
          </div>
          {!address ? (
            <p className="mt-2 text-xs text-ink-500">Connect a wallet to create proposals.</p>
          ) : (
            <p className={`mt-2 text-xs ${memberLoading ? "text-ink-400" : member ? "text-emerald-300" : "text-amber-300"}`}>
              {memberLoading ? "Checking your membership…" : memberReason}
            </p>
          )}
          {/* Description-only create: every DAO with a known proposal entry
              point gets a text box — including the ones whose recovered
              layout needs more words than a description. */}
          <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/50 p-3">
            <label className="block">
              <span className="label">Proposal description</span>
              <textarea
                className="input mt-1.5 min-h-24"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setDescError("");
                }}
                placeholder="Describe what this proposal should do…"
                aria-label="Proposal description"
              />
            </label>
            {spec.fn.startsWith("Unresolved_") ? (
              <p className="mt-2 text-xs leading-5 text-amber-300">
                Unresolved selector <span className="mono">0x{spec.fn.slice(11)}</span>: the layout was recovered
                from bytecode, not verified source, so this box sends only the description. If the simulation
                rejects it, call the exact selector in the{" "}
                <Link href={`/console?contract=${dao}`} className="underline text-emerald-300">
                  contract console
                </Link>
                .
              </p>
            ) : null}
            {inputCount > 1 ? (
              <p className="mt-2 text-xs leading-5 text-ink-500">
                <span className="mono break-all">{sig}</span> takes {inputCount} arguments, so a description-only
                call cannot be encoded here.
                {argSpecs.length > 0
                  ? " Fill the full argument form below to submit this proposal."
                  : " Use the raw contract console with the exact selector."}
              </p>
            ) : null}
            {descError ? <p className="mt-2 text-xs text-red-300">{descError}</p> : null}
            <button
              className="btn btn-violet mt-3 w-full"
              disabled={!address || !member || memberLoading || descAction.isPending || !description.trim() || inputCount !== 1}
              aria-busy={descAction.isPending}
              onClick={submitDescription}
            >
              {descAction.isPending ? "Proposing (sign in wallet)…" : inputCount !== 1 ? "Full argument form required" : "Propose & sign transaction"}
            </button>
            <ActionBanner {...descAction} onReset={descAction.reset} successText="Proposal submitted" />
          </div>
          {address && member && argSpecs.length > 0 ? (
            <div className="mt-3 space-y-2 rounded-xl border border-dashed border-ink-700 bg-ink-900/40 p-3">
              <div className="label">
                Advanced · recovered argument layout ({argSpecs.length} words)
              </div>
              {argSpecs.map((s) => (
                <label key={s.key} className="block">
                  <span className="label">
                    {s.label}
                    {s.hint ? ` · ${s.hint}` : ""}
                  </span>
                  {s.kind === "address" ? (
                    <input
                      className="input mono mt-1.5"
                      value={vals[s.key] ?? s.def}
                      onChange={(e) => setVal(s.key, e.target.value)}
                      placeholder="0x…"
                      spellCheck={false}
                      autoCapitalize="none"
                      autoCorrect="off"
                    />
                  ) : s.kind === "string" ? (
                    <textarea
                      className="input mt-1.5 min-h-20"
                      value={vals[s.key] ?? s.def}
                      onChange={(e) => setVal(s.key, e.target.value)}
                    />
                  ) : s.kind === "bool" ? (
                    <select className="input mt-1.5" value={vals[s.key] ?? s.def} onChange={(e) => setVal(s.key, e.target.value)}>
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </select>
                  ) : (
                    <input
                      className="input mono mt-1.5"
                      value={vals[s.key] ?? s.def}
                      onChange={(e) => setVal(s.key, e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder={s.def}
                      inputMode="numeric"
                    />
                  )}
                </label>
              ))}
              {payable ? (
                <label className="block">
                  <span className="label">msg.value (wei)</span>
                  <input className="input mono mt-1.5" value={valueStr} onChange={(e) => setValueStr(e.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" />
                </label>
              ) : null}
              {formError ? <p className="text-xs text-red-300">{formError}</p> : null}
              <button
                className="btn btn-violet mt-3 w-full"
                disabled={!address || !member || advAction.isPending}
                aria-busy={advAction.isPending}
                onClick={submit}
              >
                {advAction.isPending ? "Proposing (sign in wallet)…" : "Propose (advanced layout) & sign"}
              </button>
              <ActionBanner {...advAction} onReset={advAction.reset} successText="Proposal submitted" />
            </div>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/console?contract=${dao}`} className="btn btn-violet btn-sm">
              Open {dao} console
            </Link>
          </div>
        </>
      ) : (
        <p className="text-sm leading-6 text-ink-400">
          {PROPOSE_FALLBACK[dao] ??
            "The create-proposal selector for this DAO has not been identified in the recovered bytecode. Use the raw console to call candidate functions by their exact selector."}
        </p>
      )}
    </Card>
  );
}

/**
 * Wallet-scoped membership state for corral/iskon. Wallet reads use the
 * placeholder address only while disconnected; nothing read for the
 * placeholder is ever labelled as the visitor's.
 */
function MemberStateReads({ dao }: { dao: ContractKey }) {
  const { address } = useAccount();
  const who = address ?? DUMMY;
  const joinAction = useAction();
  const isCorral = dao === "corral";
  const isIskon = dao === "iskon";

  const { data: corralMonth } = useReadMany("corral", [{ fn: "currentMonth" }], { enabled: isCorral });
  const month = typeof corralMonth?.currentMonth === "bigint" ? corralMonth.currentMonth : undefined;
  const corralCalls = useMemo(
    () =>
      isCorral
        ? [
            { fn: "activeMemberCount" },
            // hasStaked/stakedOn take (uint256, address); the deployed contract
            // ignores the first argument (checked in the decompiled bytecode).
            { fn: "hasStaked", args: [0n, who] },
            { fn: "stakedOn", args: [0n, who] },
            { fn: "monthlyClaimed", args: [who, month ?? 0n] },
          ]
        : [],
    [isCorral, who, month],
  );
  const { data: corral } = useReadMany("corral", corralCalls, { enabled: isCorral });

  const { data: iskonMonth } = useReadMany("iskon", [{ fn: "getCurrentMonth" }], { enabled: isIskon });
  const iskonMonthValue = typeof iskonMonth?.getCurrentMonth === "bigint" ? iskonMonth.getCurrentMonth : undefined;
  const iskonCalls = useMemo(
    () =>
      isIskon
        ? [
            // approvedMembers is in the recovered ABI but absent from the
            // redeployed Iskon (tests/chain.test.ts KNOWN_ABSENT), so it can
            // only ever read "—". Joining is open via joinDAO(); there is no
            // approval state left to display.
            { fn: "monthlyClaimed", args: [who, iskonMonthValue ?? 0n] },
          ]
        : [],
    [isIskon, who, iskonMonthValue],
  );
  const { data: iskon } = useReadMany("iskon", iskonCalls, { enabled: isIskon });

  if (!isCorral && !isIskon) return null;

  if (!address) {
    return (
      <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
        <div className="text-sm font-semibold">Your member state</div>
        <p className="mt-1 text-xs text-ink-400">Connect a wallet to read your membership, stake and monthly claim state.</p>
        {isCorral && <Row k="Active members" v={valueDisplay(corral?.activeMemberCount, "activeMemberCount")} />}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
      <div className="text-sm font-semibold">Your member state</div>
      {isCorral ? (
        <>
          <Row k="Your staked" v={valueDisplay(corral?.hasStaked, "hasStaked")} />
          <Row k="Your stake record" v={valueDisplay(corral?.stakedOn, "stakedOn")} />
          <Row k="Your claim this month" v={valueDisplay(corral?.monthlyClaimed, "monthlyClaimed")} />
          <Row k="Active members" v={valueDisplay(corral?.activeMemberCount, "activeMemberCount")} />
          <Row k="Current month" v={valueDisplay(month, "currentMonth")} />
        </>
      ) : (
        <>
          <Row k="Your claim this month" v={valueDisplay(iskon?.monthlyClaimed, "monthlyClaimed")} />
          <Row k="Current month" v={valueDisplay(iskonMonthValue, "getCurrentMonth")} />
          <p className="mt-2 text-xs leading-4 text-ink-500">
            getCurrentMonth returns a 30-day timestamp bucket, not a month index.
          </p>
        </>
      )}
    </div>
  );
}

/**
 * Manage your LP rail, pinned into the DAO console so a wallet can join/claim
 * and immediately see the new state without changing pages. Membership is read
 * from DAC's isMember(address) (bool) and refetched on mount, on a 15s poll and
 * after every receipt via useAction's query invalidation — so the purple button
 * flips to "✓ Member" once joined and never offers Join again for a member.
 */
function DacLpRail({ showBeeContext = false }: { showBeeContext?: boolean }) {
  const { address } = useAccount();
  const who = address ?? DUMMY;
  const joinAction = useAction();
  const claimAction = useAction();
  const { data, isError } = useReadMany(
    "dac",
    [
      { fn: "lpBalances", args: [who] },
      { fn: "isMember", args: [who] },
      { fn: "lastClaimEpoch", args: [who] },
      { fn: "currentEpoch" },
    ],
    { enabled: !!address, refetchInterval: 15_000, staleTime: 0, allowFailure: true },
  );
  // Bee's own expiring monthly LP ledger — kept separate from DAC's lpBalances.
  const { data: beeData } = useReadMany(
    "bee",
    [
      { fn: "getVotingPower", args: [who] },
      { fn: "monthlyLpBalances", args: [who] },
      { fn: "MONTHLY_LP_ISSUANCE" },
      { fn: "PROPOSAL_THRESHOLD" },
      { fn: "currentEpoch" },
    ],
    { enabled: showBeeContext && !!address, refetchInterval: 15_000, staleTime: 0, allowFailure: true },
  );
  const lp = typeof data?.lpBalances === "bigint" ? data.lpBalances : undefined;
  const isMember = memberState(data?.isMember);
  const lastClaim = typeof data?.lastClaimEpoch === "bigint" ? data.lastClaimEpoch : undefined;
  const epoch = typeof data?.currentEpoch === "bigint" ? data.currentEpoch : undefined;
  // The receipt flips the label immediately; the invalidated read keeps it there.
  const member = isMember === true || (joinAction.isSuccess && isMember !== false);
  const claimedCurrent = member && epoch !== undefined && lastClaim !== undefined && lastClaim >= epoch;
  const canClaim = member && epoch !== undefined && lastClaim !== undefined && lastClaim < epoch;
  const stateKnown =
    !!address && lp !== undefined && isMember !== undefined && epoch !== undefined && lastClaim !== undefined;
  const spendable = stateKnown ? (claimedCurrent ? lp : 0n) : undefined;
  // Only offer Join when the read positively says "not a member". While
  // checking (undefined), the button stays disabled as "Checking…".
  const joinDisabled = !address || isMember !== false || joinAction.isPending;
  const joinLabel = !address
    ? "Connect wallet to join"
    : joinAction.isPending
      ? "Joining…"
      : isMember === undefined
        ? "Checking…"
        : member
          ? "✓ Member"
          : "Join DAC DAO";

  const beePower = typeof beeData?.getVotingPower === "bigint" ? beeData.getVotingPower : undefined;
  const beeLedger = Array.isArray(beeData?.monthlyLpBalances) ? beeData.monthlyLpBalances : undefined;
  const beeLedgerBalance = Array.isArray(beeLedger) && typeof beeLedger[0] === "bigint" ? beeLedger[0] : undefined;
  const beeLedgerEpoch = Array.isArray(beeLedger) && typeof beeLedger[1] === "bigint" ? beeLedger[1] : undefined;
  const beeCap = typeof beeData?.MONTHLY_LP_ISSUANCE === "bigint" ? beeData.MONTHLY_LP_ISSUANCE : undefined;
  const beeThreshold = typeof beeData?.PROPOSAL_THRESHOLD === "bigint" ? beeData.PROPOSAL_THRESHOLD : undefined;
  const beeEpoch = typeof beeData?.currentEpoch === "bigint" ? beeData.currentEpoch : undefined;

  return (
    <div className="mt-4 rounded-xl border border-fuchsia-500/20 bg-fuchsia-500/5 p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <TokenPair size={36} linked />
        <span className="text-xs text-ink-400">DAC LP — the monthly voting rail</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-semibold">Manage your LP rail</div>
        <button
          className="btn btn-violet btn-sm"
          disabled={joinDisabled}
          aria-busy={joinAction.isPending}
          onClick={() => void joinAction.write({ contract: "dac", fn: "joinDAO", value: 0n })}
        >
          {joinLabel}
        </button>
      </div>
      <p className="mt-1 text-xs leading-5 text-ink-400">
        <span className="mono">joinDAO()</span> grants 100 LP for the current epoch; one claim per 30-day epoch resets
        your LP to 100. Membership is required to claim and vote.
      </p>
      <div className="mt-3">
        <Row k="Your LP balance" v={address ? fmt(lp, 18, 4) : "Connect a wallet"} />
        <Row
          k="Membership"
          v={
            !address
              ? "Connect a wallet"
              : isMember === undefined
                ? "Checking…"
                : member
                  ? <span className="text-emerald-300">Member</span>
                  : <span className="text-amber-300">Not a member</span>
          }
        />
        <Row
          k="Epoch / last claim"
          v={
            !address
              ? "Connect a wallet"
              : epoch !== undefined
                ? `${epoch.toString()} / ${lastClaim !== undefined ? lastClaim.toString() : "—"}`
                : "—"
          }
        />
        <Row
          k="Spendable voting weight"
          v={!address ? "Connect a wallet" : spendable !== undefined ? `${fmt(spendable, 18, 4)} LP` : "Checking…"}
        />
      </div>
      {isError && <p className="mt-2 text-xs text-red-300">Could not read DAC membership / LP state from Arbitrum.</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          className="btn btn-ghost btn-sm"
          disabled={!canClaim || claimAction.isPending}
          aria-busy={claimAction.isPending}
          onClick={() => {
            if (!confirmRecoveredWrite("dac", "Unresolved_cd19ffc4", [])) return;
            void claimAction.write({ contract: "dac", fn: "Unresolved_cd19ffc4", value: 0n });
          }}
        >
          {claimAction.isPending
            ? "Claiming…"
            : claimedCurrent
              ? `✓ Claimed epoch ${epoch?.toString() ?? ""}`
              : canClaim
                ? `Claim ${fmt(100n * 10n ** 18n, 18, 0)} LP (epoch ${epoch?.toString() ?? ""})`
                : "Claim LP"}
        </button>
        <Link href="/lp" className="btn btn-ghost btn-sm">LP dashboard</Link>
      </div>
      {address && isMember === false && (
        <p className="mt-2 text-xs text-amber-300">Join DAC DAO above — the claim selector reverts for non-members.</p>
      )}
      <ActionBanner {...joinAction} onReset={joinAction.reset} successText="DAC membership recorded — 100 LP active for this epoch" />
      <ActionBanner {...claimAction} onReset={claimAction.reset} successText="100 LP claimed for this epoch" />
      <p className="mt-2 text-xs leading-5 text-ink-500">
        Membership and LP come from <span className="mono">joinDAO()</span> and the monthly epoch claim, not from
        depositing OBS into the vault. Voting deducts from <span className="mono">lpBalances</span> and requires a
        claim in the current epoch.
      </p>
      {showBeeContext && (
        <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
          <div className="text-xs font-semibold text-amber-200">Bee DAO LP vs DAC LP</div>
          <p className="mt-1 text-xs leading-5 text-ink-400">
            Bee&apos;s <span className="mono">getVotingPower(address)</span> reads Bee&apos;s own expiring monthly
            ledger, NOT DAC <span className="mono">lpBalances</span>. Bee allows up to{" "}
            <span className="mono">{fmt(beeCap, 18, 0)} LP</span> per member per 30-day epoch, issued by the
            admin/robot via <span className="mono">issueMonthlyLpTokens(address,uint256)</span>; unused LP expires at
            the epoch boundary. <span className="mono">joinDAO()</span> only records Bee membership.
          </p>
          <Row k="Bee voting power" v={address ? fmt(beePower, 18, 4) : "Connect a wallet"} />
          <Row
            k="Bee LP ledger (balance / epoch)"
            v={
              !address
                ? "Connect a wallet"
                : beeLedgerBalance !== undefined
                  ? `${fmt(beeLedgerBalance, 18, 4)} / ${beeLedgerEpoch?.toString() ?? "—"}${beeEpoch !== undefined && beeLedgerEpoch !== undefined && beeLedgerEpoch < beeEpoch ? " (expired)" : ""}`
                  : "—"
            }
          />
          <Row k="Bee proposal threshold" v={fmt(beeThreshold, 18, 4)} />
        </div>
      )}
    </div>
  );
}

/**
 * Membership gate, pinned to the top of the console: joining unlocks the
 * proposal form, deposits and the votes below it, so it must not hide behind
 * a tab. The membership read uses isMember(address) where the ABI declares
 * it, otherwise the member(address) / members(address) mapping.
 *
 * Special cases (verified on-chain):
 * - bee: joinDAO() records membership in member(address) (open join, grants
 *   no LP weight). Proposals separately require >= 50 unexpired LP voting
 *   power (PROPOSAL_THRESHOLD), shown as informational status.
 * - ant: NO joinDAO() in recovered ABI. Joining is done by contributing DAI
 *   each epoch via contributeDAI(uint256) (payable). We expose that as the
 *   join button.
 * - corral/grow/iskon/dac/forest: normal joinDAO() button.
 */
function JoinCard({ dao }: { dao: ContractKey }) {
  const joinAction = useAction();
  const antJoinAction = useAction();
  const [antAmount, setAntAmount] = useState("");
  const joinFn = (["joinDAO", "joinDao", "registerMember", "join"] as const).find((fn) => hasFn(dao, fn));
  const joinAvailable = !!joinFn;
  const { address } = useAccount();
  const abiFns = getContractAbi(dao).abi.filter((i) => i.type === "function").map((i) => i.name);
  const memberFn = abiFns.includes("isMember")
    ? "isMember"
    : abiFns.includes("member")
      ? "member"
      : abiFns.includes("members")
        ? "members"
        : undefined;
  const altMemberFn = memberFn === "isMember" && abiFns.includes("members") ? "members" : undefined;
  const { data: isMemberData, isLoading: isMemberLoading } = useReadContract({
    address: CONTRACTS[dao].address,
    abi: getContractAbi(dao).abi,
    functionName: memberFn ?? "isMember",
    // Both entry points are keyed by address (forest's members(uint256) is
    // shadowed by isMember(address)), so the wallet is always the argument.
    args: [address ?? DUMMY],
    query: { enabled: !!address && !!memberFn, staleTime: 0, refetchInterval: 15_000 },
  });
  // Fallback: some contracts expose membership under both names; check the
  // alternate too so a joined wallet is detected automatically.
  const { data: altMemberData, isLoading: altMemberLoading } = useReadContract({
    address: CONTRACTS[dao].address,
    abi: getContractAbi(dao).abi,
    functionName: (altMemberFn ?? memberFn ?? "isMember") as "isMember",
    args: [address ?? DUMMY],
    query: { enabled: !!address && !!altMemberFn, staleTime: 0, refetchInterval: 15_000 },
  });

  // Bee eligibility (informational): proposals require unexpired LP voting
  // power >= PROPOSAL_THRESHOLD. joinDAO() membership is tracked separately;
  // poll so LP issued by the admin/robot is picked up without a manual reload.
  const beeReads = useReadMany(
    "bee",
    [
      { fn: "getVotingPower", args: [address ?? DUMMY] },
      { fn: "PROPOSAL_THRESHOLD" },
      { fn: "MONTHLY_LP_ISSUANCE" },
      { fn: "currentEpoch" },
    ],
    { enabled: dao === "bee" && !!address, refetchInterval: 15_000, staleTime: 0, allowFailure: true },
  );
  const beePower = typeof beeReads.data?.getVotingPower === "bigint" ? beeReads.data.getVotingPower : undefined;
  const beeThreshold = typeof beeReads.data?.PROPOSAL_THRESHOLD === "bigint" ? beeReads.data.PROPOSAL_THRESHOLD : undefined;
  const beeCap = typeof beeReads.data?.MONTHLY_LP_ISSUANCE === "bigint" ? beeReads.data.MONTHLY_LP_ISSUANCE : undefined;
  const beeEpoch = typeof beeReads.data?.currentEpoch === "bigint" ? beeReads.data.currentEpoch : undefined;
  const beeEligible = typeof beePower === "bigint" && typeof beeThreshold === "bigint" && beePower >= beeThreshold;

  // Ant: contributeDAI is the real join/contribution action.
  const antAmountWei = (() => {
    try { return antAmount.trim() ? parseUnits(antAmount, 18) : 0n; } catch { return 0n; }
  })();

  // Ant's contributeDAI pulls DAI via transferFrom, so allowance must be set.
  const antApproveAction = useAction();
  const { data: antAllowance } = useReadContract({
    address: ARB_DAI,
    abi: erc20Abi,
    functionName: "allowance",
    args: [address ?? DUMMY, CONTRACTS.ant.address],
    query: { enabled: dao === "ant" && !!address, refetchInterval: 15_000, staleTime: 0 },
  });
  const antApproved = typeof antAllowance === "bigint" && antAmountWei > 0n && antAllowance >= antAmountWei;

  // The label flips to "You are a member" the moment the receipt lands;
  // useAction invalidates every read on success, so the refetched membership
  // keeps it there even after the banner is dismissed.
  const memberTruthy = (v: unknown): boolean => {
    if (v === true) return true;
    if (typeof v === "bigint") return v > 0n;
    if (typeof v === "number") return v > 0;
    if (Array.isArray(v)) return memberTruthy(v[0]);
    if (v && typeof v === "object") {
      // Named tuple/struct: common shapes {isMember: true} / {0: true}
      const o = v as Record<string, unknown>;
      if ("isMember" in o) return memberTruthy(o.isMember);
      if ("0" in o) return memberTruthy(o["0"]);
    }
    return false;
  };
  const isMember = memberTruthy(isMemberData) || memberTruthy(altMemberData) || joinAction.isSuccess;
  const busy = joinAction.isPending || antJoinAction.isPending || isMemberLoading || altMemberLoading;

  const status = !address ? (
    <span className="chip">wallet not connected</span>
  ) : isMemberLoading ? (
    <span className="chip">checking membership…</span>
  ) : isMember ? (
    <span className="chip chip-ok">You are a member</span>
  ) : joinAvailable ? (
    <span className="chip chip-warn">not a member yet</span>
  ) : dao === "ant" ? (
    <span className="chip chip-warn">join by contributing DAI</span>
  ) : (
    <span className="chip chip-warn">no join entry point</span>
  );

  return (
    <Card className="border-emerald-500/40 shadow-[0_0_44px_-26px_rgb(0_255_136/0.9)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-ink-100">Join this DAO</h2>
            {status}
          </div>

          {dao === "bee" ? (
            <div className="mt-2 space-y-2">
              <p className="max-w-2xl text-sm leading-6 text-ink-300">
                <b className="text-ink-100">How to join Bee DAO:</b> press Join DAO to call <span className="mono">joinDAO()</span> on-chain. Joining is open and records your wallet in the <span className="mono">member(address)</span> mapping; it grants no Bee LP voting weight.
              </p>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs leading-5 text-ink-300">
                <div><span className="text-ink-400">Your Bee voting power:</span> <span className="mono text-ink-100">{address ? (typeof beePower === "bigint" ? fmt(beePower, 18, 4) : "—") : "connect a wallet"}</span></div>
                <div className="mt-1"><span className="text-ink-400">Proposal threshold:</span> <span className="mono text-ink-100">{typeof beeThreshold === "bigint" ? fmt(beeThreshold, 18, 4) : "50 LP (default)"}</span></div>
                <div className="mt-1"><span className="text-ink-400">Monthly LP ceiling / epoch:</span> <span className="mono text-ink-100">{typeof beeCap === "bigint" ? fmt(beeCap, 18, 0) : "100"} LP · 30 days (epoch {beeEpoch?.toString() ?? "—"})</span></div>
                <div className="mt-2 text-ink-400">
                  {address && beeEligible
                    ? "Your unexpired Bee LP voting power meets the proposal threshold."
                    : "Bee's 100 LP/month is a per-member issuance ceiling enforced by the admin/robot-only issueMonthlyLpTokens(address,uint256); LP expires at each 30-day epoch boundary. Until LP is issued to your wallet, getVotingPower(address) is 0 and proposals/votes need ≥50 unexpired Bee LP. The open 100 LP/month rail is DAC DAO (join + monthly claim) below."}
                </div>
              </div>
            </div>
          ) : dao === "ant" ? (
            <div className="mt-2 space-y-2">
              <p className="max-w-2xl text-sm leading-6 text-ink-300">
                <b className="text-ink-100">How to join Ant DAO:</b> press <span className="mono">Join DAO</span> (permissionless <span className="mono">joinDAO()</span>). Optional: contribute DAI via <span className="mono">contributeDAI(uint256)</span>.
              </p>
              <label className="block max-w-sm">
                <span className="label">Optional DAI contribution (18 decimals)</span>
                <input className="input mt-1.5" value={antAmount} onChange={(e) => setAntAmount(normalizeAmountInput(e.target.value))} placeholder="0.0" inputMode="decimal" />
              </label>
              {address && antAmountWei > 0n && !antApproved && (
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={antApproveAction.isPending}
                  onClick={() =>
                    void antApproveAction.write({
                      contract: "obs",
                      fn: "approve",
                      to: ARB_DAI,
                      data: encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [CONTRACTS.ant.address, antAmountWei] }),
                    })
                  }
                >
                  {antApproveAction.isPending ? "Approving…" : "1 · Approve DAI"}
                </button>
              )}
              <ActionBanner {...antApproveAction} onReset={antApproveAction.reset} successText="DAI allowance updated" />
            </div>
          ) : (
            <div className="mt-1.5 max-w-2xl space-y-2">
              <p className="text-sm leading-6 text-ink-300">
                {joinAvailable
                  ? `Normal join: press the button to call ${joinFn}() on-chain and register your wallet as a member. Joining unlocks the proposal form, treasury deposits and monthly votes below.`
                  : JOIN_NOTES[dao] ?? "No membership entry point in the recovered ABI."}
          </p>
              {address ? <p className="text-xs text-ink-500">Connected wallet: <span className="mono text-ink-300">{address.slice(0,6)}…{address.slice(-4)}</span>{isMember ? " — membership detected on-chain." : memberFn ? " — checking on-chain membership automatically." : ""}</p> : <p className="text-xs text-amber-200/90">Connect your wallet to auto-detect membership on-chain.</p>}
              {joinAvailable && JOIN_NOTES[dao] ? <p className="text-xs leading-5 text-ink-400">{JOIN_NOTES[dao]}</p> : null}
            </div>
          )}
        </div>

        {dao === "ant" ? (
          <button
            className="btn btn-primary min-h-12 min-w-56 px-7"
            disabled={!address || antJoinAction.isPending || antAmountWei <= 0n || !antApproved}
            aria-busy={antJoinAction.isPending}
            onClick={() => void antJoinAction.write({ contract: "ant", fn: "contributeDAI", args: [antAmountWei], value: 0n })}
          >
            {antJoinAction.isPending ? "Contributing…" : !address ? "Connect wallet to join" : antApproved ? "2 · Join / Contribute DAI" : "Approve DAI first"}
          </button>
        ) : (
          <button
            className="btn btn-primary min-h-12 min-w-56 px-7"
            disabled={!joinAvailable || isMember || busy}
            aria-busy={busy}
            onClick={() => joinFn && void joinAction.write({ contract: dao, fn: joinFn })}
          >
            {joinAction.isPending
              ? "Joining…"
              : isMemberLoading
                ? "Checking membership…"
                : isMember
                  ? "You are a member"
                  : !address
                    ? "Connect wallet to join"
                    : joinAvailable
                      ? "Join DAO"
                      : "Join unavailable"}
          </button>
        )}
      </div>
      <ActionBanner {...joinAction} onReset={joinAction.reset} successText="You are a member" />
      {dao === "ant" ? <ActionBanner {...antJoinAction} onReset={antJoinAction.reset} successText="Contribution submitted (join action)" /> : null}
    </Card>
  );
}

function ActionPanel({ dao }: { dao: ContractKey }) {
  const [amount, setAmount] = useState("");
  const [proposalId, setProposalId] = useState("0");
  const [support, setSupport] = useState(true);
  const { address } = useAccount();
  // One action state per write so a banner always belongs to the button that
  // produced it (approve / deposit / finalize / vote must not share a banner).
  const depositAction = useAction();
  const approveAction = useAction();
  const finalizeAction = useAction();
  const claimAction = useAction();
  const [claimAmount, setClaimAmount] = useState("100");
  const claimFn = (["claimMonthlyLP", "claimMonthlyLpTokens"] as const).find((n) => hasFn(dao, n));
  const powerRead = useRead<bigint>(
    dao, "getVotingPower",
    [address ?? DUMMY],
    { enabled: !!address && dao === "bee" },
  );
  const power = powerRead.data;
  const voteSpec = (() => {
    const s = VOTE_SPEC[dao];
    if (s && hasFn(dao, s.fn)) return s;
    const fn = (["vote", "castVote"] as const).find((n) => hasFn(dao, n));
    return fn ? { fn, boolDirection: true } : undefined;
  })();
  const voteAvailable = !!voteSpec;

  const depositFn =
    dao === "bee" ? "depositToVault" :
      dao === "grow" ? "depositOBS" :
        dao === "dac" ? "depositOBS" :
          dao === "ant" ? "contributeDAI" :
            (["depositOBS", "depositObs", "depositObsToVault", "vaultDeposit"] as const).find((n) => hasFn(dao, n));

  const finalizer =
    dao === "corral" ? "finalizeProposal" :
      dao === "bee" ? "completeProject" :
        dao === "forest" ? "executeProposal" :
          dao === "ant" ? "cancelProposal" :
            dao === "dac" ? "finalizeProposal" : undefined;

  // The input is a human token amount ("1.5"), not wei: parseUnits handles
  // decimals, and invalid input yields 0n (the button stays disabled).
  const amountWei = (() => {
    try { return amount.trim() ? parseUnits(amount, 18) : 0n; } catch { return 0n; }
  })();

  // depositToVault / depositOBS pull OBS; contributeDAI pulls canonical DAI.
  const depositToken = depositFn === "contributeDAI"
    ? { address: ARB_DAI, symbol: "DAI" }
    : { address: CONTRACTS.obs.address, symbol: "OBS" };
  const { data: allowance } = useReadContract({
    address: depositToken.address,
    abi: erc20Abi,
    functionName: "allowance",
    args: [address ?? DUMMY, CONTRACTS[dao].address],
    query: { enabled: !!depositFn && !!address, refetchInterval: 15_000, staleTime: 0 },
  });
  const approved = amountWei > 0n && typeof allowance === "bigint" && allowance >= amountWei;

  // MemberStateReads only renders for corral/iskon: skip the card when
  // neither it nor a deposit entry point would produce any content.
  const showTreasury = !!depositFn || dao === "corral" || dao === "iskon";

  return (
    <div className="space-y-5">
      <div className={`grid gap-5 ${showTreasury ? "lg:grid-cols-2" : ""}`}>
        {showTreasury && (
          <Card>
            <SectionTitle>Treasury & member state</SectionTitle>
            <div className="space-y-3">
              {depositFn && (
                <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
                  <div className="text-sm font-semibold">Deposit into vault</div>
                  <div className="mt-1 text-xs text-ink-400">
                    <span className="mono">{depositFn}(uint256)</span> · transfers {depositToken.symbol} via transferFrom, so approve first.
                    {dao === "dac" && (
                      <span className="mt-1 block text-amber-200/80">
                        Deposits fund the DAC vault only — they do not grant membership, LP, or voting weight. Use
                        Join DAO and the monthly LP claim in the LP rail.
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      className="input"
                      value={amount}
                      onChange={(e) => setAmount(normalizeAmountInput(e.target.value))}
                      placeholder="amount (e.g. 1.5)"
                      inputMode="decimal"
                      aria-label="Deposit amount"
                    />
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={!approved || !address || depositAction.isPending}
                      onClick={() => void depositAction.write({ contract: dao, fn: depositFn, args: [amountWei], value: 0n })}
                    >
                      {depositAction.isPending ? "Depositing…" : "Deposit"}
                    </button>
                  </div>
                  {address && amountWei > 0n && (
                    <button
                      className="btn btn-ghost btn-sm mt-2"
                      disabled={approved || approveAction.isPending}
                      onClick={() =>
                        void approveAction.write({
                          contract: "obs",
                          fn: "approve",
                          to: depositToken.address,
                          data: encodeFunctionData({
                            abi: erc20Abi,
                            functionName: "approve",
                            args: [CONTRACTS[dao].address, amountWei],
                          }),
                        })
                      }
                    >
                      {approveAction.isPending ? "Approving…" : approved ? `✓ ${depositToken.symbol} approved` : `Approve ${depositToken.symbol}`}
                    </button>
                  )}
                  <ActionBanner {...approveAction} onReset={approveAction.reset} successText={`${depositToken.symbol} allowance updated`} />
                  <ActionBanner {...depositAction} onReset={depositAction.reset} successText="Deposit submitted" />
                </div>
              )}
              <MemberStateReads dao={dao} />
            </div>
          </Card>
        )}

        <Card>
          <SectionTitle>Vote / finalize</SectionTitle>
          {claimFn && (() => {
            const isBee = dao === "bee";
            const powerWei = typeof power === "bigint" ? power : 0n;
            const monthlyCap = 100n * 10n**18n;
            const remainingWei = isBee ? (powerWei >= monthlyCap ? 0n : (monthlyCap - powerWei)) : null;
            const alreadyClaimed = isBee && remainingWei === 0n && typeof power === "bigint";
            const claimArgs = claimFn === "claimMonthlyLpTokens"
              ? [ (remainingWei !== null ? remainingWei : BigInt(claimAmount || "0") * 10n**18n) ]
              : [];
            return (
            <div className="mb-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">Claim monthly LP</div>
                  <div className="mono mt-1 text-xs text-ink-400">{claimFn}({claimFn === "claimMonthlyLpTokens" ? "uint256 amount" : ""})</div>
                  <p className="mt-1 text-xs text-ink-500">Claim your monthly LP allocation for this DAO (no admin action). 100 LP/month, expires at epoch end.</p>
                  {isBee && typeof power === "bigint" && <p className="mt-1 text-xs text-ink-400">Your Bee LP this epoch: <span className="mono">{fmt(powerWei, 18, 2)}</span> / 100. Remaining: <span className="mono">{fmt(remainingWei ?? 0n, 18, 2)}</span></p>}
                  {alreadyClaimed && <p className="mt-1 text-xs text-amber-300">Already claimed max for this epoch. Next claim available next epoch.</p>}
                </div>
                <div className="flex items-center gap-2">
                  {claimFn === "claimMonthlyLpTokens" && !isBee && (
                    <label className="text-xs text-ink-400">
                      <span className="mb-1 block">LP amount (whole tokens)</span>
                      <input className="input w-28" value={claimAmount} onChange={(e) => setClaimAmount(e.target.value.replace(/\D/g, ""))} placeholder="100" inputMode="numeric" aria-label="Claim amount (LP)" />
                    </label>
                  )}
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={!address || claimAction.isPending || alreadyClaimed}
                    aria-busy={claimAction.isPending}
                    onClick={() => void claimAction.write({ contract: dao, fn: claimFn, args: claimArgs })}
                  >
                    {claimAction.isPending ? "Claiming…" : (isBee ? "Claim Remaining LP" : "Claim Monthly LP")}
                  </button>
                </div>
              </div>
              <ActionBanner {...claimAction} onReset={claimAction.reset} successText="Monthly LP claimed" />
            </div>
            );
          })()}
          {voteAvailable ? (
            <VoteBox dao={dao} proposalId={proposalId} setProposalId={setProposalId} support={support} setSupport={setSupport} />
          ) : (
            <div className="rounded-xl border border-dashed border-ink-700 bg-ink-900/40 p-4 text-sm text-ink-400">
              The vote entry point for this DAO is unresolved under a different selector. Open
              the contract console to call the exact ABI entry.
            </div>
          )}
          {finalizer && (
            <div className="mt-3 rounded-xl border border-ink-800 bg-ink-900/50 p-3">
              <div className="flex items-center gap-2">
                <div className="flex-1"><div className="text-sm font-semibold">Lifecycle action</div><div className="mono mt-1 text-xs text-ink-400">{finalizer}(proposalId)</div></div>
                <button className="btn btn-ghost btn-sm" disabled={!address || finalizeAction.isPending} onClick={() => void finalizeAction.write({ contract: dao, fn: finalizer, args: [BigInt(proposalId || "0")], value: 0n })}>Run</button>
              </div>
              <ActionBanner {...finalizeAction} onReset={finalizeAction.reset} successText="Lifecycle action submitted" />
            </div>
          )}
        </Card>
      </div>
      <DaoOps dao={dao} />
    </div>
  );
}

function DaoAddressCard({ dao }: { dao: ContractKey }) {
  const meta = CONTRACTS[dao];
  const abi = getContractAbi(dao).abi;
  const functions = abi.filter((i) => i.type === "function");
  const unresolved = functions.filter((i) => i.name.startsWith("Unresolved_"));
  const events = abi.filter((i) => i.type === "event");
  return (
    <Card>
      <SectionTitle>Contract surface</SectionTitle>
      <Row k="Address" v={<AddressLink address={meta.address} length={7} />} />
      <Row k="Recovered functions" v={String(functions.length)} />
      <Row k="Unresolved selectors" v={<span className="text-amber-300">{unresolved.length}</span>} />
      <Row k="Events in ABI" v={String(events.length)} />
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={`/console?contract=${dao}`} className="btn btn-ghost btn-sm">Raw contract console</Link>
        <a href={`https://arbiscan.io/address/${meta.address}#code`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">Arbiscan ↗</a>
      </div>
    </Card>
  );
}

export function DaoConsole({ dao }: { dao: ContractKey }) {
  const meta = CONTRACTS[dao];
  // The header states only that this contract is configured here. Read
  // failures are surfaced by DaoStats, so the chip must not claim liveness.
  // One scrollable page ordered by task instead of tabs: join → proposal
  // form → past proposals → live reads → context → treasury/vote operations.
  return (
    <div>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-3"><TokenPair size={40} linked />{meta.name}<span className="chip">Configured</span></span>}
        subtitle={meta.blurb}
        right={
          <>
            {dao === "dac" && <span className="chip chip-violet">LP monthly voting rail</span>}
            <span className="chip mono">{meta.address.slice(0, 8)}…{meta.address.slice(-6)}</span>
          </>
        }
      />
      {/* Join first: membership gates the proposal form and every action below. */}
      <JoinCard dao={dao} />
      <div className="mt-5">
        <ProposeCard dao={dao} />
      </div>
      <div className="mt-5">
        <SectionTitle right={<span className="chip chip-emerald">live on-chain</span>}>Live DAO proposals</SectionTitle>
        <p className="mb-3 text-xs text-ink-400">Proposals are read directly from this DAO contract on Arbitrum One. Members can vote with LP (1 LP = 1 vote).</p>
        <Proposals dao={dao} />
      </div>
      <div className="mt-5">
        <SectionTitle>Live reads</SectionTitle>
        <DaoStats dao={dao} />
      </div>
      {/* Voting context and address card */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <DaoAddressCard dao={dao} />
        <Card>
          <SectionTitle>Voting context</SectionTitle>
          {dao === "dac" ? (
            <>
              <p className="text-sm leading-6 text-ink-300">
                DAC LP is the monthly voting asset, granted by <span className="mono">joinDAO()</span> and the
                once-per-epoch claim (100 LP each epoch, reset on claim). OBS deposits into the DAC vault fund the
                treasury only and do not grant LP or voting weight. Voting spends <span className="mono">lpBalances</span>{" "}
                and requires membership plus a current-epoch claim.
              </p>
              <div className="mt-4 flex gap-2"><Link href="/lp" className="btn btn-violet btn-sm">Open LP dashboard</Link></div>
            </>
          ) : (
            <>
              <p className="text-sm leading-6 text-ink-300">
                {dao === "bee"
                  ? "Bee reads its own expiring monthly LP ledger for voting power; DAC LP is the open 100 LP/month rail across the DAO suite. The two ledgers are separate on-chain."
                  : "Voting power, membership and proposal windows are read from this DAO's own storage. If a method is bytecode-only, its selector remains available in the contract console."}
              </p>
              <DacLpRail showBeeContext={dao === "bee"} />
            </>
          )}
        </Card>
      </div>
      <div className="mt-5">
        <ActionPanel dao={dao} />
      </div>
    </div>
  );
}
