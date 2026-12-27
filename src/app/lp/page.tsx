"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { encodeFunctionData, formatUnits, parseUnits, type Address, type Hex } from "viem";
import { usePublicClient } from "wagmi";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { ActionBanner, Card, Field, PageHeader, Row, SectionTitle, Stat, StatGrid } from "@/components/ui";
import { CONTRACTS, LP_IMAGE_CID, LP_IMAGE_URL } from "@/lib/contracts";
import { decodeResult, encodeCall } from "@/lib/abi-utils";
import { extractRevert, useAction, useRead } from "@/lib/hooks";
import { fmt, normalizeAmountInput } from "@/lib/format";
import { erc20Abi } from "@/lib/external";

/** Placeholder for "no wallet": never a contract or a real holder. */
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;

/** DAC DAO's fixed monthly LP grant: joining and each epoch claim set monthlyLpBalance to 100e18. */
const MONTHLY_LP = 100n * 10n ** 18n;
const LP_DECIMALS = 18;
const REFRESH_MS = 10_000;

const toWei = (v: string) => {
  try { return v ? parseUnits(v, 18) : 0n; } catch { return 0n; }
};

/** True when a non-empty input cannot be parsed as an 18-decimals amount. */
const invalidAmount = (v: string) => {
  if (!v.trim()) return false;
  try { parseUnits(v, 18); return false; } catch { return true; }
};

interface DacLpState {
  /** isMember(address) on the spec DAC contract. */
  isMember?: boolean;
  /** monthlyLpBalance(wallet, currentEpoch) — LP issued for this epoch. */
  lp?: bigint;
  /** monthlyClaimed(wallet, currentEpoch) — whether this epoch's claim was taken. */
  claimed?: boolean;
  /** getVotingWeight(address) — current-epoch LP weight (1 LP = 1 vote). */
  effectiveWeight?: bigint;
  epoch?: bigint;
  memberCount?: bigint;
  proposalCount?: bigint;
  errors: string[];
}

/**
 * Single source of truth for DAC LP / membership state, shared by the dashboard,
 * the LP rail and the voting panel.
 *
 * Reads raw return words as uint256 instead of relying on the recovered ABI's
 * `bool` output: a member word may arrive as bool `true` or as uint256 `1` (or
 * any other non-zero value) from `isMember` / `members`, and decoding it as bool
 * can fail or look "unknown" — which used to leave the purple Join button stuck
 * in "Checking…" / "Join" for an already-joined wallet.
 *
 * staleTime: 0 + focus/visibility/connect refetches + 10s polling mean a wallet
 * that joined elsewhere (another tab, another device, or a previous session) is
 * redetected immediately, and useAction's global invalidateQueries() refreshes
 * the same key right after a join/claim/vote receipt confirms.
 */
function useDacLpState(address?: Address) {
  const client = usePublicClient();
  const who = address ?? NO_WALLET;
  const query = useQuery<DacLpState>({
    queryKey: ["dacLpState", who.toLowerCase()],
    enabled: !!client,
    staleTime: 0,
    gcTime: 60_000,
    refetchInterval: REFRESH_MS,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
    queryFn: async () => {
      const to = CONTRACTS.dac.address;
      const errors: string[] = [];
      const call = async (fn: string, args: readonly unknown[] = []): Promise<unknown> => {
        try {
          const res = await client!.call({ to, data: encodeCall("dac", fn, args) });
          if (!res.data) throw new Error("empty return data");
          return decodeResult("dac", fn, res.data as Hex);
        } catch (e) {
          errors.push(`${fn}: ${extractRevert((e as Error)?.message ?? String(e))}`);
          return undefined;
        }
      };
      const [memberRaw, epochRaw, weightRaw, memberCountRaw, proposalCountRaw] = await Promise.all([
        call("isMember", [who]),
        call("getCurrentEpoch"),
        call("getVotingWeight", [who]),
        call("memberCount"),
        call("proposalCount"),
      ]);
      const epoch = typeof epochRaw === "bigint" ? epochRaw : undefined;
      let claimed: boolean | undefined;
      let lp: bigint | undefined;
      if (epoch !== undefined) {
        const [claimedRaw, lpRaw] = await Promise.all([
          call("monthlyClaimed", [who, epoch]),
          call("monthlyLpBalance", [who, epoch]),
        ]);
        if (typeof claimedRaw === "boolean") claimed = claimedRaw;
        if (typeof lpRaw === "bigint") lp = lpRaw;
      }
      return {
        isMember: typeof memberRaw === "boolean" ? memberRaw : undefined,
        lp,
        claimed,
        effectiveWeight: typeof weightRaw === "bigint" ? weightRaw : undefined,
        epoch,
        memberCount: typeof memberCountRaw === "bigint" ? memberCountRaw : undefined,
        proposalCount: typeof proposalCountRaw === "bigint" ? proposalCountRaw : undefined,
        errors,
      };
    },
  });

  const refetch = query.refetch;
  // Redetect membership as soon as a wallet connects / switches accounts.
  useEffect(() => {
    if (address) void refetch({ cancelRefetch: false });
  }, [address, refetch]);
  // Also redetect when the tab regains focus or becomes visible.
  useEffect(() => {
    if (!address) return;
    const onWake = () => { void refetch({ cancelRefetch: false }); };
    window.addEventListener("focus", onWake);
    document.addEventListener("visibilitychange", onWake);
    return () => {
      window.removeEventListener("focus", onWake);
      document.removeEventListener("visibilitychange", onWake);
    };
  }, [address, refetch]);

  return query;
}

/**
 * DAC LP rail (unified spec contract):
 *   joinDAO()             -> records membership and claims 100 LP for the current 30-day epoch
 *   claimMonthlyLP()      -> members only, once per epoch; resets monthlyLpBalance[wallet][epoch] = 100 LP
 *   depositOBS(uint256)   -> funds the DAC vault only; no membership/LP/voting effect
 *   getCurrentEpoch()     -> current 30-day epoch index
 */
function LpActions() {
  const { address } = useAccount();
  const [amount, setAmount] = useState("");
  const amountWei = toWei(amount);
  const badAmount = invalidAmount(amount);
  const { data: obsBalanceData, isError: balanceError } = useRead<bigint>("obs", "balanceOf", [address ?? NO_WALLET], {
    enabled: !!address,
    staleTime: 0,
    refetchInterval: REFRESH_MS,
    refetchOnWindowFocus: true,
  });
  const obsBalance = typeof obsBalanceData === "bigint" ? obsBalanceData : undefined;
  const { data: allowanceData, isError: allowanceError } = useRead<bigint>(
    "obs",
    "allowance",
    [address ?? NO_WALLET, CONTRACTS.dac.address],
    { enabled: !!address, staleTime: 0, refetchInterval: REFRESH_MS, refetchOnWindowFocus: true },
  );
  const allowance = typeof allowanceData === "bigint" ? allowanceData : undefined;

  const state = useDacLpState(address);
  const refetch = state.refetch;
  const { isMember: chainMember, lp, claimed, epoch, effectiveWeight, errors } = state.data ?? {};
  const join = useAction();
  const claim = useAction();
  const approve = useAction();
  const deposit = useAction();
  const { reset: resetJoin } = join;
  const { reset: resetClaim } = claim;
  const { reset: resetApprove } = approve;
  const { reset: resetDeposit } = deposit;

  // Action banners / optimistic membership must never leak across wallets.
  useEffect(() => {
    resetJoin();
    resetClaim();
    resetApprove();
    resetDeposit();
  }, [address, resetJoin, resetClaim, resetApprove, resetDeposit]);

  // Keep a freshly joined wallet marked as a member even if an RPC node lags a block.
  const isMember = join.isSuccess ? true : chainMember;
  const claimEligible = !!address && isMember === true && claimed === false && epoch !== undefined;
  const claimedCurrent = !!address && isMember === true && claimed === true;
  const activeWeight =
    effectiveWeight ??
    (isMember === true && claimed === true ? lp : address ? 0n : undefined);

  const overBalance = obsBalance !== undefined && amountWei > obsBalance;
  const needsApproval = allowance === undefined || allowance < amountWei;

  // Confirmation from useAction already calls queryClient.invalidateQueries();
  // an explicit refetch (plus a short retry for slow RPC indexing) closes the
  // gap where the receipt arrives before the node has applied the state change.
  useEffect(() => {
    if (!join.isSuccess && !claim.isSuccess) return;
    void refetch({ cancelRefetch: false });
    const t = window.setTimeout(() => void refetch({ cancelRefetch: false }), 1_500);
    return () => window.clearTimeout(t);
  }, [join.isSuccess, claim.isSuccess, refetch]);

  const approveObs = async () => {
    if (!amountWei || overBalance) return;
    await approve.write({
      contract: "obs",
      fn: "approve",
      to: CONTRACTS.obs.address,
      data: encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [CONTRACTS.dac.address, amountWei] }),
    });
  };

  const joinDisabled = !address || isMember !== false || join.isPending;
  const joinLabel = !address
    ? "Join"
    : join.isPending
      ? "Joining…"
      : isMember === true
        ? "✓ Member"
        : isMember === false
          ? "Join DAC DAO"
          : "Checking…";

  return (
    <Card>
      <SectionTitle>Manage your LP rail</SectionTitle>
      <div className="space-y-4">
        <div className="rounded-xl border border-fuchsia-500/20 bg-fuchsia-500/5 p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">DAC membership</div>
              <div className="mt-1 text-xs leading-5 text-ink-400">
                Every DAC member gets <span className="font-semibold text-fuchsia-200">{fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP per 30-day epoch</span>.
                Joining is free and grants {fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP immediately for the current epoch
                (counts as this epoch&apos;s claim). Membership is per wallet — connecting alone does not grant LP;
                call <span className="mono">joinDAO()</span> once, then <span className="mono">claimMonthlyLP()</span> once each new epoch.
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                className="btn btn-violet btn-sm"
                disabled={joinDisabled}
                onClick={() => void join.write({ contract: "dac", fn: "joinDAO", value: 0n })}
              >
                {joinLabel}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                disabled={!address || state.isFetching}
                onClick={() => void refetch({ cancelRefetch: false })}
                title="Re-check membership and LP state on-chain"
              >
                ↻
              </button>
            </div>
          </div>
          <div className="mt-3">
            <Row
              k="Membership"
              v={
                !address
                  ? "Connect a wallet"
                  : isMember === undefined
                    ? "Checking…"
                    : isMember
                      ? <span className="text-emerald-300">Member</span>
                      : <span className="text-amber-300">Not a member — join for 100 LP</span>
              }
            />
            <Row k="LP balance" v={address ? fmt(lp, LP_DECIMALS, 4) : "Connect a wallet"} />
            <Row
              k="Epoch / claimed this epoch"
              v={
                !address
                  ? "Connect a wallet"
                  : epoch !== undefined
                    ? `${epoch.toString()} / ${claimed === undefined ? "—" : claimed ? "Yes" : "No"}`
                    : "—"
              }
            />
            <Row
              k="Spendable voting weight"
              v={
                !address
                  ? "Connect a wallet"
                  : activeWeight !== undefined
                    ? <span className={activeWeight > 0n ? "text-emerald-300" : "text-amber-300"}>{fmt(activeWeight, LP_DECIMALS, 4)} LP</span>
                    : "—"
              }
            />
          </div>
          {(state.isError || (errors && errors.length > 0)) && (
            <p className="mt-2 text-xs text-red-300">
              Could not read DAC membership / LP state from Arbitrum{(state.error?.message || errors?.length) ? ` — ${state.error?.message ?? errors?.join("; ")}` : ""}.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">Monthly LP claim</div>
              <div className="mt-1 text-xs leading-5 text-ink-400">
                Claim once per 30-day epoch with <span className="mono">claimMonthlyLP()</span>. A claim sets{" "}
                <span className="mono">monthlyLpBalance[wallet][epoch]</span> to{" "}
                {fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP and marks the current epoch as claimed. Joining already claims
                the current epoch&apos;s LP; unused LP expires at the epoch boundary.
              </div>
            </div>
            {address && isMember === true && epoch !== undefined && (
              <span className={`chip ${claimedCurrent ? "chip-ok" : "chip-warn"}`}>
                {claimedCurrent ? `Claimed epoch ${epoch.toString()}` : `Claimable epoch ${epoch.toString()}`}
              </span>
            )}
          </div>
          <button
            className="btn btn-ghost mt-3 w-full"
            disabled={!claimEligible || claim.isPending}
            onClick={() => void claim.write({ contract: "dac", fn: "claimMonthlyLP" })}
          >
            {claim.isPending
              ? "Claiming…"
              : !address
                ? "Claim LP"
                : isMember === false
                  ? "Claim LP — join DAC first"
                  : isMember === undefined
                    ? "Checking membership…"
                    : claimedCurrent
                      ? "✓ Already claimed this epoch"
                      : claimEligible
                        ? `Claim ${fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP for epoch ${epoch?.toString() ?? ""}`
                        : "Claim LP"}
          </button>
          {address && isMember === false && (
            <p className="mt-2 text-xs text-amber-300">Join DAC DAO above first — claimMonthlyLP() reverts with &quot;Not a member&quot; for non-members.</p>
          )}
          {address && claimedCurrent && (
            <p className="mt-2 text-xs text-ink-500">
              One claim per epoch: this epoch&apos;s {fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP is already active. The next claim opens when the epoch advances.
            </p>
          )}
          {claimEligible && (
            <p className="mt-2 text-xs leading-5 text-ink-500">
              Claiming sets this epoch&apos;s LP balance to {fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP (it does not carry over
              an older epoch&apos;s balance). Claim after the epoch advances to restore the full voting weight.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-ink-800 bg-ink-900/40 p-3">
          <div className="text-sm font-semibold">Optional: fund the DAC vault with OBS</div>
          <div className="mt-1 text-xs leading-5 text-ink-400">
            Deposit OBS into the DAC treasury vault. This does <span className="font-semibold text-ink-200">not</span>{" "}
            grant membership, LP, or voting weight — those come only from <span className="mono">joinDAO()</span> and
            the monthly claim above.
          </div>
          <div className="mt-3">
            <Field label="OBS to deposit" hint="18 decimals">
              <input className="input" value={amount} onChange={(e) => setAmount(normalizeAmountInput(e.target.value))} placeholder="1000" inputMode="decimal" />
            </Field>
          </div>
          <div className="mt-2 flex gap-2">
            <button
              className="btn btn-ghost btn-sm"
              disabled={obsBalance === undefined}
              onClick={() => obsBalance !== undefined && setAmount(formatUnits(obsBalance, 18))}
            >
              MAX
            </button>
          </div>
          {badAmount && <p className="mt-2 text-xs text-red-300">invalid amount</p>}
          {balanceError && <p className="mt-2 text-xs text-red-300">Could not read your OBS balance.</p>}
          {allowanceError && <p className="mt-2 text-xs text-red-300">Could not read the DAC allowance.</p>}
          {overBalance && (
            <p className="mt-2 text-xs text-amber-300">
              Amount exceeds your OBS balance ({fmt(obsBalance, 18, 4)} OBS).
            </p>
          )}
          <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3">
            <Row k="OBS balance" v={address ? fmt(obsBalance, 18, 4) : "Connect a wallet"} />
            <Row k="DAC allowance" v={address ? fmt(allowance, 18, 4) : "Connect a wallet"} />
            <Row k="Amount" v={`${fmt(amountWei, 18, 4)} OBS`} />
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button
              className="btn btn-ghost"
              disabled={!amountWei || !needsApproval || approve.isPending || badAmount || overBalance || obsBalance === undefined}
              onClick={() => void approveObs()}
            >
              {approve.isPending ? "Approving…" : needsApproval ? "1 · Approve OBS" : "✓ Approved"}
            </button>
            <button
              className="btn btn-primary"
              disabled={!amountWei || !needsApproval || deposit.isPending || badAmount || overBalance || obsBalance === undefined}
              onClick={() => void deposit.write({ contract: "dac", fn: "depositOBS", args: [amountWei] })}
            >
              {deposit.isPending ? "Depositing…" : "2 · Deposit OBS to vault"}
            </button>
          </div>
        </div>
      </div>
      <ActionBanner {...join} onReset={join.reset} successText="DAC membership recorded — 100 LP active for this epoch" />
      <ActionBanner {...claim} onReset={claim.reset} successText="LP claimed — 100 LP active for this epoch" />
      <ActionBanner {...approve} onReset={approve.reset} successText="OBS allowance updated" />
      <ActionBanner {...deposit} onReset={deposit.reset} successText="OBS deposited into DAC vault (no LP granted)" />
    </Card>
  );
}

/**
 * Monthly vote with DAC LP weight (unified spec contract).
 *
 * vote(uint256 proposalId, bool support) reads the voter's weight directly from
 * monthlyLpBalance[msg.sender][proposal.epoch] (1 LP = 1 vote). Proposal ids are
 * 0-based (createProposal assigns id = proposalCount++). Membership is required
 * and the same wallet can vote at most once per proposal.
 */
function LpVotePanel() {
  const { address } = useAccount();
  const [proposalId, setProposalId] = useState("0");
  const [support, setSupport] = useState(true);
  const vote = useAction();
  const state = useDacLpState(address);
  const refetch = state.refetch;
  const { isMember, lp, claimed, epoch, effectiveWeight, proposalCount: count, errors } = state.data ?? {};
  const id = /^\d+$/.test(proposalId) ? BigInt(proposalId) : undefined;
  const { data: votedData, isError: votedError } = useRead<boolean>(
    "dac",
    "hasVoted",
    [id ?? 0n, address ?? NO_WALLET],
    { enabled: !!address && id !== undefined, staleTime: 0, refetchInterval: REFRESH_MS, refetchOnWindowFocus: true },
  );
  const voted = votedData === true;

  const availableWeight = effectiveWeight ?? (isMember === true && claimed === true ? lp : address ? 0n : undefined);
  const eligible = isMember === true && availableWeight !== undefined && availableWeight > 0n;
  const noProposals = count !== undefined && count === 0n;
  const idOutOfRange = id !== undefined && count !== undefined && count > 0n && id >= count;
  const readError =
    state.isError || votedError || (errors && errors.length > 0)
      ? "Could not read DAC membership / LP voting state from Arbitrum."
      : undefined;

  useEffect(() => {
    if (vote.isSuccess) void refetch({ cancelRefetch: false });
  }, [vote.isSuccess, refetch]);

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">monthly vote</span>}>Vote with your LP</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Cast a vote on an active DAC proposal with <span className="mono">vote(uint256 proposalId, bool support)</span>.
        Voting weight is your monthly LP balance for the proposal&apos;s epoch (1 LP = 1 vote); creating a proposal
        spends 50 LP and membership is required. OBS balance and delegated OBS votes are not used by this contract.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Field
          label="Proposal id"
          hint={
            count !== undefined
              ? count === 0n
                ? "0 on-chain"
                : `${count} on-chain · ids 0–${(count - 1n).toString()}`
              : "reading…"
          }
        >
          <input className="input" value={proposalId} onChange={(e) => setProposalId(e.target.value.replace(/\D/g, ""))} placeholder="0" inputMode="numeric" />
        </Field>
        <Field label="Direction">
          <select className="input" value={support ? "for" : "against"} onChange={(e) => setSupport(e.target.value === "for")}>
            <option value="for">For</option>
            <option value="against">Against</option>
          </select>
        </Field>
      </div>
      <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3">
        <Row k="Your epoch LP balance" v={address ? fmt(lp, LP_DECIMALS, 4) : "Connect a wallet"} />
        <Row k="Membership" v={!address ? "Connect a wallet" : isMember === undefined ? "Checking…" : isMember ? "Member" : "Not a member"} />
        <Row k="Current epoch" v={!address ? "Connect a wallet" : epoch !== undefined ? epoch.toString() : "Reading epoch…"} />
        <Row k="Claimed this epoch" v={!address ? "Connect a wallet" : claimed === undefined ? "—" : claimed ? "Yes" : "No"} />
        <Row
          k="Available vote weight"
          v={
            !address
              ? "Connect a wallet"
              : availableWeight !== undefined
                ? `${fmt(availableWeight, LP_DECIMALS, 4)} LP${eligible ? "" : isMember === false ? " (join first)" : claimed === false ? " (claim this epoch)" : ""}`
                : "Reading…"
          }
        />
        <Row
          k="Already voted on this proposal"
          v={!address ? "Connect a wallet" : id !== undefined ? (voted ? "Yes" : "No") : "Enter a proposal id"}
        />
      </div>
      {idOutOfRange && (
        <p className="mt-2 text-xs text-amber-300">
          Proposal id must be below the on-chain proposal count ({count?.toString() ?? "?"}); valid ids start at 0.
        </p>
      )}
      {noProposals && (
        <p className="mt-2 text-xs text-amber-300">
          No proposals on-chain yet (proposalCount = 0) — a proposal must be created before voting is possible.
        </p>
      )}
      {readError && <p className="mt-2 text-xs text-red-300">{readError}</p>}
      {address && isMember === false && (
        <p className="mt-2 text-xs text-amber-300">Join DAC DAO first — joinDAO() records membership and grants 100 LP for this epoch.</p>
      )}
      {address && isMember === true && claimed === false && (
        <p className="mt-2 text-xs text-amber-300">
          Your epoch {epoch?.toString() ?? ""} LP has not been claimed yet — call claimMonthlyLP() in the LP rail to activate 100 LP of voting weight.
        </p>
      )}
      {address && eligible && availableWeight === 0n && (
        <p className="mt-2 text-xs text-amber-300">
          No LP weight left this epoch — claim again in the next epoch to restore it.
        </p>
      )}
      {address && voted && (
        <p className="mt-2 text-xs text-amber-300">This wallet already voted on proposal #{proposalId}.</p>
      )}
      <button
        className="btn btn-violet mt-4 w-full"
        disabled={
          !address || vote.isPending || id === undefined || idOutOfRange || noProposals || !eligible || voted
        }
        onClick={() => void vote.write({ contract: "dac", fn: "vote", args: [id ?? 0n, support] })}
      >
        {vote.isPending ? "Voting…" : "Cast monthly vote"}
      </button>
      {!address && <p className="mt-2 text-xs text-ink-500">Connect a wallet to vote.</p>}
      <ActionBanner {...vote} onReset={vote.reset} successText="Monthly vote recorded on-chain" />
      <p className="mt-3 text-xs leading-5 text-ink-500">
        Spec contract semantics: proposal ids are 0-based, membership plus a current-epoch LP claim are required, the
        vote weight is your monthly LP balance for the proposal&apos;s epoch (1 LP = 1 vote), and every write is
        gas-simulated before your wallet signs.
      </p>
    </Card>
  );
}

export default function LpPage() {
  const { address } = useAccount();
  const state = useDacLpState(address);
  const { data, isLoading, error } = state;
  const isMember = data?.isMember === true;
  const epoch = data?.epoch;
  const claimed = data?.claimed;
  const lp = data?.lp;
  const eligible = isMember && claimed === true && (data?.effectiveWeight ?? 0n) > 0n;
  const activeWeight = data?.effectiveWeight;

  return (
    <div>
      <PageHeader
        title="LP voting dashboard"
        subtitle="DAC DAO's monthly governance rail: join to receive 100 LP for the current 30-day epoch, claim once per epoch, and vote on project proposals with 1 LP = 1 vote. Joining and claiming are on-chain; OBS deposits fund the vault only."
        right={<span className="chip chip-violet">LP image · IPFS</span>}
      />
      <div className="mb-5 overflow-hidden rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-500/10 via-ink-900/70 to-violet-500/10 p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-fuchsia-300/30 bg-fuchsia-300/10">
            <Image src={LP_IMAGE_URL} alt="DAC LP token artwork" fill sizes="80px" className="object-cover" unoptimized />
          </div>
          <div className="min-w-0">
            <div className="label text-fuchsia-300">Monthly liquidity passport</div>
            <h2 className="mt-1 text-2xl font-bold text-ink-50">DAC LP</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-300">
              The on-chain weight is read from{" "}
              <span className="mono text-fuchsia-200">getVotingWeight(address)</span> (current-epoch{" "}
              <span className="mono">monthlyLpBalance</span>). Every member gets 100 LP per 30-day epoch: call{" "}
              <span className="mono">joinDAO()</span> once (free, claims 100 LP for the current epoch) and{" "}
              <span className="mono">claimMonthlyLP()</span> once each new epoch. Connecting a wallet alone grants no LP.
              Artwork CID: <span className="mono break-all text-xs text-ink-400">{LP_IMAGE_CID}</span>
            </p>
          </div>
          <a className="btn btn-ghost sm:ml-auto" href={LP_IMAGE_URL} target="_blank" rel="noreferrer">Open artwork ↗</a>
        </div>
      </div>

      <StatGrid>
        <Stat
          label="Your LP balance"
          value={address ? fmt(lp, LP_DECIMALS, 4) : "Connect a wallet"}
          sub={
            address
              ? isMember
                ? claimed
                  ? "Member · claimed this epoch"
                  : "Member · claim this epoch to activate 100 LP"
                : "Not a member · join to receive 100 LP"
              : "DAC DAO monthlyLpBalance"
          }
          tone="violet"
        />
        <Stat
          label="Spendable voting weight"
          value={address ? fmt(activeWeight, LP_DECIMALS, 4) : "Connect a wallet"}
          sub={
            address
              ? eligible
                ? "Current-epoch LP available"
                : isMember
                  ? claimed === false
                    ? "0 LP — claim this epoch in the LP rail to activate 100 LP"
                    : "No LP weight left this epoch"
                  : "0 LP — join DAC DAO (free) to receive 100 LP"
              : "Requires a wallet"
          }
          tone={address && activeWeight && activeWeight > 0n ? "ok" : "warn"}
        />
        <Stat
          label="Current epoch"
          value={String(epoch ?? "—")}
          sub={address ? (claimed === undefined ? "reading claim state…" : claimed ? "claimed this epoch" : "claim available in the LP rail") : "Connect a wallet"}
        />
        <Stat label="DAO members / proposals" value={`${data?.memberCount ?? "—"} / ${data?.proposalCount ?? "—"}`} sub="DAC on-chain state" />
      </StatGrid>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <LpActions />
        <LpVotePanel />
        <Card className="lg:col-span-2">
          <SectionTitle>How monthly voting works</SectionTitle>
          <div className="space-y-3">
            {[
              ["01", "Join DAC DAO", "joinDAO() is free and records membership, grants 100 LP for the current 30-day epoch and marks that epoch as claimed — enough to vote immediately."],
              ["02", "Claim LP each epoch", "Once the 30-day epoch advances, call claimMonthlyLP() to reset monthlyLpBalance[wallet][epoch] to 100 LP. Unused LP expires at epoch end; non-members revert Not a member and a second same-epoch claim reverts Already claimed this epoch."],
              ["03", "Vote with LP weight", "Call vote(proposalId, support) on an active proposal (0-based id < proposalCount). Weight is your monthly LP balance for the proposal's epoch, 1 LP = 1 vote, and each wallet can vote once per proposal. Creating a proposal costs 50 LP."],
              ["04", "Robot execution", "Vault OBS stays locked until the OBS bonding curve reaches 5,000,000,000 DAI. Passed proposals are then executed by the robot with one authorization per 60 days, a hybrid ECDSA + PQC/WOTS proof against the on-chain public-key hash, and hardcoded project/milestone completion rules. Depositing OBS into the DAC vault is optional and never grants LP."],
            ].map(([n, title, copy]) => (
              <div key={n} className="flex gap-3 rounded-xl border border-ink-800 bg-ink-900/50 p-3">
                <span className="mono text-xs text-fuchsia-300">{n}</span>
                <div><div className="text-sm font-semibold text-ink-100">{title}</div><div className="mt-1 text-xs leading-5 text-ink-400">{copy}</div></div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-ink-800 p-3 text-xs text-ink-500">
            Contract: <span className="mono break-all">{CONTRACTS.dac.address}</span>
          </div>
        </Card>
      </div>
      {isLoading && <div className="mt-4 text-xs text-ink-500">Reading LP state from Arbitrum…</div>}
      {error && (
        <div className="mt-4 text-xs text-red-300">
          Could not read LP state: {error.message.split("\n")[0]}
        </div>
      )}
    </div>
  );
}
