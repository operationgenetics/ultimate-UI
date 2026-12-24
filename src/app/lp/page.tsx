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

/** DAC DAO's fixed monthly LP grant: joining and each epoch claim set lpBalances to 100e18. */
const MONTHLY_LP = 100n * 10n ** 18n;
const LP_DECIMALS = 18;

const toWei = (v: string) => {
  try { return v ? parseUnits(v, 18) : 0n; } catch { return 0n; }
};

/** True when a non-empty input cannot be parsed as an 18-decimals amount. */
const invalidAmount = (v: string) => {
  if (!v.trim()) return false;
  try { parseUnits(v, 18); return false; } catch { return true; }
};

/**
 * DAC LP rail:
 *   joinDAO()            -> members[wallet] = 1, lpBalances = 100 LP, lastClaimEpoch = currentEpoch
 *   0xcd19ffc4 (claim)   -> members only, once per epoch; sets lpBalances = 100 LP and lastClaimEpoch = currentEpoch
 *   0x2a67d080 (deposit) -> funds the DAC vault only; no membership/LP/voting effect
 */
function LpActions() {
  const { address } = useAccount();
  const who = address ?? NO_WALLET;
  const [amount, setAmount] = useState("");
  const amountWei = toWei(amount);
  const badAmount = invalidAmount(amount);
  const { data: obsBalanceData, isError: balanceError } = useRead<bigint>("obs", "balanceOf", [who], {
    enabled: !!address,
  });
  const obsBalance = typeof obsBalanceData === "bigint" ? obsBalanceData : undefined;
  const { data: allowanceData, isError: allowanceError } = useRead<bigint>(
    "obs",
    "allowance",
    [who, CONTRACTS.dac.address],
    { enabled: !!address },
  );
  const allowance = typeof allowanceData === "bigint" ? allowanceData : undefined;
  const { data: state, isError: stateError } = useReadMany("dac", [
    { fn: "isMember", args: [who] },
    { fn: "lpBalances", args: [who] },
    { fn: "lastClaimEpoch", args: [who] },
    { fn: "currentEpoch" },
  ], { enabled: !!address, refetchInterval: 15_000, allowFailure: true });
  const isMember = typeof state?.isMember === "boolean" ? state.isMember : undefined;
  const lp = typeof state?.lpBalances === "bigint" ? state.lpBalances : undefined;
  const lastClaim = typeof state?.lastClaimEpoch === "bigint" ? state.lastClaimEpoch : undefined;
  const epoch = typeof state?.currentEpoch === "bigint" ? state.currentEpoch : undefined;
  const claimEligible =
    !!address && isMember === true && epoch !== undefined && lastClaim !== undefined && lastClaim < epoch;
  const claimedCurrent =
    !!address && isMember === true && epoch !== undefined && lastClaim !== undefined && lastClaim >= epoch;
  const activeWeight =
    isMember === true && epoch !== undefined && lastClaim !== undefined && lastClaim >= epoch ? lp : 0n;

  const approve = useAction();
  const deposit = useAction();
  const join = useAction();
  const claim = useAction();
  const overBalance = obsBalance !== undefined && amountWei > obsBalance;
  const needsApproval = allowance === undefined || allowance < amountWei;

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

  const joinDisabled = !address || isMember !== false || join.isPending;
  const joinLabel = !address
    ? "Join"
    : isMember === true
      ? "✓ Member"
      : isMember === false && !join.isPending
        ? "Join DAC DAO"
        : isMember === false && join.isPending
          ? "Joining…"
          : isMember === undefined
            ? "Checking…"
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
                joinDAO() records your wallet as a member and grants {fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP for the
                current epoch. Membership is required for monthly claims and voting.
              </div>
            </div>
            <button className="btn btn-violet btn-sm" disabled={joinDisabled} onClick={() => void join.write({ contract: "dac", fn: "joinDAO", value: 0n })}>
              {joinLabel}
            </button>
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
                      : <span className="text-amber-300">Not a member</span>
              }
            />
            <Row k="LP balance" v={address ? fmt(lp, LP_DECIMALS, 4) : "Connect a wallet"} />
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
              v={
                !address
                  ? "Connect a wallet"
                  : activeWeight !== undefined
                    ? <span className={activeWeight > 0n ? "text-emerald-300" : "text-amber-300"}>{fmt(activeWeight, LP_DECIMALS, 4)} LP</span>
                    : "—"
              }
            />
          </div>
          {stateError && (
            <p className="mt-2 text-xs text-red-300">Could not read DAC membership / LP state from Arbitrum.</p>
          )}
        </div>

        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">Monthly LP claim</div>
              <div className="mt-1 text-xs leading-5 text-ink-400">
                Claim once per 30-day epoch. A claim resets <span className="mono">lpBalances</span> to{" "}
                {fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP and marks the current epoch as claimed. Joining already grants
                the current epoch&apos;s LP. Verified selector{" "}
                <span className="mono text-fuchsia-200">0xcd19ffc4</span>.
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
            onClick={() => {
              if (
                !window.confirm(
                  `Call selector 0xcd19ffc4 on DAC DAO?\n\nClaims ${fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP for the current epoch: resets lpBalances to ${fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP and records lastClaimEpoch = current epoch. Members only, once per epoch. Continue?`,
                )
              ) {
                return;
              }
              void claim.write({ contract: "dac", fn: "Unresolved_cd19ffc4" });
            }}
          >
            {claim.isPending
              ? "Claiming…"
              : !address
                ? "Claim LP"
                : isMember === false
                  ? "Claim LP — join DAC first"
                  : claimedCurrent
                    ? "✓ Already claimed this epoch"
                    : claimEligible
                      ? `Claim ${fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP for epoch ${epoch?.toString() ?? ""}`
                      : "Claim LP"}
          </button>
          {address && isMember === false && (
            <p className="mt-2 text-xs text-amber-300">Join DAC DAO above first — the claim selector reverts NotAMember for non-members.</p>
          )}
          {address && claimedCurrent && (
            <p className="mt-2 text-xs text-ink-500">
              One claim per epoch: this epoch&apos;s LP is already active. The next claim opens when the epoch advances.
            </p>
          )}
          {claimEligible && (
            <p className="mt-2 text-xs leading-5 text-ink-500">
              Claiming resets your LP balance to {fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP for this epoch (it does not add to
              an older balance). Voting spends LP weight, so claim after the epoch advances to restore the full amount.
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
            <Row k="OBS balance" v={fmt(obsBalance, 18, 4)} />
            <Row k="DAC allowance" v={fmt(allowance, 18, 4)} />
            <Row k="Amount" v={`${fmt(amountWei, 18, 4)} OBS`} />
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button
              className="btn btn-ghost"
              disabled={!amountWei || approve.isPending || badAmount || overBalance || obsBalance === undefined}
              onClick={() => void approveObs()}
            >
              {needsApproval ? "1 · Approve OBS" : "✓ Approved"}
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
 * Monthly vote with DAC LP weight.
 *
 * Verified against the deployed bytecode and an Arbitrum One fork:
 *   vote selector 0xd46a5d7e(uint256 proposalId, bool direction, uint256 weight)
 *   - proposal must exist, be active, and direction must be 0 (against) or 1 (for)
 *   - weight must be > 0 and <= effective weight
 *   - effective weight requires members[msg.sender] AND
 *     currentEpoch <= lastClaimEpoch (i.e. a claim in the current epoch), then
 *     returns lpBalances[msg.sender]
 *   - voting deducts `weight` from lpBalances[msg.sender] and adds it to
 *     votesCast[proposalId][msg.sender]
 *   - OBS balance / delegated OBS getVotes() are NOT used by this contract
 */
function LpVotePanel() {
  const { address } = useAccount();
  const who = address ?? NO_WALLET;
  const [proposalId, setProposalId] = useState("0");
  const [support, setSupport] = useState(true);
  const [weight, setWeight] = useState("");
  const vote = useAction();
  const id = /^\d+$/.test(proposalId) ? BigInt(proposalId) : undefined;
  const { data: memberData, isError: memberError } = useRead<boolean>("dac", "isMember", [who], {
    enabled: !!address,
      
  });
  const { data: lpData, isError: lpError } = useRead<bigint>("dac", "lpBalances", [who], {
    enabled: !!address,
      
  });
  const { data: lastClaimData, isError: lastClaimError } = useRead<bigint>("dac", "lastClaimEpoch", [who]);
  const { data: epochData, isError: epochError } = useRead<bigint>("dac", "currentEpoch");
  const { data: countData, isError: countError } = useRead<bigint>("dac", "proposalCount");
  const { data: castData } = useRead<bigint>("dac", "votesCast", [id ?? 0n, who], {
    enabled: !!address && id !== undefined,
      
  });
  const isMember = typeof memberData === "boolean" ? memberData : undefined;
  const lp = typeof lpData === "bigint" ? lpData : undefined;
  const lastClaim = typeof lastClaimData === "bigint" ? lastClaimData : undefined;
  const epoch = typeof epochData === "bigint" ? epochData : undefined;
  const count = typeof countData === "bigint" ? countData : undefined;
  const cast = typeof castData === "bigint" ? castData : undefined;

  const eligible =
    isMember === true && epoch !== undefined && lastClaim !== undefined && lastClaim >= epoch;
  const availableWeight =
    isMember === undefined || lp === undefined || lastClaim === undefined || epoch === undefined
      ? undefined
      : eligible
        ? lp
        : 0n;
  const weightWei = (() => {
    if (!weight.trim()) return availableWeight;
    try { return parseUnits(weight, LP_DECIMALS); } catch { return undefined; }
  })();
  const badWeight = weight.trim() !== "" && weightWei === undefined;
  const overWeight = weightWei !== undefined && availableWeight !== undefined && weightWei > availableWeight;
  const noProposals = count !== undefined && count === 0n;
  const idOutOfRange = id !== undefined && count !== undefined && count > 0n && id >= count;
  const readError =
    memberError || lpError || lastClaimError || epochError || countError
      ? "Could not read DAC membership / LP voting state from Arbitrum."
      : undefined;

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">monthly vote</span>}>Vote with your LP</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Cast a vote on an active DAC proposal using current-epoch LP weight. Recovered selector{" "}
        <span className="mono text-violet-300">0xd46a5d7e</span> · args: proposal id, direction (1 = for, 0 = against),
        weight in wei. Weight is deducted from <span className="mono">lpBalances</span> when the vote is cast; OBS
        balance and delegated OBS votes are not used by this contract.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Field
          label="Proposal id"
          hint={
            count !== undefined && count !== null
              ? count === 0n
                ? "0 on-chain"
                : `${count} on-chain · ids 0–${(count - 1n).toString()}`
              : undefined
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
      <div className="mt-3">
        <Field
          label="LP weight"
          hint={
            availableWeight !== undefined
              ? eligible
                ? `max ${fmt(availableWeight, LP_DECIMALS, 4)} LP this epoch`
                : "claim this epoch to activate LP"
              : "reading…"
          }
        >
          <input
            className="input"
            value={weight}
            onChange={(e) => setWeight(normalizeAmountInput(e.target.value))}
            placeholder={eligible && availableWeight !== undefined ? fmt(availableWeight, LP_DECIMALS, 4) : "0"}
            inputMode="decimal"
          />
        </Field>
        <div className="mt-2 flex gap-2">
          <button
            className="btn btn-ghost btn-sm"
            disabled={!eligible || availableWeight === undefined || availableWeight === 0n}
            onClick={() => availableWeight !== undefined && setWeight(formatUnits(availableWeight, LP_DECIMALS))}
          >
            MAX
          </button>
        </div>
      </div>
      <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3">
        <Row k="Your LP balance" v={address ? fmt(lp, LP_DECIMALS, 4) : "Connect a wallet"} />
        <Row k="Membership" v={!address ? "Connect a wallet" : isMember === undefined ? "Checking…" : isMember ? "Member" : "Not a member"} />
        <Row
          k="Current epoch / last claim"
          v={address && epoch !== undefined ? `${epoch.toString()} / ${lastClaim !== undefined ? lastClaim.toString() : "—"}` : "—"}
        />
        <Row
          k="Available vote weight"
          v={
            !address
              ? "Connect a wallet"
              : availableWeight !== undefined
                ? `${fmt(availableWeight, LP_DECIMALS, 4)} LP${eligible ? "" : isMember === false ? " (join first)" : " (claim this epoch)"}`
                : "—"
          }
        />
        <Row k="Vote weight to send" v={weightWei !== undefined ? `${fmt(weightWei, LP_DECIMALS, 4)} LP` : "—"} />
        <Row k="Your recorded weight on this proposal" v={address && id !== undefined ? fmt(cast, LP_DECIMALS, 4) : "—"} />
      </div>
      {badWeight && <p className="mt-2 text-xs text-red-300">invalid weight</p>}
      {overWeight && (
        <p className="mt-2 text-xs text-amber-300">
          Weight exceeds your available LP weight of {fmt(availableWeight, LP_DECIMALS, 4)} LP.
        </p>
      )}
      {idOutOfRange && (
        <p className="mt-2 text-xs text-amber-300">
          Proposal id must be below the on-chain proposal count ({count?.toString() ?? "?"}); valid ids start at 0.
        </p>
      )}
      {noProposals && <p className="mt-2 text-xs text-amber-300">No proposals on-chain yet — a proposal must be created before voting.</p>}
      {readError && <p className="mt-2 text-xs text-red-300">{readError}</p>}
      {address && isMember === false && (
        <p className="mt-2 text-xs text-amber-300">Join DAC DAO first — voting requires membership.</p>
      )}
      {address && isMember === true && epoch !== undefined && lastClaim !== undefined && !eligible && (
        <p className="mt-2 text-xs text-amber-300">
          Your LP was last claimed in epoch {lastClaim.toString()}; claim epoch {epoch.toString()} in the LP rail to
          activate {fmt(MONTHLY_LP, LP_DECIMALS, 0)} LP of voting weight.
        </p>
      )}
      {address && eligible && lp !== undefined && lp === 0n && (
        <p className="mt-2 text-xs text-amber-300">
          No LP weight left this epoch — your vote spent the balance. Claim again in the next epoch to restore it.
        </p>
      )}
      <button
        className="btn btn-violet mt-4 w-full"
        disabled={
          !address || vote.isPending || badWeight || weightWei === undefined || weightWei <= 0n ||
          overWeight || id === undefined || idOutOfRange || noProposals || !eligible || availableWeight === undefined
        }
        onClick={() => {
          const args = [id ?? 0n, support ? 1n : 0n, weightWei ?? 0n] as const;
          if (
            !window.confirm(
              `Call selector 0xd46a5d7e (DAC vote) on ${CONTRACTS.dac.address}?\n\nproposalId: ${args[0]}\ndirection: ${args[1] === 1n ? "For (1)" : "Against (0)"}\nweight: ${args[2]} LP wei\n\nThis deducts ${fmt(args[2], LP_DECIMALS, 4)} LP from lpBalances. Verified semantics: membership + current-epoch claim are required. Continue?`,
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
      <ActionBanner {...vote} onReset={vote.reset} successText="Monthly vote recorded on-chain" />
      <p className="mt-3 text-xs leading-5 text-ink-500">
        Semantics verified against the deployed bytecode and an Arbitrum One fork (see{" "}
        <span className="mono">reverse-engineering/dac-abi.json</span>): membership plus a claim in the current epoch
        is required, cast weight is deducted from <span className="mono">lpBalances</span>, and every write is
        gas-simulated before your wallet signs.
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
          { fn: "isMember", args: [address] },
          { fn: "lpBalances", args: [address] },
          { fn: "lastClaimEpoch", args: [address] },
        ]
      : []),
    { fn: "currentEpoch" },
    { fn: "memberCount" },
    { fn: "proposalCount" },
  ]);
  const isMember = data?.isMember === true;
  const epoch = typeof data?.currentEpoch === "bigint" ? data.currentEpoch : undefined;
  const lastClaim = typeof data?.lastClaimEpoch === "bigint" ? data.lastClaimEpoch : undefined;
  const lp = typeof data?.lpBalances === "bigint" ? data.lpBalances : undefined;
  const eligible = isMember && epoch !== undefined && lastClaim !== undefined && lastClaim >= epoch;
  const activeWeight = eligible ? lp : address ? 0n : undefined;

  return (
    <div>
      <PageHeader
        title="LP voting dashboard"
        subtitle="DAC DAO's monthly governance rail: join to receive 100 LP, claim once per epoch, and vote on proposals with LP weight. Joining and claiming are on-chain; OBS deposits fund the vault only."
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
              The on-chain balance is read from{" "}
              <span className="mono text-fuchsia-200">lpBalances(address)</span>. Join DAC DAO for 100 LP, then claim
              once per epoch to reset LP to 100 and activate voting weight. Artwork CID:{" "}
              <span className="mono break-all text-xs text-ink-400">{LP_IMAGE_CID}</span>
            </p>
          </div>
          <a className="btn btn-ghost sm:ml-auto" href={LP_IMAGE_URL} target="_blank" rel="noreferrer">Open artwork ↗</a>
        </div>
      </div>

      <StatGrid>
        <Stat
          label="Your LP balance"
          value={address ? fmt(data?.lpBalances as bigint, 18, 4) : "Connect a wallet"}
          sub={
            address
              ? isMember
                ? `Member · ${eligible ? "claimed this epoch" : "claim this epoch to activate"}`
                : "Not a member · join to receive 100 LP"
              : "DAC DAO lpBalances"
          }
          tone="violet"
        />
        <Stat
          label="Spendable voting weight"
          value={address ? fmt(activeWeight, 18, 4) : "Connect a wallet"}
          sub={address ? (eligible ? "Current-epoch LP available" : "Membership + current-epoch claim required") : "Requires a wallet"}
          tone={address && activeWeight ? "ok" : "warn"}
        />
        <Stat label="Current epoch" value={String(data?.currentEpoch ?? "—")} sub={address ? `last claim ${lastClaim !== undefined ? lastClaim.toString() : "—"}` : "Connect a wallet"} />
        <Stat label="DAO members / proposals" value={`${data?.memberCount ?? "—"} / ${data?.proposalCount ?? "—"}`} sub="DAC on-chain state" />
      </StatGrid>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <LpActions />
        <LpVotePanel />
        <Card className="lg:col-span-2">
          <SectionTitle>How monthly voting works</SectionTitle>
          <div className="space-y-3">
            {[
              ["01", "Join DAC DAO", "joinDAO() records membership and grants 100 LP for the current epoch — enough to vote immediately."],
              ["02", "Claim LP each epoch", "Once the 30-day epoch advances, claim once (selector 0xcd19ffc4) to reset lpBalances to 100 LP. Joining already counts as the current epoch's claim; non-members revert NotAMember and a second same-epoch claim reverts LPAlreadyClaimed."],
              ["03", "Vote with LP weight", "Vote on an active proposal with weight up to your available lpBalances. A current-epoch claim is required and the cast weight is deducted from lpBalances. OBS voting power does not count here."],
              ["04", "Finalize", "Milestone tranches execute only when their DAO rules allow it. Depositing OBS into the DAC vault is optional and never grants LP."],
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
