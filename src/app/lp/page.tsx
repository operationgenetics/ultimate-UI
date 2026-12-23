"use client";

import { useState } from "react";
import Image from "next/image";
import { encodeFunctionData, formatUnits, parseUnits } from "viem";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { ActionBanner, Card, Field, PageHeader, Row, SectionTitle, Stat, StatGrid } from "@/components/ui";
import { CONTRACTS, LP_IMAGE_CID, LP_IMAGE_URL, LP_TOKEN } from "@/lib/contracts";
import { useAction, useRead, useReadMany } from "@/lib/hooks";
import { fmt, normalizeAmountInput } from "@/lib/format";
import { erc20Abi } from "@/lib/external";

/** Placeholder for "no wallet": never a contract or a real holder. */
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;

const toWei = (v: string) => {
  try { return v ? parseUnits(v, 18) : 0n; } catch { return 0n; }
};

/** True when a non-empty input cannot be parsed as an 18-decimals amount. */
const invalidAmount = (v: string) => {
  if (!v.trim()) return false;
  try { parseUnits(v, 18); return false; } catch { return true; }
};

function LpActions() {
  const { address } = useAccount();
  const [amount, setAmount] = useState("");
  const amountWei = toWei(amount);
  const badAmount = invalidAmount(amount);
  const { data: obsBalanceData, isError: balanceError } = useRead<bigint>("obs", "balanceOf", [address ?? NO_WALLET], {
    enabled: !!address,
  });
  const obsBalance = typeof obsBalanceData === "bigint" ? obsBalanceData : undefined;
  const { data: allowance, isError: allowanceError } = useRead<bigint>("obs", "allowance", [address ?? NO_WALLET, CONTRACTS.dac.address], {
    enabled: !!address,
  });
  const approve = useAction();
  const deposit = useAction();
  const join = useAction();
  const claim = useAction();
  const overBalance = obsBalance !== undefined && amountWei > obsBalance;
  const needsApproval = !allowance || allowance < amountWei;

  const approveObs = async () => {
    if (!amountWei || overBalance) return;
    await approve.write({
      contract: "obs",
      fn: "approve",
      to: CONTRACTS.obs.address,
      data: encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [CONTRACTS.dac.address, amountWei] }),
    });
    // The allowance read is invalidated automatically when the receipt confirms.
  };

  return (
    <Card>
      <SectionTitle>Manage your LP rail</SectionTitle>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-800 bg-ink-900/50 p-3">
          <div>
            <div className="text-sm font-semibold">Join DAC DAO</div>
            <div className="mt-1 text-xs text-ink-400">Initializes monthly LP claim eligibility.</div>
          </div>
          <button className="btn btn-violet btn-sm" disabled={join.isPending} onClick={() => void join.write({ contract: "dac", fn: "joinDAO" })}>{join.isPending ? "Joining…" : "Join"}</button>
        </div>
        <Field label="OBS to deposit" hint="18 decimals">
          <input className="input" value={amount} onChange={(e) => setAmount(normalizeAmountInput(e.target.value))} placeholder="1000" inputMode="decimal" />
        </Field>
        <div className="flex gap-2">
          <button
            className="btn btn-ghost btn-sm"
            disabled={obsBalance === undefined}
            onClick={() => obsBalance !== undefined && setAmount(formatUnits(obsBalance, 18))}
          >
            MAX
          </button>
        </div>
        {badAmount && <p className="text-xs text-red-300">invalid amount</p>}
        {balanceError && <p className="text-xs text-red-300">Could not read your OBS balance.</p>}
        {allowanceError && <p className="text-xs text-red-300">Could not read the DAC allowance.</p>}
        {overBalance && (
          <p className="text-xs text-amber-300">
            Amount exceeds your OBS balance ({fmt(obsBalance, 18, 4)} OBS).
          </p>
        )}
        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <Row k="OBS balance" v={fmt(obsBalance, 18, 4)} />
          <Row k="DAC allowance" v={fmt(allowance, 18, 4)} />
          <Row k="Amount" v={`${fmt(amountWei, 18, 4)} OBS`} />
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            className="btn btn-ghost"
            disabled={!amountWei || approve.isPending || badAmount || overBalance || obsBalance === undefined}
            onClick={() => void approveObs()}
          >
            {needsApproval ? "1 · Approve OBS" : "✓ Approved"}
          </button>
          <button
            className="btn btn-primary"
            disabled={!amountWei || needsApproval || deposit.isPending || badAmount || overBalance || obsBalance === undefined}
            onClick={() => void deposit.write({ contract: "dac", fn: "depositOBS", args: [amountWei] })}
          >
            {deposit.isPending ? "Depositing…" : "2 · Deposit OBS"}
          </button>
        </div>
        <button
          className="btn btn-ghost w-full"
          disabled={claim.isPending}
          onClick={() => {
            if (!window.confirm("Call selector 0xcd19ffc4 (inferred: claim this month's DAC LP). Its semantics were recovered from bytecode, not source. Continue?")) return;
            void claim.write({ contract: "dac", fn: "Unresolved_cd19ffc4" });
          }}
        >
          {claim.isPending ? "Claiming…" : "Claim this month's LP"}
        </button>
      </div>
      <ActionBanner {...join} onReset={join.reset} successText="DAC membership recorded" />
      <ActionBanner {...approve} onReset={approve.reset} successText="OBS allowance updated" />
      <ActionBanner {...deposit} onReset={deposit.reset} successText="OBS deposited into DAC" />
      <ActionBanner {...claim} onReset={claim.reset} successText="Claim transaction confirmed" />
    </Card>
  );
}

/**
 * Monthly vote with DAC LP weight. The recovered DAC vote entry point is
 * Unresolved_d46a5d7e(proposalId, direction, weight): the same three-arg
 * selector Corral uses (where it emits Voted), and DAC's EIP-712 struct-hash
 * helper Unresolved_f3cfed04 takes the same three uint256 words. Weight
 * defaults to the wallet's lpBalances — the shared monthly voting rail.
 */
function LpVotePanel() {
  const { address } = useAccount();
  const who = address ?? NO_WALLET;
  const [proposalId, setProposalId] = useState("0");
  const [support, setSupport] = useState(true);
  const [weight, setWeight] = useState("");
  const vote = useAction();
  const { data: lpData, isError: lpError } = useRead<bigint>("dac", "lpBalances", [who], { enabled: !!address });
  const { data: votesData, isError: votesError } = useRead<bigint>("obs", "getVotes", [who], { enabled: !!address });
  const { data: countData, isError: countError } = useRead<bigint>("dac", "proposalCount");
  const id = /^\d+$/.test(proposalId) ? BigInt(proposalId) : undefined;
  const { data: cast } = useRead<bigint>("dac", "votesCast", [id ?? 0n, who], {
    enabled: !!address && id !== undefined,
  });
  const lp = typeof lpData === "bigint" ? lpData : undefined;
  const obsVotes = typeof votesData === "bigint" ? votesData : undefined;
  const count = typeof countData === "bigint" ? countData : undefined;
  // The contract accepts at most the larger of delegated OBS voting power and LP balance.
  const maxWeight =
    lp !== undefined || obsVotes !== undefined
      ? (lp ?? 0n) > (obsVotes ?? 0n)
        ? (lp ?? 0n)
        : (obsVotes ?? 0n)
      : undefined;
  const weightWei = (() => {
    if (!weight.trim()) return lp;
    try { return parseUnits(weight, 18); } catch { return undefined; }
  })();
  const badWeight = weight.trim() !== "" && weightWei === undefined;
  const overWeight = weightWei !== undefined && maxWeight !== undefined && weightWei > maxWeight;
  const idOutOfRange = id !== undefined && count !== undefined && id > count;
  const noProposals = count !== undefined && count === 0n;

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">monthly vote</span>}>Vote with your LP</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Cast a vote on a DAC milestone proposal using your LP balance as weight.
        Recovered selector <span className="mono text-violet-300">0xd46a5d7e</span> ·
        args: proposal id, direction (1 = for, 0 = against), weight in wei.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Field label="Proposal id" hint={count !== undefined && count !== null ? `${count} on-chain` : undefined}>
          <input className="input" value={proposalId} onChange={(e) => setProposalId(e.target.value.replace(/\D/g, ""))} placeholder="0" inputMode="numeric" />
        </Field>
        <Field label="Direction">
          <select className="input" value={support ? "for" : "against"} onChange={(e) => setSupport(e.target.value === "for")}>
            <option value="for">For</option>
            <option value="against">Against</option>
          </select>
        </Field>
      </div>
      <div className="mt-3">
        <Field label="LP weight" hint={maxWeight !== undefined ? `max ${fmt(maxWeight, 18, 4)}` : "blank = full LP balance"}>
          <input className="input" value={weight} onChange={(e) => setWeight(normalizeAmountInput(e.target.value))} placeholder={fmt(lp, 18, 4)} inputMode="decimal" />
        </Field>
        <div className="mt-2 flex gap-2">
          <button
            className="btn btn-ghost btn-sm"
            disabled={maxWeight === undefined}
            onClick={() => maxWeight !== undefined && setWeight(formatUnits(maxWeight, 18))}
          >
            MAX
          </button>
        </div>
      </div>
      <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3">
        <Row k="Your LP balance" v={fmt(lp, 18, 4)} />
        <Row k="Your OBS voting power" v={fmt(obsVotes, 18, 4)} />
        <Row k="Vote weight to send" v={`${fmt(weightWei, 18, 4)} LP`} />
        <Row k="Your recorded weight" v={fmt(cast, 18, 4)} />
      </div>
      {badWeight && <p className="mt-2 text-xs text-red-300">invalid weight</p>}
      {overWeight && (
        <p className="mt-2 text-xs text-amber-300">
          Weight exceeds your max (voting power or LP balance) of {fmt(maxWeight, 18, 4)}.
        </p>
      )}
      {idOutOfRange && (
        <p className="mt-2 text-xs text-amber-300">
          Proposal id is above the on-chain proposal count ({count?.toString() ?? "?"}).
        </p>
      )}
      {noProposals && <p className="mt-2 text-xs text-amber-300">No proposals on-chain yet.</p>}
      {(lpError || votesError || countError) && (
        <p className="mt-2 text-xs text-red-300">Could not read LP/voting state from Arbitrum.</p>
      )}
      <button
        className="btn btn-violet mt-4 w-full"
        disabled={
          !address || vote.isPending || weightWei === undefined || weightWei <= 0n ||
          badWeight || overWeight || id === undefined || idOutOfRange || noProposals
        }
        onClick={() => {
          const args = [id ?? 0n, support ? 1n : 0n, weightWei ?? 0n] as const;
          // Unresolved selector: confirm with the exact selector, args and
          // target before the wallet is asked to sign anything.
          if (
            !window.confirm(
              `Call selector 0xd46a5d7e (inferred: cast monthly DAC vote) on ${CONTRACTS.dac.address}\n\nargs: proposalId=${args[0]}, direction=${args[1]}, weight=${args[2]}\n\nIts semantics were recovered from bytecode, not verified source. Continue?`,
            )
          ) {
            return;
          }
          void vote.write({
            contract: "dac",
            fn: "Unresolved_d46a5d7e",
            args: [args[0], args[1], args[2]],
          });
        }}
      >
        {vote.isPending ? "Voting…" : "Cast monthly vote"}
      </button>
      {!address && <p className="mt-2 text-xs text-ink-500">Connect a wallet to vote.</p>}
      {address && lp === 0n && !weight.trim() && <p className="mt-2 text-xs text-amber-300">No LP balance yet — deposit OBS and claim this month&apos;s LP first.</p>}
      <ActionBanner {...vote} onReset={vote.reset} successText="Monthly vote submitted" />
      <p className="mt-3 text-xs leading-5 text-ink-500">
        Semantics were recovered from bytecode (see <span className="mono">reverse-engineering/dac-decompiled.sol</span>);
        the contract enforces membership and window rules, and every write is gas-simulated before your wallet signs.
      </p>
    </Card>
  );
}

export default function LpPage() {
  const { address } = useAccount();
  const { data, isLoading, error } = useReadMany("dac", [
    // Wallet-scoped reads only exist once a wallet is connected: the
    // placeholder address must never be presented as "your" balance.
    ...(address
      ? [
          { fn: "lpBalances", args: [address] },
          { fn: "lastClaimEpoch", args: [address] },
        ]
      : []),
    { fn: "currentEpoch" },
    { fn: "memberCount" },
    { fn: "proposalCount" },
    { fn: "domainSeparator" },
  ]);
  return (
    <div>
      <PageHeader
        title="LP voting dashboard"
        subtitle="DAC DAO is the monthly governance rail. Hold or earn LP shares here, then use the voting power across the ecosystem DAOs."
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
            <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-300">The on-chain balance is read from <span className="mono text-fuchsia-200">lpBalances(address)</span>. Artwork CID: <span className="mono break-all text-xs text-ink-400">{LP_IMAGE_CID}</span></p>
          </div>
          <a className="btn btn-ghost sm:ml-auto" href={LP_IMAGE_URL} target="_blank" rel="noreferrer">Open artwork ↗</a>
        </div>
      </div>

      <StatGrid>
        <Stat label="Your LP balance" value={address ? fmt(data?.lpBalances as bigint, 18, 4) : "Connect a wallet"} sub="DAC DAO lpBalances" tone="violet" />
        <Stat label="Current epoch" value={String(data?.currentEpoch ?? "—")} sub={address ? `last claim ${String(data?.lastClaimEpoch ?? "—")}` : "Connect a wallet"} tone="ok" />
        <Stat label="DAO members" value={String(data?.memberCount ?? "—")} sub="DAC membership" />
        <Stat label="Proposals" value={String(data?.proposalCount ?? "—")} sub="Milestone governance" />
      </StatGrid>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <LpActions />
        <LpVotePanel />
        <Card className="lg:col-span-2">
          <SectionTitle>How monthly voting works</SectionTitle>
          <div className="space-y-3">
            {[
              ["01", "Deposit OBS", "Approve OBS, then deposit into DAC DAO."],
              ["02", "Claim LP", "Claim once per epoch via the recovered claim selector."],
              ["03", "Vote", "Cast your monthly vote above with LP weight — the same rail is shown in every DAO console."],
              ["04", "Finalize", "Milestone tranches execute only when their DAO rules allow it."],
            ].map(([n, title, copy]) => (
              <div key={n} className="flex gap-3 rounded-xl border border-ink-800 bg-ink-900/50 p-3">
                <span className="mono text-xs text-fuchsia-300">{n}</span>
                <div><div className="text-sm font-semibold text-ink-100">{title}</div><div className="mt-1 text-xs leading-5 text-ink-400">{copy}</div></div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-ink-800 p-3 text-xs text-ink-500">
            Contract: <span className="mono break-all">{LP_TOKEN.contract.address}</span>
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
