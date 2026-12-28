"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { encodeFunctionData, parseUnits, type Hex } from "viem";
import { decodeResult, encodeCall, functionSelector, getContractAbi } from "@/lib/abi-utils";
import { CONTRACTS, type ContractKey } from "@/lib/contracts";
import { metricDataKey, useDaoMetrics, type MetricCall } from "@/lib/verified-reads";
import { erc20Abi } from "@/lib/external";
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
import { usePqcMode } from "@/lib/use-pqc-mode";
import { usePublicClient } from "wagmi";
import { buildObsWotsTree, merkleProof, obsTransferActionHash, obsWotsMaster, signWots } from "@/lib/obs-wots";

const DUMMY = "0x0000000000000000000000000000000000000001" as const;

/** All 14 deployed DAOs share the unified spec contract (AntarcticICE interface). */
const SPEC_DAOS: ContractKey[] = ["bee", "corral", "grow", "iskon", "dac", "forest", "ant", "art", "water", "ecobrick", "hemp", "leyline", "mexico", "vault"];
const asSpecRecord = <T,>(v: T): Partial<Record<ContractKey, T>> =>
  Object.fromEntries(SPEC_DAOS.map((k) => [k, v])) as Partial<Record<ContractKey, T>>;

function hasFn(key: ContractKey, fn: string) {
  return getContractAbi(key).abi.some((i) => i.type === "function" && i.name === fn);
}

/**
 * Public + wallet-scoped live reads for every spec DAO. All 14 share the
 * unified AntarcticICE ABI, so the same getters answer on every contract.
 * Wallet-scoped reads are only requested once a wallet is connected, never
 * with the placeholder address.
 */
function readConfig(key: ContractKey, address?: string): MetricCall[] {
  if (!SPEC_DAOS.includes(key)) return [];
  const calls: MetricCall[] = [
    { fn: "proposalCount" },
    { fn: "memberCount" },
    { fn: "getCurrentEpoch" },
    { fn: "fundsUnlocked" },
    { fn: "obsVaultBalance" },
    { fn: "obsBondingCurveDaiRaised" },
    { fn: "getVotingWeight", args: [address ?? DUMMY], label: "Your voting weight" },
    { fn: "LP_MONTHLY_AMOUNT" },
  ];
  return calls.filter((c) => "verified" in c || hasFn(key, c.fn));
}

/**
 * Proposal lifecycle → chip tone. The indexer only writes terminal statuses
 * from lifecycle events (executed/finalized/queued/canceled/expired); a
 * missing or unmapped status must not render as a healthy open proposal.
 */
const PROPOSAL_STATUS_TONE: Record<string, string> = {
  open: "chip-ok",
  ended: "chip-warn",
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
  getVaultBalance: "Amount in vault (OBS)",
  vaultBalance: "Amount in vault (OBS)",
  obsVaultBalance: "Amount in vault (OBS)",
  vaultOBSBalance: "Amount in vault (OBS)",
  getVaultOBSBalance: "Amount in vault (OBS)",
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
  iskonMemberCount: "Members",
  iskonCurrentEpoch: "Epoch",
  iskonBondingCurveRaised: "DAI raised",
  forestMemberCount: "Members",
  forestGetMemberCount: "Members",
  forestBondingCurveRaised: "DAI raised",
  forestFundsUnlocked: "Funds unlocked",
  LP_MONTHLY_AMOUNT: "Monthly LP",
  PROPOSAL_COST_LP: "Proposal cost",
  PROJECT_COUNT: "Projects",
  monthlyClaimed: "Claimed this epoch",
  monthlyLpBalance: "LP balance",
};

const callName = (c: MetricCall) => ("fn" in c ? c.fn : c.verified);
const callLabel = (c: MetricCall) => c.label ?? READ_LABELS[callName(c)] ?? callName(c);

function valueDisplay(value: unknown, fn: string) {
  if (value === undefined || value === null) return "unavailable";
  if (isReadCallError(value)) return "unavailable";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "bigint") {
    if (/^(isMember|members)$/.test(fn)) return value > 0n ? "Yes" : "No";
    const tokenish = /vault|lp|power|weight|dai|raised|spent|cap|threshold|issuance|supply/i.test(fn);
    return tokenish ? fmt(value, 18, 3) : value.toString();
  }
  if (typeof value === "string" && value.startsWith("0x") && value.length === 42) return shortAddr(value, 5);
  if (typeof value === "object") return JSON.stringify(value, (_, v) => (typeof v === "bigint" ? v.toString() : v));
  return String(unwrapBytes(value) ?? "unavailable");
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
  const { data, isLoading, error, refetch } = useDaoMetrics(dao, calls, {
    allowFailure: true,
    refetchInterval: 15_000,
  });
  // Source of truth: actual OBS ERC20 balance held by this DAO contract (includes direct transfers).
  const obsVault = useRead<bigint>("obs", "balanceOf", [CONTRACTS[dao].address], { refetchInterval: 15_000 });
  const anyPublicUnavailable = calls.some(
    (c) => !WALLET_SCOPED_READ.test(callName(c)) && isReadCallError(data[metricDataKey(c)]),
  );
  return (
    <div>
      {(error || anyPublicUnavailable) && <div className="mb-3 text-xs text-amber-300">Some live reads are unavailable until the contract exposes that state.</div>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {calls.slice(0, 8).map((call) => {
          const name = callName(call);
          const label = callLabel(call);
          const raw = data[metricDataKey(call)];
          const isVault = /vault/i.test(name) || /vault/i.test(label);
          return (
            <Stat
              key={label}
              label={label}
              value={
                isVault
                  ? (obsVault.isLoading ? undefined : obsVault.data !== undefined ? fmt(obsVault.data, 18, 4) : "unavailable")
                  : isLoading
                    ? undefined
                    : !address && WALLET_SCOPED_READ.test(name)
                      ? "Connect a wallet"
                      : isReadCallError(raw)
                        ? "unavailable"
                        : valueDisplay(raw, name)
              }
              sub={isVault ? `OBS.balanceOf(${CONTRACTS[dao].short}) · live` : ("verified" in call ? `${call.verified}() · verified` : name)}
              tone={isVault ? "ok" : /power|lp|member/i.test(name) || /member/i.test(label) ? "violet" : undefined}
            />
          );
        })}
      </div>
      <button onClick={() => { void refetch(); void obsVault.refetch(); }} className="mt-3 inline-flex min-h-10 items-center text-xs text-ink-500 underline decoration-dotted hover:text-ink-300">Refresh reads</button>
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
      // CONTRACTS[dao] is contract metadata (no ABI). Use the recovered ABI
      // registry and encodeCall/decodeResult so placeholder-named selectors
      // resolve exactly as on deployed bytecode.
      const { abi } = getContractAbi(dao);
      const countFn = ["proposalCount", "getProposalCount"].find((n) =>
        abi.some((f) => f?.type === "function" && f?.name === n),
      );
      if (!countFn) return { items: [] as Array<Record<string, unknown>>, total: 0 };
      const countRes = await client.call({ to: addr, data: encodeCall(dao, countFn) });
      const total = Number(countRes.data ? decodeResult<bigint>(dao, countFn, countRes.data as Hex) : 0n);
      const ids = Array.from({ length: Math.min(total, 50) }, (_, i) => total - 1 - i); // newest first (ids are 0-based)
      const getter = ["getProposal", "proposals", "getProposalDetails"].find((n) =>
        abi.some((f) => f?.type === "function" && f?.name === n),
      );
      const items: Array<Record<string, unknown>> = [];
      for (const id of ids) {
        let raw: unknown = undefined;
        if (getter) {
          try {
            const res = await client.call({ to: addr, data: encodeCall(dao, getter, [BigInt(id)]) });
            if (res.data) raw = decodeResult(dao, getter, res.data as Hex);
          } catch {
            // Proposal getter may revert for an unknown id; keep the count row.
          }
        }
        // Spec Proposal struct tuple:
        // (proposer, projectId, obsAmount, recipient, description, epoch,
        //  deadline, yesVotes, noVotes, executed, costPaid)
        const tup = Array.isArray(raw) ? raw : undefined;
        const obj: Record<string, unknown> = raw && typeof raw === "object" && !Array.isArray(raw)
          ? (raw as Record<string, unknown>)
          : {};
        const get = (k: string, idx?: number) =>
          (idx !== undefined ? (tup?.[idx] as unknown) : undefined) ?? obj?.[k] ?? undefined;
        const desc = get('description', 4) ?? get('desc') ?? (Array.isArray(raw) ? raw.find((x: unknown) => typeof x === "string" && x.length > 3 && !x.startsWith("0x")) : undefined);
        const forVotes = get('yesVotes', 7) ?? get('forVotes');
        const againstVotes = get('noVotes', 8) ?? get('againstVotes');
        const executed = get('executed', 9);
        const passed = get('passed');
        const deadline = get('deadline', 6);
        const votingEnded = typeof deadline === 'bigint' && deadline < BigInt(Math.floor(Date.now() / 1000));
        const status = executed === true ? 'executed' : passed === true ? 'passed' : (passed === false || votingEnded) ? 'ended' : 'open';
        items.push({
          proposalId: id,
          description: typeof desc === 'string' ? desc : "On-chain proposal",
          status,
          tally: {
            for: typeof forVotes === 'bigint' ? Number(forVotes / 10n ** 18n) : (typeof forVotes === 'number' ? forVotes : 0),
            against: typeof againstVotes === 'bigint' ? Number(againstVotes / 10n ** 18n) : (typeof againstVotes === 'number' ? againstVotes : 0),
            total: typeof forVotes === 'bigint' && typeof againstVotes === 'bigint' ? Number((forVotes + againstVotes) / 10n ** 18n) : 0,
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
 * Vote entry point for all 14 spec DAOs: vote(uint256 proposalId, bool support).
 * Weight is read on-chain from monthlyLpBalance[msg.sender][proposal.epoch]
 * (1 LP = 1 vote); each wallet can vote once per proposal.
 */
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
  const action = useAction();
  const who = address ?? DUMMY;
  const id = /^\d+$/.test(proposalId) ? BigInt(proposalId) : 0n;
  const spec = hasFn(dao, "vote") ? { fn: "vote", boolDirection: true } : undefined;
  const inspectCalls = useMemo(
    () => (hasFn(dao, "proposals") ? [{ fn: "proposals", args: [id] as const }] : []),
    [dao, id],
  );
  const { data: record } = useReadMany(dao, inspectCalls, { enabled: inspectCalls.length > 0, allowFailure: true });
  const { data: power } = useRead<bigint>(dao, "getVotingWeight", [who], { enabled: !!address, staleTime: 0, refetchInterval: 15_000 });
  const { data: voted } = useRead<boolean>(dao, "hasVoted", [id, who], {
    enabled: !!address && hasFn(dao, "hasVoted"),
    refetchInterval: 15_000,
  });
  if (!spec) return null;

  const raw = record?.proposals;
  const tup = Array.isArray(raw) ? raw : undefined;
  const propDescription = typeof tup?.[4] === "string" ? tup[4] : undefined;
  const propProject = typeof tup?.[1] === "bigint" ? tup[1] : undefined;
  const propAmount = typeof tup?.[2] === "bigint" ? tup[2] : undefined;
  const propRecipient = typeof tup?.[3] === "string" ? tup[3] : undefined;
  const propDeadline = typeof tup?.[6] === "bigint" ? tup[6] : undefined;
  const propYes = typeof tup?.[7] === "bigint" ? tup[7] : undefined;
  const propNo = typeof tup?.[8] === "bigint" ? tup[8] : undefined;
  const propExecuted = typeof tup?.[9] === "boolean" ? tup[9] : undefined;
  const selector = functionSelector(dao, spec.fn);

  return (
    <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
      <div className="text-sm font-semibold">Cast a monthly vote</div>
      <div className="mt-1 text-xs leading-5 text-ink-400">
        Selector <span className="mono text-violet-300">{selector}</span> · <span className="mono">vote(uint256 proposalId, bool support)</span>.
        Weight is fixed on-chain to your monthly LP balance for the proposal&apos;s epoch (1 LP = 1 vote).
      </div>
      {voted === true ? (
        <div className="mt-2 text-xs text-emerald-300">You already voted on proposal #{proposalId}.</div>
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
      <div className="mt-2 flex items-center justify-between rounded-lg border border-ink-800 bg-ink-950/50 px-3 py-2 text-xs">
        <span className="text-ink-400">Your voting weight · <span className="mono text-ink-500">getVotingWeight(address)</span></span>
        <span className="mono text-ink-100">{address ? `${fmt(power, 18, 4)} LP` : "Connect a wallet"}</span>
      </div>
      {inspectCalls.length > 0 && (
        <div className="mt-3 rounded-lg border border-ink-800 bg-ink-950/50 p-3">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="label">On-chain record</span>
            <span className="mono text-xs text-ink-500">proposal #{proposalId || "0"}</span>
          </div>
          <Row k="Description" v={propDescription ?? "—"} />
          <Row k="Project" v={propProject !== undefined ? `#${propProject.toString()}` : "—"} />
          <Row k="OBS amount" v={propAmount !== undefined ? `${fmt(propAmount, 18, 4)} OBS` : "—"} />
          <Row k="Recipient" v={propRecipient ? shortAddr(propRecipient, 5) : "—"} />
          <Row k="Voting ends (unix)" v={propDeadline !== undefined ? propDeadline.toString() : "—"} />
          <Row k="For / Against (LP)" v={`${propYes !== undefined ? fmt(propYes, 18, 2) : "—"} / ${propNo !== undefined ? fmt(propNo, 18, 2) : "—"}`} />
          <Row k="Executed" v={propExecuted === undefined ? "—" : propExecuted ? "Yes" : "No"} />
        </div>
      )}
      <button
        className="btn btn-violet mt-3 w-full"
        disabled={!address || action.isPending || voted === true || propExecuted === true}
        onClick={() => void action.write({ contract: dao, fn: spec.fn, args: [id, support] })}
      >
        {action.isPending ? "Voting…" : propExecuted === true ? "Proposal executed" : "Cast vote"}
      </button>
      <PqcConsent
        contract={dao}
        action="vote"
        arg1={id}
        arg2={support ? 1n : 0n}
        label="Sign vote consent (PQC)"
      />
      <ActionBanner {...action} onReset={action.reset} successText="Vote submitted" />
    </div>
  );
}

const VOTE_SPEC: Partial<Record<ContractKey, { fn: string; weightFn?: string; boolDirection?: boolean }>> =
  asSpecRecord({ fn: "vote", boolDirection: true });

interface DaoOp {
  fn: string;
  label: string;
  kind: "amount" | "proposal" | "address" | "none";
  hint?: string;
}

// Deposit/claim are exposed by dedicated cards with approve/eligibility context.
const SPEC_OPS: DaoOp[] = [];
const DAO_OPS: Partial<Record<ContractKey, DaoOp[]>> = asSpecRecord(SPEC_OPS);

const PROPOSE_SPEC: Partial<Record<ContractKey, { fn: string }>> = asSpecRecord({
  fn: "createProposal",
});

const PROPOSE_FALLBACK: Partial<Record<ContractKey, string>> = {};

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
      <SectionTitle right={<span className="chip">spec writes</span>}>DAO operations</SectionTitle>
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

function ProposeCard({ dao }: { dao: ContractKey }) {
  const { address } = useAccount();
  const who = address ?? DUMMY;
  const spec = PROPOSE_SPEC[dao];

  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");
  const action = useAction();

  const memberCalls = useMemo(() => [{ fn: "isMember", args: [who] }], [who]);
  const memReads = useReadMany(dao, memberCalls, {
    enabled: !!address && hasFn(dao, "isMember"),
    refetchInterval: 15_000,
    allowFailure: true,
  });
  const membership = memberState(memReads.data?.isMember);
  const isMember = membership === true;
  const memberLoading = !!address && memReads.isLoading;

  const submit = () => {
    if (!spec || !address) return;
    setFormError("");
    if (!hasFn(dao, spec.fn)) {
      setFormError(`${spec.fn} is missing from the ${dao} ABI.`);
      return;
    }
    const text = description.trim();
    if (!text) {
      setFormError("Enter a proposal before submitting.");
      return;
    }
    // The contract requires projectId, OBS amount, recipient and duration.
    // Keep the UI text-only and submit safe defaults: project 1, 1 OBS to the
    // proposer, and a 7-day voting window.
    void action.write({
      contract: dao,
      fn: spec.fn,
      args: [1n, 10n ** 18n, address, text, 7n],
    });
  };

  return (
    <Card>
      <SectionTitle>Proposal</SectionTitle>
      {spec ? (
        <>
          <textarea
            className="input min-h-28 w-full"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write your proposal…"
            aria-label="Proposal"
          />
          {formError ? <p className="mt-2 text-xs text-red-300">{formError}</p> : null}
          <button
            className="btn btn-violet mt-3 w-full"
            disabled={!address || !isMember || memberLoading || action.isPending}
            aria-busy={action.isPending}
            onClick={submit}
          >
            {action.isPending ? "Submitting…" : "Proposal"}
          </button>
          <ActionBanner {...action} onReset={action.reset} successText="Proposal submitted" />
        </>
      ) : (
        <p className="text-sm leading-6 text-ink-400">
          {PROPOSE_FALLBACK[dao] ??
            "The create-proposal entry point is not exposed for this DAO. Use the raw console to call it."}
        </p>
      )}
    </Card>
  );
}

/**
 * Wallet-scoped membership state for the spec DAOs. Wallet reads use the
 * placeholder address only while disconnected; nothing read for the
 * placeholder is ever labelled as the visitor's.
 */
function MemberStateReads({ dao }: { dao: ContractKey }) {
  const { address } = useAccount();
  const who = address ?? DUMMY;
  const { data: pub } = useReadMany(dao, [{ fn: "getCurrentEpoch" }], { allowFailure: true, refetchInterval: 15_000 });
  const epoch = typeof pub?.getCurrentEpoch === "bigint" ? pub.getCurrentEpoch : undefined;
  const calls = useMemo(() => {
    const list: { fn: string; args?: readonly unknown[] }[] = [];
    if (hasFn(dao, "isMember")) list.push({ fn: "isMember", args: [who] });
    if (hasFn(dao, "getVotingWeight")) list.push({ fn: "getVotingWeight", args: [who] });
    if (epoch !== undefined && hasFn(dao, "monthlyClaimed")) list.push({ fn: "monthlyClaimed", args: [who, epoch] });
    return list;
  }, [dao, who, epoch]);
  const { data } = useReadMany(dao, calls, { enabled: !!address && calls.length > 0, allowFailure: true, refetchInterval: 15_000 });

  if (!address) {
    return (
      <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
        <div className="text-sm font-semibold">Your member state</div>
        <p className="mt-1 text-xs text-ink-400">Connect a wallet to read membership, current epoch and monthly LP claim state.</p>
        <Row k="Current epoch" v={valueDisplay(epoch, "getCurrentEpoch")} />
      </div>
    );
  }

  const rawMember = data?.isMember;
  const member = rawMember === true || (typeof rawMember === "bigint" && rawMember > 0n);
  const weight = typeof data?.getVotingWeight === "bigint" ? data.getVotingWeight : undefined;
  return (
    <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
      <div className="text-sm font-semibold">Your member state</div>
      <Row k="Membership" v={member ? <span className="text-emerald-300">Member</span> : <span className="text-amber-300">Not a member</span>} />
      <Row k="Current epoch" v={valueDisplay(epoch, "getCurrentEpoch")} />
      <Row k="Claimed this epoch" v={valueDisplay(data?.monthlyClaimed, "monthlyClaimed")} />
      <Row k="Voting weight" v={weight !== undefined ? `${fmt(weight, 18, 4)} LP` : "—"} />
    </div>
  );
}

/**
 * Manage this DAO's monthly LP rail, pinned into the console so a wallet can
 * join, claim and immediately see the new state without changing pages.
 * Every spec DAO exposes the same membership/LP getters and writes; state is
 * polled and refreshed after every receipt via useAction invalidation.
 */
function DaoLpRail({ dao, showBeeContext = false }: { dao: ContractKey; showBeeContext?: boolean }) {
  const { address } = useAccount();
  const who = address ?? DUMMY;
  const short = CONTRACTS[dao].short;
  const joinAction = useAction();
  const claimAction = useAction();
  const { data: pub } = useReadMany(dao, [{ fn: "getCurrentEpoch" }], { refetchInterval: 15_000, allowFailure: true });
  const epoch = typeof pub?.getCurrentEpoch === "bigint" ? pub.getCurrentEpoch : undefined;
  const calls = useMemo(() => {
    const list: { fn: string; args?: readonly unknown[] }[] = [];
    if (epoch !== undefined) {
      list.push({ fn: "getCurrentEpoch" });
      list.push({ fn: "monthlyLpBalance", args: [who, epoch] });
      list.push({ fn: "getVotingWeight", args: [who] });
      list.push({ fn: "isMember", args: [who] });
      list.push({ fn: "monthlyClaimed", args: [who, epoch] });
    }
    return list;
  }, [who, epoch]);
  const { data, isError } = useReadMany(dao, calls, { enabled: calls.length > 0, refetchInterval: 15_000, staleTime: 0, allowFailure: true });

  const isMember = memberState(data?.isMember) ?? (joinAction.isSuccess ? true : undefined);
  const lp = typeof data?.monthlyLpBalance === "bigint" ? data.monthlyLpBalance : undefined;
  const weight = typeof data?.getVotingWeight === "bigint" ? data.getVotingWeight : undefined;
  const claimedCurrent = isMember === true && data?.monthlyClaimed === true;
  const canClaim = !!address && isMember === true && data?.monthlyClaimed === false;
  const member = isMember === true;
  const joinDisabled = !address || isMember !== false || joinAction.isPending;
  const joinLabel = !address
    ? "Connect wallet to join"
    : joinAction.isPending
      ? "Joining…"
      : isMember === undefined
        ? "Checking…"
        : member
          ? "✓ Member"
          : `Join ${short} DAO`;

  return (
    <div className="mt-4 rounded-xl border border-fuchsia-500/20 bg-fuchsia-500/5 p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <TokenPair size={36} linked />
        <span className="text-xs text-ink-400">{short} LP — the monthly voting rail</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-semibold">Manage your LP rail</div>
        <button
          className="btn btn-violet btn-sm"
          disabled={joinDisabled}
          aria-busy={joinAction.isPending}
          onClick={() => void joinAction.write({ contract: dao, fn: "joinDAO", value: 0n })}
        >
          {joinLabel}
        </button>
      </div>
      <p className="mt-1 text-xs leading-5 text-ink-400">
        <span className="mono">joinDAO()</span> records membership and claims 100 LP for the current 30-day epoch.
        After the epoch advances, call <span className="mono">claimMonthlyLP()</span> once to reset your LP to 100 for
        that epoch. Unused LP expires at the epoch boundary.
      </p>
      <div className="mt-3">
        <Row k="Your current-epoch LP" v={address ? `${fmt(lp ?? weight, 18, 4)} LP` : "Connect a wallet"} />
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
        <Row k="Current epoch" v={epoch !== undefined ? epoch.toString() : "—"} />
        <Row
          k="Claimed this epoch"
          v={
            !address
              ? "Connect a wallet"
              : data?.monthlyClaimed === undefined
                ? "—"
                : claimedCurrent
                  ? <span className="text-emerald-300">Yes</span>
                  : <span className="text-amber-300">No</span>
          }
        />
        <Row
          k="Voting weight"
          v={!address ? "Connect a wallet" : weight !== undefined ? `${fmt(weight, 18, 4)} LP` : "Checking…"}
        />
      </div>
      {isError && <p className="mt-2 text-xs text-red-300">Could not read {short} membership / LP state from Arbitrum.</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          className="btn btn-ghost btn-sm"
          disabled={!canClaim || claimAction.isPending}
          aria-busy={claimAction.isPending}
          onClick={() => void claimAction.write({ contract: dao, fn: "claimMonthlyLP", value: 0n })}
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
        <p className="mt-2 text-xs text-amber-300">Join {short} DAO above first — claimMonthlyLP() reverts for non-members.</p>
      )}
      <ActionBanner {...joinAction} onReset={joinAction.reset} successText={`${short} membership recorded — 100 LP active for this epoch`} />
      <ActionBanner {...claimAction} onReset={claimAction.reset} successText="100 LP claimed for this epoch" />
      <p className="mt-2 text-xs leading-5 text-ink-500">
        Membership and LP come from <span className="mono">joinDAO()</span> and the monthly epoch claim, not from
        depositing OBS into the vault. Voting weight is read from <span className="mono">getVotingWeight(address)</span>.
      </p>
      {showBeeContext && (
        <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
          <div className="text-xs font-semibold text-amber-200">Same monthly LP rail across all 14 DAOs</div>
          <p className="mt-1 text-xs leading-5 text-ink-400">
            In the new spec suite every DAO issues 100 LP per member per 30-day epoch, expires unused LP at epoch end,
            and weights votes 1:1 by LP. Bee DAO no longer has a separate ledger or admin issuance.
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Membership gate, pinned to the top of the console: joining unlocks the
 * proposal form, deposits and the votes below it. Every spec DAO exposes
 * isMember(address) and joinDAO(); joinDAO() also claims 100 LP for the
 * current 30-day epoch.
 */
function JoinCard({ dao }: { dao: ContractKey }) {
  const joinAction = useAction();
  const { address } = useAccount();
  const who = address ?? DUMMY;
  const joinFn = (["joinDAO", "joinDao", "registerMember", "join"] as const).find((fn) => hasFn(dao, fn));
  const joinAvailable = !!joinFn;
  const { data: memberData, isLoading: isMemberLoading } = useReadMany(
    dao,
    [{ fn: "isMember", args: [who] }],
    { enabled: !!address && hasFn(dao, "isMember"), refetchInterval: 15_000, staleTime: 0, allowFailure: true },
  );
  const chainState = memberState(memberData?.isMember);
  const isMember = chainState === true || (joinAction.isSuccess && chainState !== false);
  const busy = joinAction.isPending;

  const status = !address ? (
    <span className="chip">wallet not connected</span>
  ) : isMemberLoading || chainState === undefined ? (
    <span className="chip">checking membership…</span>
  ) : isMember ? (
    <span className="chip chip-ok">You are a member</span>
  ) : joinAvailable ? (
    <span className="chip chip-warn">not a member yet</span>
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
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-300">
            <b className="text-ink-100">How to join:</b> press Join DAO to call <span className="mono">joinDAO()</span> on-chain.
            Joining is open and permissionless — it records your wallet as a member and immediately claims{" "}
            <b className="text-ink-100">100 LP for the current 30-day epoch</b> (one claim per epoch, expires at epoch end).
            After the epoch rolls over, press Claim monthly LP (or <span className="mono">claimMonthlyLP()</span>) to get the next 100 LP.
          </p>
          <p className="mt-2 text-xs leading-5 text-ink-400">
            Proposals cost 50 LP; voting is 1 LP = 1 vote. Vault OBS stays locked until the OBS bonding curve reaches
            5,000,000,000 DAI and the robot executes a passed proposal with its hybrid ECDSA + PQC authorization.
          </p>
          {address ? (
            <p className="mt-2 text-xs text-ink-500">
              Connected wallet: <span className="mono text-ink-300">{address.slice(0, 6)}…{address.slice(-4)}</span>
              {isMember ? " — membership detected on-chain." : " — membership is read automatically from isMember(address)."}
            </p>
          ) : (
            <p className="mt-2 text-xs text-amber-200/90">Connect your wallet to auto-detect membership on-chain.</p>
          )}
        </div>
        <button
          className="btn btn-primary min-h-12 min-w-56 px-7"
          disabled={!joinAvailable || isMember || busy}
          aria-busy={busy}
          onClick={() => joinFn && void joinAction.write({ contract: dao, fn: joinFn })}
        >
          {joinAction.isPending
            ? "Joining…"
            : !address
              ? "Connect wallet to join"
              : isMemberLoading || chainState === undefined
                ? "Checking membership…"
                : isMember
                  ? "You are a member"
                  : joinAvailable
                    ? "Join DAO"
                    : "Join unavailable"}
        </button>
      </div>
      <ActionBanner {...joinAction} onReset={joinAction.reset} successText="You are a member — 100 LP claimed for this epoch" />
    </Card>
  );
}

function ActionPanel({ dao }: { dao: ContractKey }) {
  const [amount, setAmount] = useState("");
  const [proposalId, setProposalId] = useState("0");
  const [support, setSupport] = useState(true);
  const [depositPqcSigned, setDepositPqcSigned] = useState(false);
  const [depositStatus, setDepositStatus] = useState<string | null>(null);
  const { address } = useAccount();
  const pqcMode = usePqcMode();
  const publicClient = usePublicClient();
  const depositAction = useAction();
  const approveAction = useAction();
  const claimAction = useAction();

  const depositFn = (["depositOBS", "depositObs", "depositObsToVault", "vaultDeposit"] as const).find((n) => hasFn(dao, n));
  const claimFn = (["claimMonthlyLP", "claimMonthlyLpTokens"] as const).find((n) => hasFn(dao, n));
  const voteAvailable = hasFn(dao, "vote");

  const amountWei = (() => {
    try { return amount.trim() ? parseUnits(amount, 18) : 0n; } catch { return 0n; }
  })();

  const depositToken = { address: CONTRACTS.obs.address, symbol: "OBS" };
  const { data: allowance } = useReadContract({
    address: depositToken.address,
    abi: erc20Abi,
    functionName: "allowance",
    args: [address ?? DUMMY, CONTRACTS[dao].address],
    query: { enabled: !!depositFn && !!address && !pqcMode, refetchInterval: 15_000, staleTime: 0 },
  });
  const approved = amountWei > 0n && typeof allowance === "bigint" && allowance >= amountWei;

  async function depositPqc() {
    if (!address || !publicClient || amountWei <= 0n) return;
    setDepositStatus("Preparing PQC WOTS+ deposit...");
    const { obsAbi } = await import("@/lib/abis/obs");
    const [rootNow, leavesUsedNow, nonceNow] = await Promise.all([
      publicClient.readContract({ address: CONTRACTS.obs.address, abi: obsAbi, functionName: "wotsActiveMerkleRoot", args: [address] }).catch(() => "0x" + "00".repeat(32)),
      publicClient.readContract({ address: CONTRACTS.obs.address, abi: obsAbi, functionName: "wotsActiveLeavesUsed", args: [address] }).catch(() => 0n),
      publicClient.readContract({ address: CONTRACTS.obs.address, abi: obsAbi, functionName: "wotsNonces", args: [address] }).catch(() => 0n),
    ]);
    const root = (typeof rootNow === "string" ? rootNow : "0x" + "00".repeat(32)) as `0x${string}`;
    const hasRoot = /^0x[0-9a-fA-F]{64}$/.test(root) && !/^0x0{64}$/i.test(root);
    const masters = [obsWotsMaster(address, CONTRACTS.obs.address, 0), obsWotsMaster(address, CONTRACTS.obs.address, 0)];
    const candidates = [buildObsWotsTree(masters[0], 16), buildObsWotsTree(masters[1], 1024)];
    const matchIdx = hasRoot ? candidates.findIndex((c) => c.root.toLowerCase() === root.toLowerCase()) : -1;
    if (!hasRoot || matchIdx < 0) {
      setDepositStatus("PQC WOTS root missing/mismatch for this wallet. Turn PQC ON in Send tab to set up root first.");
      return;
    }
    const tree = candidates[matchIdx];
    const master = masters[matchIdx];
    const used = typeof leavesUsedNow === "bigint" ? Number(leavesUsedNow) : 0;
    if (used >= tree.leaves.length) { setDepositStatus("OBS WOTS+ tree exhausted. Register/rotate a new tree."); return; }
    const nonce = typeof nonceNow === "bigint" ? nonceNow : 0n;
    const actionHash = obsTransferActionHash({ chainId: 42161n, contract: CONTRACTS.obs.address, from: address, to: CONTRACTS[dao].address, value: amountWei, wotsNonce: nonce });
    const sig = signWots(actionHash, master, used);
    const proof = { sigma: sig.sigma, pk: sig.pk, r: sig.r, k: sig.k, leafIndex: BigInt(used), merkleProof: merkleProof(tree.leaves, used) };
    setDepositStatus(`Submitting on-chain PQC (WOTS+) OBS transfer to vault (leaf ${used + 1}/${tree.leaves.length})...`);
    const tx = await depositAction.write({ contract: "obs", fn: "pqcTransfer", args: [CONTRACTS[dao].address, amountWei, proof] });
    if (!tx) { setDepositStatus("PQC transfer failed/rejected. See error above."); return; }
    await publicClient.waitForTransactionReceipt({ hash: tx });
    // Credit accounting for direct/PQC transfers.
    if (hasFn(dao, "syncVault")) {
      setDepositStatus("PQC transfer confirmed. Syncing vault accounting...");
      const syncTx = await depositAction.write({ contract: dao, fn: "syncVault", args: [] });
      if (syncTx) await publicClient.waitForTransactionReceipt({ hash: syncTx }).catch(() => undefined);
    }
    setDepositStatus("PQC WOTS+ deposit complete (transfer verified on-chain + vault synced).");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle>Treasury &amp; member state</SectionTitle>
          <div className="space-y-3">
            {depositFn && (
              <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
                <div className="text-sm font-semibold">Deposit OBS into vault</div>
                <div className="mt-1 text-xs text-ink-400">
                  <span className="mono">{depositFn}(uint256)</span> · transfers OBS via transferFrom, so approve first.
                  Vault funds stay locked until the OBS bonding curve reaches 5,000,000,000 DAI, then release only
                  through passed proposals executed by the robot with hybrid ECDSA + PQC authorization.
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
                    disabled={!address || depositAction.isPending || amountWei <= 0n || (pqcMode ? !depositPqcSigned : !approved)}
                    onClick={() => { if (pqcMode) void depositPqc(); else void depositAction.write({ contract: dao, fn: depositFn, args: [amountWei], value: 0n }); }}
                  >
                    {depositAction.isPending ? "Depositing…" : pqcMode ? "Deposit (PQC WOTS+)" : "Deposit"}
                  </button>
                </div>
                {!pqcMode && address && amountWei > 0n && (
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
                <div className="mt-2">
                  <PqcConsent
                    contract={dao}
                    action="depositOBS"
                    arg1={amountWei}
                    arg2={0n}
                    label="Sign deposit consent (PQC/WOTS+)"
                    onSigned={(proof) => setDepositPqcSigned(!!proof)}
                  />
                  {pqcMode && !depositPqcSigned && <p className="mt-1 text-xs text-amber-300">PQC mode is on — sign PQC/WOTS+ consent before deposit.</p>}
                  {pqcMode && <p className="mt-1 text-xs text-emerald-300">PQC mode: deposit uses on-chain WOTS+ verified OBS pqcTransfer, then syncVault() credits vault accounting.</p>}
                  {depositStatus && <p className="mt-1 text-xs text-ink-300">{depositStatus}</p>}
                </div>
                <ActionBanner {...approveAction} onReset={approveAction.reset} successText={`${depositToken.symbol} allowance updated`} />
                <ActionBanner {...depositAction} onReset={depositAction.reset} successText="OBS deposit submitted" />
              </div>
            )}
            <MemberStateReads dao={dao} />
          </div>
        </Card>

        <Card>
          <SectionTitle>Vote &amp; monthly LP</SectionTitle>
          {claimFn && (
            <div className="mb-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">Claim monthly LP</div>
                  <div className="mono mt-1 text-xs text-ink-400">{claimFn}()</div>
                  <p className="mt-1 text-xs text-ink-500">
                    Claim 100 LP for the current 30-day epoch (members only, once per epoch). Unused LP expires at
                    epoch end. Joining already claims the current epoch.
                  </p>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  disabled={!address || claimAction.isPending}
                  aria-busy={claimAction.isPending}
                  onClick={() => void claimAction.write({ contract: dao, fn: claimFn, args: [] })}
                >
                  {claimAction.isPending ? "Claiming…" : "Claim Monthly LP"}
                </button>
              </div>
              <ActionBanner {...claimAction} onReset={claimAction.reset} successText="Monthly LP claimed" />
            </div>
          )}
          {voteAvailable ? (
            <VoteBox dao={dao} proposalId={proposalId} setProposalId={setProposalId} support={support} setSupport={setSupport} />
          ) : (
            <div className="rounded-xl border border-dashed border-ink-700 bg-ink-900/40 p-4 text-sm text-ink-400">
              Voting is not exposed by this contract interface. Use the raw contract console.
            </div>
          )}
        </Card>
      </div>
      <DaoOps dao={dao} />
    </div>
  );
}

function RobotAdminCard({ dao }: { dao: ContractKey }) {
  const { address } = useAccount();
  const action = useAction();
  const [robot, setRobot] = useState("");
  const [keyHash, setKeyHash] = useState("");
  const reads = useReadMany(
    dao,
    [
      { fn: "ROBOT_ADMIN" },
      { fn: "roomieRobot" },
      { fn: "robotPqcPublicKeyHash" },
      { fn: "isImmutable" },
      { fn: "fundsUnlocked" },
      { fn: "lastAuthorizationTime" },
      { fn: "periodStart" },
      { fn: "periodSpent" },
    ],
    { refetchInterval: 15_000, allowFailure: true },
  );
  const validAddr = /^0x[0-9a-fA-F]{40}$/.test(robot);
  const validKey = /^0x[0-9a-fA-F]{64}$/.test(keyHash);
  const admin = typeof reads.data?.ROBOT_ADMIN === "string" ? reads.data.ROBOT_ADMIN : undefined;
  const isAdmin = !!address && !!admin && admin.toLowerCase() === address.toLowerCase();
  const immutable = reads.data?.isImmutable === true;
  const zero = "0x0000000000000000000000000000000000000000";
  const robotSet = typeof reads.data?.roomieRobot === "string" && reads.data.roomieRobot !== zero;
  const keySet = typeof reads.data?.robotPqcPublicKeyHash === "string" && !/^0x0+$/.test(reads.data.robotPqcPublicKeyHash);
  const run = (fn: string, args: readonly unknown[] = []) => void action.write({ contract: dao, fn, args });

  return (
    <Card>
      <SectionTitle right={<span className="chip">ROBOT_ADMIN only</span>}>Robot setup &amp; PQC administration</SectionTitle>
      <p className="mt-1 text-sm leading-6 text-ink-400">
        Admin powers are limited to robot setup, PQC public-key hash updates and the one-way immutability lock — there
        is no admin fund-drain path. Call <span className="mono">setupRoomieRobotAndLock(address,bytes32)</span> right
        after deploy, rotate the on-chain key hash when the MCU key changes, then revoke updates to make the contract
        permanently immutable. Biometric templates stay on the MCU; only the public-key hash lives on-chain.
      </p>
      {address && !isAdmin && (
        <p className="mt-2 text-xs text-amber-300">
          Connected wallet is not ROBOT_ADMIN ({admin ? shortAddr(admin, 6) : "—"}) — transactions revert in simulation.
        </p>
      )}
      {immutable && <p className="mt-2 text-xs text-amber-300">Permissions revoked — this contract is immutable.</p>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Row k="ROBOT_ADMIN" v={admin ? shortAddr(admin, 6) : "—"} />
        <Row k="Roomie robot" v={robotSet ? shortAddr(reads.data?.roomieRobot as string, 6) : "Not set"} />
        <Row k="PQC key hash" v={keySet ? shortAddr(reads.data?.robotPqcPublicKeyHash as string, 8) : "Not set"} />
        <Row k="Immutable" v={valueDisplay(reads.data?.isImmutable, "isImmutable")} />
        <Row k="Funds unlocked (5B DAI curve)" v={valueDisplay(reads.data?.fundsUnlocked, "fundsUnlocked")} />
        <Row k="Last robot auth" v={typeof reads.data?.lastAuthorizationTime === "bigint" ? reads.data.lastAuthorizationTime.toString() : "—"} />
        <Row k="Period spent" v={valueDisplay(reads.data?.periodSpent, "periodSpent")} />
        <Row k="Period start" v={typeof reads.data?.periodStart === "bigint" ? reads.data.periodStart.toString() : "—"} />
      </div>
      <div className="mt-4 space-y-3">
        <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3 space-y-2">
          <div className="text-sm font-semibold">setupRoomieRobotAndLock</div>
          <input className="input mono" value={robot} onChange={(e) => setRobot(e.target.value.trim())} placeholder="robot address (0x…)" spellCheck={false} autoCapitalize="none" autoCorrect="off" />
          <input className="input mono" value={keyHash} onChange={(e) => setKeyHash(e.target.value.trim())} placeholder="PQC public-key hash (bytes32)" spellCheck={false} autoCapitalize="none" autoCorrect="off" />
          <button className="btn btn-ghost btn-sm" disabled={!address || !validAddr || !validKey || action.isPending || immutable} onClick={() => run("setupRoomieRobotAndLock", [robot, keyHash])}>
            Setup robot &amp; lock PQC key
          </button>
        </div>
        <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3 space-y-2">
          <div className="text-sm font-semibold">Update robot PQC public-key hash</div>
          <input className="input mono" value={keyHash} onChange={(e) => setKeyHash(e.target.value.trim())} placeholder="new PQC public-key hash (bytes32)" spellCheck={false} autoCapitalize="none" autoCorrect="off" />
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost btn-sm" disabled={!address || !validKey || action.isPending || immutable} onClick={() => run("updateRoomiePqcKey", [keyHash])}>updateRoomiePqcKey</button>
            <button className="btn btn-ghost btn-sm" disabled={!address || !validKey || action.isPending || immutable} onClick={() => run("updateRobotPqcKey", [keyHash])}>updateRobotPqcKey</button>
            <button className="btn btn-ghost btn-sm" disabled={!address || !validKey || action.isPending || immutable} onClick={() => run("updateDaoPqcPublicKey", [keyHash])}>updateDaoPqcPublicKey</button>
          </div>
        </div>
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
          <div className="text-sm font-semibold">Revoke admin updates (permanent)</div>
          <p className="mt-1 text-xs text-ink-400">Irreversibly sets <span className="mono">isImmutable = true</span>. No further robot or PQC key updates are possible.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button className="btn btn-ghost btn-sm" disabled={!address || action.isPending || immutable} onClick={() => run("revokeAndUpdatePermissions")}>revokeAndUpdatePermissions</button>
            <button className="btn btn-ghost btn-sm" disabled={!address || action.isPending || immutable} onClick={() => run("revokeRobotConfigUpdates")}>revokeRobotConfigUpdates</button>
          </div>
        </div>
        <ActionBanner {...action} onReset={action.reset} successText="Admin transaction submitted" />
      </div>
    </Card>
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
      <Row k="Contract functions" v={String(functions.length)} />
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
        title={<span className="flex flex-wrap items-center gap-3"><TokenPair size={40} linked />{meta.name}<span className="chip">Spec-compliant</span></span>}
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
          <p className="text-sm leading-6 text-ink-300">
            Each DAO issues <b className="text-ink-100">100 LP per member per 30-day epoch</b> (claim once per epoch;
            unused LP expires). Creating a proposal costs <b className="text-ink-100">50 LP</b>, and voting is weighted{" "}
            <b className="text-ink-100">1 LP = 1 vote</b>. Passed proposals are executed by the robot only after the OBS
            bonding curve reaches <b className="text-ink-100">5,000,000,000 DAI</b>, with one authorization per 60 days,
            a PQC/WOTS proof against the on-chain public-key hash, and hardcoded project/tranche completion rules.
          </p>
          <DaoLpRail dao={dao} showBeeContext={dao === "bee"} />
        </Card>
      </div>
      <div className="mt-5">
        <ActionPanel dao={dao} />
      </div>
      <div className="mt-5">
        <RobotAdminCard dao={dao} />
      </div>
    </div>
  );
}
