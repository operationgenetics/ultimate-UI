"use client";

import { useState } from "react";
import {
  decodeErrorResult,
  encodeFunctionData,
  formatUnits,
  parseAbi,
  parseUnits,
  type Hex,
} from "viem";
import { usePublicClient } from "wagmi";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import {
  ActionBanner,
  Card,
  Field,
  PageHeader,
  Row,
  SectionTitle,
  Stat,
  StatGrid,
  LinkPill,
} from "@/components/ui";
import { ObsTokenImage } from "@/components/token-images";
import { CONTRACTS } from "@/lib/contracts";
import { useAction, useRead, useReadMany } from "@/lib/hooks";
import { fmt, normalizeAmountInput, pct, shortAddr } from "@/lib/format";
import { erc20Abi } from "@/lib/external";
import {
  loanKeyMaster,
  loanPkHashFor,
  loanPqcDigest,
  loanPqcSeed,
  sign,
  type Bytes32,
} from "@/lib/wots";

const LOAN = CONTRACTS.loan.address;
const OBS = CONTRACTS.obs.address;

const loanReadAbi = parseAbi([
  "function pqcNonce(address) view returns (uint256)",
  "function pqcSeed(address) view returns (bytes32)",
  "function pqcDigest(address,string,uint256,uint256,bytes32) view returns (bytes32)",
]);

const parseAmount = (v: string) => {
  try {
    return v.trim() ? parseUnits(v, 18) : 0n;
  } catch {
    return 0n;
  }
};

/** True when a non-empty input cannot be parsed as an 18-decimals amount. */
const invalidAmount = (v: string) => {
  if (!v.trim()) return false;
  try {
    parseUnits(v, 18);
    return false;
  } catch {
    return true;
  }
};

/** Errors previewLoanGates can revert with (recovered from the deployed bytecode). */
const loanGateErrorAbi = parseAbi([
  "error InsufficientLiquidity(uint256 required, uint256 available)",
  "error LtvExceeded(uint256 maxBps, uint256 actualBps)",
  "error UtilizationTooHigh(uint256 resultingBps, uint256 maxBps)",
  "error TopTierLocked(string reason)",
  "error PqcRequired()",
  "error NoLoan()",
]);

/** viem keeps the raw revert data on the RPC error, several causes down. */
const revertDataOf = (err?: Error | null): Hex | undefined => {
  let cur: unknown = err;
  for (let depth = 0; depth < 6 && cur; depth++) {
    const data = (cur as { data?: unknown }).data;
    if (typeof data === "string" && data.startsWith("0x")) return data as Hex;
    cur = (cur as { cause?: unknown }).cause;
  }
  return undefined;
};

const describeGateError = (err?: Error | null): string => {
  const data = revertDataOf(err);
  if (!data) return err?.message?.split("\n")[0] ?? "preview unavailable";
  try {
    const decoded = decodeErrorResult({ abi: loanGateErrorAbi, data });
    const args = (decoded.args ?? [])
      .map((a) => (typeof a === "bigint" ? a.toString() : String(a)))
      .join(", ");
    return args ? `${decoded.errorName}(${args})` : decoded.errorName;
  } catch {
    return `reverted (${data.slice(0, 10)})`;
  }
};

const dateOf = (secs?: bigint) =>
  secs && secs > 0n ? new Date(Number(secs) * 1000).toLocaleDateString() : "—";

const TERM_LABELS = ["30 days", "90 days", "1 year", "10 years"] as const;

/**
 * Per-account signing queue. WOTS+ keys are one-time: two concurrent actions
 * that read the same on-chain nonce would sign with the same key. Each call
 * chains onto the previous one for the same account (regardless of which panel
 * or hook instance started it), so only one action signs at a time.
 */
const signQueue = new Map<string, Promise<unknown>>();

function withSignLock<T>(account: string, task: () => Promise<T>): Promise<T> {
  const key = account.toLowerCase();
  const prev = signQueue.get(key) ?? Promise.resolve();
  const run = prev.then(task, task);
  // Store a never-rejecting tail: a stored rejected promise would surface as
  // an unhandled rejection and poison the next caller's chain.
  const tail = run.then(
    () => undefined,
    () => undefined,
  );
  signQueue.set(key, tail);
  void tail.then(() => {
    // Drop settled queues so the map does not grow with every account seen.
    if (signQueue.get(key) === tail) signQueue.delete(key);
  });
  return run;
}

/**
 * Browser-side WOTS+ signer for loan actions.
 *
 * The loan contract's value-moving entry points (stake, unstake,
 * requestLoan, repay, payInterest) take (…, nextPkHash, pqcSig[67]).
 * Keys are derived deterministically from the wallet address by the
 * deployed design (loanKeyMaster), so signing needs no secret input: the
 * root secret for the current on-chain nonce stays in this page's memory,
 * the signature is computed locally, and useAction() gas-simulates the
 * call before anything is broadcast. The digest and seed are read from
 * the contract itself (pqcDigest/pqcSeed views) so we sign exactly what
 * the contract will verify.
 *
 * Signing is serialized per account and the nonce is re-read inside the
 * critical section: a queued action signs with the nonce that is current
 * when it runs, never one observed before it waited.
 */
function useLoanSigner() {
  const { address } = useAccount();
  const client = usePublicClient();
  return async (action: string, arg1: bigint, arg2: bigint) => {
    if (!address) throw new Error("Connect a wallet first.");
    if (!client) throw new Error("RPC client unavailable.");
    const account = address;
    const rpc = client;
    return withSignLock(account, async () => {
      // Re-read the nonce immediately before deriving the one-time key.
      const nonce = await rpc.readContract({
        address: LOAN,
        abi: loanReadAbi,
        functionName: "pqcNonce",
        args: [account],
      });
      const root = loanKeyMaster(account, Number(nonce));
      const nextPkHash = loanPkHashFor(account, LOAN, Number(nonce) + 1);
      let digest: Bytes32;
      try {
        digest = await rpc.readContract({
          address: LOAN,
          abi: loanReadAbi,
          functionName: "pqcDigest",
          args: [account, action, arg1, arg2, nextPkHash],
        });
      } catch {
        digest = loanPqcDigest({
          user: account,
          loanAddress: LOAN,
          action,
          arg1,
          arg2,
          nonce,
          nextPkHash,
        });
      }
      let seed: Bytes32;
      try {
        seed = await rpc.readContract({
          address: LOAN,
          abi: loanReadAbi,
          functionName: "pqcSeed",
          args: [account],
        });
      } catch {
        seed = loanPqcSeed(account, LOAN);
      }
      return { nextPkHash, sig: sign(digest, root, seed) };
    });
  };
}

/** OBS approval button: approves `amountWei` of OBS to the loan contract. */
function ApproveObs({ amountWei, disabled }: { amountWei: bigint; disabled?: boolean }) {
  const { address } = useAccount();
  const approve = useAction();
  const { data: allowance } = useRead<bigint>("obs", "allowance", [
    address ?? OBS,
    LOAN,
  ], { enabled: !!address });
  const { data: balanceData } = useRead<bigint>("obs", "balanceOf", [address ?? OBS], {
    enabled: !!address,
  });
  const balance = typeof balanceData === "bigint" ? balanceData : undefined;
  // Never approve more than the wallet holds; the button is disabled instead
  // of asking the user to sign an approval the token would reject anyway.
  const overBalance = balance !== undefined && amountWei > balance;
  const approved = !!allowance && allowance >= amountWei && amountWei > 0n;
  return (
    <>
      <button
        className="btn btn-ghost w-full"
        disabled={
          disabled ||
          !amountWei ||
          approved ||
          approve.isPending ||
          !address ||
          balance === undefined ||
          overBalance
        }
        onClick={() =>
          void approve.write({
            contract: "obs",
            fn: "approve",
            to: OBS,
            data: encodeFunctionData({
              abi: erc20Abi,
              functionName: "approve",
              args: [LOAN, balance !== undefined && amountWei > balance ? balance : amountWei],
            }),
          })
        }
      >
        {approve.isPending ? "Approving…" : approved ? "✓ OBS approved" : "1 · Approve OBS"}
      </button>
      {overBalance && (
        <p className="mt-1 text-xs text-amber-300">
          Approve amount exceeds your OBS balance ({fmt(balance, 18, 4)} OBS).
        </p>
      )}
      <ActionBanner {...approve} onReset={approve.reset} successText="OBS allowance updated" />
    </>
  );
}

function PqcCard() {
  const { address } = useAccount();
  const { data, error: pqcError } = useReadMany("loan", [
    { fn: "isPqcEnrolled", args: [address ?? LOAN] },
    { fn: "pqcNonce", args: [address ?? LOAN] },
    { fn: "pqcKeyHash", args: [address ?? LOAN] },
  ]);
  const action = useAction();
  const enrolled = data?.isPqcEnrolled === true;
  const nonce = typeof data?.pqcNonce === "bigint" ? data.pqcNonce : undefined;
  const keyHash = typeof data?.pqcKeyHash === "string" ? data.pqcKeyHash : undefined;
  return (
    <Card>
      <SectionTitle right={<span className={enrolled ? "chip chip-ok" : "chip chip-warn"}>{enrolled ? "Enrolled" : "Not enrolled"}</span>}>
        PQC enrollment
      </SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Enrolled wallets attach a one-time WOTS+ signature to every loan action. The WOTS+
        chain is derived deterministically from your public wallet address (consistency,
        not secrecy: anyone can recompute it), so this page signs locally with no seed
        phrase or stored secret. Each action rotates to the next key. The contract enforces
        the signature, but it is an attestation/consistency check on top of your wallet
        signature — not independent quantum-resistant protection, and not a replacement
        for your wallet signature.
      </p>
      <div className="mt-3">
        <Row k="Enrolled" v={enrolled ? <span className="text-emerald-300">Yes</span> : <span className="text-amber-300">No — enroll to transact</span>} />
        <Row k="Key index (nonce)" v={nonce !== undefined ? nonce.toString() : "—"} />
        <Row k="Current key hash" v={keyHash ? <span className="mono text-xs">{shortAddr(keyHash, 8)}</span> : "—"} />
      </div>
      {pqcError && (
        <p className="mt-2 text-xs text-red-300">
          Could not read PQC state: {pqcError.message.split("\n")[0]}
        </p>
      )}
      {!enrolled && (
        <>
          <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-100/80">
            Enrolling stores your first WOTS+ key commitment on-chain (<span className="mono">registerPqcKey</span>).
            It cannot be undone, and there is no unregister.
          </div>
          <button
            className="btn btn-violet mt-3 w-full"
            disabled={!address || action.isPending}
            onClick={() =>
              void action.write({
                contract: "loan",
                fn: "registerPqcKey",
                args: [loanPkHashFor(address!, LOAN, 0)],
              })
            }
          >
            {action.isPending ? "Enrolling…" : "Enroll this wallet in PQC"}
          </button>
          {!address && <p className="mt-2 text-xs text-ink-500">Connect a wallet to enroll.</p>}
        </>
      )}
      <ActionBanner {...action} onReset={action.reset} successText="PQC enrollment recorded" />
    </Card>
  );
}

function useEnrolled() {
  const { address } = useAccount();
  const { data } = useRead<boolean>("loan", "isPqcEnrolled", [address ?? LOAN]);
  return !!address && data === true;
}

function AmountInput({
  label,
  hint,
  value,
  onChange,
  suffix = "OBS",
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <div className="relative">
        <input
          className="input pr-14"
          value={value}
          onChange={(e) => onChange(normalizeAmountInput(e.target.value))}
          placeholder="0.0"
          inputMode="decimal"
        />
        <span className="absolute right-3 top-2.5 text-xs text-ink-400">{suffix}</span>
      </div>
    </Field>
  );
}

function StakePanel() {
  const { address } = useAccount();
  const signer = useLoanSigner();
  const enrolled = useEnrolled();
  const [amount, setAmount] = useState("");
  const wei = parseAmount(amount);
  const badAmount = invalidAmount(amount);
  const action = useAction();
  const [busy, setBusy] = useState(false);
  const [signError, setSignError] = useState<string | undefined>();
  const { data: sharesQuote } = useRead<bigint>("loan", "convertToShares", [wei], {
    enabled: wei > 0n,
    staleTime: 3_000,
  });
  const { data: minStake } = useRead<bigint>("loan", "MIN_STAKE");
  const { data: balanceData, isError: balanceError } = useRead<bigint>(
    "obs",
    "balanceOf",
    [address ?? OBS],
    { enabled: !!address },
  );
  const balance = typeof balanceData === "bigint" ? balanceData : undefined;
  const overBalance = balance !== undefined && wei > balance;
  const belowMin = wei > 0n && minStake !== undefined && minStake !== null && wei < (minStake as bigint);

  const stake = async () => {
    if (!wei || busy) return;
    setBusy(true);
    try {
      const { nextPkHash, sig } = await signer("stake", wei, 0n);
      await action.write({ contract: "loan", fn: "stake", args: [wei, nextPkHash, sig] });
    } catch (e) {
      setSignError(String((e as Error)?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-ok">earn · stake OBS</span>}>Stake OBS — earn from borrowers</SectionTitle>
      <p className="mb-4 text-sm leading-6 text-ink-400">
        Deposit OBS into the pool and receive shares. Interest paid by borrowers (net of the
        reserve fee) accrues to stakers. Minimum stake{" "}
        <span className="mono text-ink-200">{fmt(minStake as bigint, 18, 4)} OBS</span>.
      </p>
      <div className="space-y-3">
        <AmountInput
          label="Amount to stake"
          hint={balance !== undefined ? `balance ${fmt(balance, 18, 4)}` : address ? "reading balance…" : "connect wallet"}
          value={amount}
          onChange={setAmount}
        />
        <div className="flex gap-2">
          <button
            className="btn btn-ghost btn-sm"
            disabled={balance === undefined}
            onClick={() => balance !== undefined && setAmount(formatUnits(balance, 18))}
          >
            MAX
          </button>
        </div>
        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <Row k="Shares you would receive" v={fmt(sharesQuote, 18, 4)} />
          <Row k="Minimum stake" v={`${fmt(minStake as bigint, 18, 4)} OBS`} />
        </div>
        {badAmount && <p className="text-xs text-red-300">invalid amount</p>}
        {balanceError && <p className="text-xs text-red-300">Could not read your OBS balance.</p>}
        {overBalance && (
          <p className="text-xs text-amber-300">
            Amount exceeds your OBS balance ({fmt(balance, 18, 4)} OBS).
          </p>
        )}
        {belowMin && <p className="text-xs text-amber-300">Below the minimum stake for this pool.</p>}
        {!enrolled && <p className="text-xs text-amber-300">Enroll in PQC (card below) before staking.</p>}
        <ApproveObs amountWei={wei} disabled={!enrolled} />
        <button
          className="btn btn-primary w-full"
          disabled={!enrolled || !wei || belowMin || busy || action.isPending || overBalance || balance === undefined || badAmount}
          onClick={() => void stake().catch(() => undefined)}
        >
          {busy || action.isPending ? "Staking…" : "2 · Stake OBS"}
        </button>
      </div>
      {signError && <p className="mt-2 text-xs text-red-300">Signing failed: {signError}</p>}
      <ActionBanner {...action} onReset={action.reset} successText="OBS staked — shares minted" />
    </Card>
  );
}

function UnstakePanel() {
  const { address } = useAccount();
  const signer = useLoanSigner();
  const enrolled = useEnrolled();
  const [shares, setShares] = useState("");
  const wei = parseAmount(shares);
  const badAmount = invalidAmount(shares);
  const action = useAction();
  const [busy, setBusy] = useState(false);
  const [signError, setSignError] = useState<string | undefined>();
  const { data: myShares, isError: sharesError } = useRead<bigint>("loan", "shares", [address ?? LOAN], {
    enabled: !!address,
  });
  const { data: assetsQuote } = useRead<bigint>("loan", "convertToAssets", [wei], {
    enabled: wei > 0n,
    staleTime: 3_000,
  });

  const unstake = async () => {
    if (!wei || busy) return;
    setBusy(true);
    try {
      const { nextPkHash, sig } = await signer("unstake", wei, 0n);
      await action.write({ contract: "loan", fn: "unstake", args: [wei, nextPkHash, sig] });
    } catch (e) {
      setSignError(String((e as Error)?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <SectionTitle right={<span className="chip">withdraw</span>}>Unstake</SectionTitle>
      <div className="space-y-3">
        <AmountInput
          label="Shares to burn"
          hint={`you hold ${fmt(myShares, 18, 4)}`}
          value={shares}
          onChange={setShares}
          suffix="SH"
        />
        {badAmount && <p className="text-xs text-red-300">invalid amount</p>}
        {sharesError && <p className="text-xs text-red-300">Could not read your shares.</p>}
        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <Row k="You would receive" v={`${fmt(assetsQuote, 18, 4)} OBS`} />
          <Row k="Your shares" v={fmt(myShares, 18, 4)} />
        </div>
        <div className="flex gap-2">
          <button
            className="btn btn-ghost btn-sm"
            disabled={!myShares}
            onClick={() => typeof myShares === "bigint" && setShares(formatUnits(myShares, 18))}
          >
            Max
          </button>
        </div>
        {!enrolled && <p className="text-xs text-amber-300">Enroll in PQC before unstaking.</p>}
        <button
          className="btn btn-primary w-full"
          disabled={!enrolled || !wei || busy || action.isPending}
          onClick={() => void unstake()}
        >
          {busy || action.isPending ? "Unstaking…" : "Unstake shares"}
        </button>
      </div>
      {signError && <p className="mt-2 text-xs text-red-300">Signing failed: {signError}</p>}
      <ActionBanner {...action} onReset={action.reset} successText="Unstaked — OBS returned" />
    </Card>
  );
}

function BorrowPanel() {
  const { address } = useAccount();
  const signer = useLoanSigner();
  const enrolled = useEnrolled();
  const [amount, setAmount] = useState("");
  const [collateral, setCollateral] = useState("");
  const [term, setTerm] = useState(0);
  const amt = parseAmount(amount);
  const coll = parseAmount(collateral);
  const badAmount = invalidAmount(amount);
  const badCollateral = invalidAmount(collateral);
  const action = useAction();
  const [busy, setBusy] = useState(false);
  const [signError, setSignError] = useState<string | undefined>();

  const { data: score } = useRead<bigint>("loan", "creditScore", [address ?? LOAN], {
    enabled: !!address,
  });
  const { data: ceiling } = useRead<bigint>("loan", "scoreLtvCeiling", [address ?? LOAN], {
    enabled: !!address,
  });
  const { data: rate } = useRead<bigint>("loan", "annualRateFor", [score ?? 0n, term], {
    enabled: score !== undefined && score !== null,
    staleTime: 3_000,
  });
  const { data: termSecs } = useRead<bigint>("loan", "termSeconds", [term], { staleTime: 60_000 });
  const { data: elig } = useRead<unknown>(
    "loan",
    "loanEligibility",
    [address ?? LOAN, amt, coll],
    { enabled: !!address && amt > 0n && coll > 0n, staleTime: 3_000 },
  );
  // previewLoanGates has no recorded outputs: it reverts with the failing gate
  // (e.g. UtilizationTooHigh) and returns empty data when every gate passes.
  const gatesEnabled = !!address && (amt > 0n || coll > 0n);
  const {
    error: gatesError,
    isFetching: gatesFetching,
  } = useRead<unknown>("loan", "previewLoanGates", [address ?? LOAN, amt, coll], {
    enabled: gatesEnabled,
    staleTime: 3_000,
    retry: false,
  });
  const eligTuple = Array.isArray(elig) ? (elig as [boolean, string]) : undefined;
  const eligBlocked = eligTuple?.[0] === false;
  const ltv = coll > 0n && amt > 0n ? Number((amt * 10000n) / coll) / 100 : undefined;
  const maxAmt = ceiling && coll > 0n ? (coll * (ceiling as bigint)) / 10000n : undefined;

  const borrow = async () => {
    if (!amt || !coll || busy) return;
    setBusy(true);
    try {
      const { nextPkHash, sig } = await signer("requestLoan", amt, coll);
      await action.write({
        contract: "loan",
        fn: "requestLoan",
        args: [amt, coll, term, nextPkHash, sig],
      });
    } catch (e) {
      setSignError(String((e as Error)?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">borrow · over-collateralised</span>}>Take a loan</SectionTitle>
      <p className="mb-4 text-sm leading-6 text-ink-400">
        Lock OBS as collateral and borrow against your credit-score LTV ceiling. Your rate is
        read live from the contract for your score and term. Genesis score is 500; it rises
        with full repayments.
      </p>
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <AmountInput label="Amount to borrow" value={amount} onChange={setAmount} />
          <AmountInput label="Collateral (OBS)" value={collateral} onChange={setCollateral} />
        </div>
        {badAmount && <p className="text-xs text-red-300">invalid amount</p>}
        {badCollateral && <p className="text-xs text-red-300">invalid collateral amount</p>}
        <Field label="Term" hint={termSecs ? `locks collateral for ${Number(termSecs as bigint) / 86400} days` : undefined}>
          <select className="input" value={term} onChange={(e) => setTerm(Number(e.target.value))}>
            {TERM_LABELS.map((label, i) => (
              <option key={label} value={i}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <Row
            k="Your credit score"
            v={!address ? "Connect a wallet" : score !== undefined && score !== null ? String(score) : "—"}
          />
          <Row k="Your LTV ceiling" v={!address ? "Connect a wallet" : pct(ceiling as bigint)} />
          <Row k="Rate for this term" v={`${pct(rate as bigint)} / year`} />
          <Row k="Loan-to-value" v={ltv !== undefined ? `${ltv.toFixed(2)}%` : "—"} />
          <Row k="Max borrow at ceiling" v={maxAmt ? `${fmt(maxAmt, 18, 4)} OBS` : "—"} />
          <Row
            k="Contract eligibility"
            v={
              eligTuple ? (
                eligTuple[0] ? (
                  <span className="text-emerald-300">Eligible</span>
                ) : (
                  <span className="text-amber-300">Blocked: {eligTuple[1]}</span>
                )
              ) : (
                "Enter amount + collateral"
              )
            }
          />
          <Row
            k="Gate preview"
            v={
              !address ? (
                "Connect a wallet"
              ) : !gatesEnabled ? (
                "Enter amount or collateral"
              ) : gatesError ? (
                <span className="text-amber-300">{describeGateError(gatesError)}</span>
              ) : gatesFetching ? (
                "checking…"
              ) : (
                // previewLoanGates has no recorded outputs, so a successful
                // (empty) return resolves undefined, never null.
                <span className="text-emerald-300">All gates pass</span>
              )
            }
          />
        </div>
        {!enrolled && <p className="text-xs text-amber-300">Enroll in PQC before borrowing.</p>}
        <ApproveObs amountWei={coll} disabled={!enrolled} />
        <button
          className="btn btn-violet w-full"
          disabled={
            !enrolled || !amt || !coll || busy || action.isPending ||
            badAmount || badCollateral ||
            eligBlocked || (maxAmt !== undefined && amt > maxAmt)
          }
          onClick={() => void borrow()}
        >
          {busy || action.isPending ? "Requesting…" : "2 · Request loan"}
        </button>
        {eligBlocked && (
          <p className="mt-2 text-xs text-red-300">Blocked by loanEligibility: {eligTuple?.[1] || "not eligible"}.</p>
        )}
        {maxAmt !== undefined && amt > maxAmt && (
          <p className="mt-2 text-xs text-amber-300">Amount exceeds your LTV ceiling ({fmt(maxAmt, 18, 2)} OBS for this collateral).</p>
        )}
      </div>
      {signError && <p className="mt-2 text-xs text-red-300">Signing failed: {signError}</p>}
      <ActionBanner {...action} onReset={action.reset} successText="Loan opened" />
    </Card>
  );
}

function RepayPanel() {
  const { address } = useAccount();
  const signer = useLoanSigner();
  const enrolled = useEnrolled();
  const [principal, setPrincipal] = useState("");
  const [interest, setInterest] = useState("");
  const pWei = parseAmount(principal);
  const iWei = parseAmount(interest);
  const badPrincipal = invalidAmount(principal);
  const badInterest = invalidAmount(interest);
  const repayAction = useAction();
  const interestAction = useAction();
  const [busy, setBusy] = useState(false);
  const [signError, setSignError] = useState<string | undefined>();

  const { data: debt, isError: debtError } = useRead<unknown>("loan", "debtOf", [address ?? LOAN], {
    enabled: !!address,
  });
  const debtTuple = Array.isArray(debt) ? (debt as [bigint, bigint]) : undefined;
  const [owedPrincipal, owedInterest] = debtTuple ?? [undefined, undefined];
  const principalOver = owedPrincipal !== undefined && pWei > owedPrincipal;
  const interestOver = owedInterest !== undefined && iWei > owedInterest;

  const doRepay = async () => {
    if (!pWei || busy) return;
    setBusy(true);
    try {
      const { nextPkHash, sig } = await signer("repay", pWei, 0n);
      await repayAction.write({ contract: "loan", fn: "repay", args: [pWei, nextPkHash, sig] });
    } catch (e) {
      setSignError(String((e as Error)?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  const doPayInterest = async () => {
    if (!iWei || busy) return;
    setBusy(true);
    try {
      const { nextPkHash, sig } = await signer("payInterest", iWei, 0n);
      await interestAction.write({ contract: "loan", fn: "payInterest", args: [iWei, nextPkHash, sig] });
    } catch (e) {
      setSignError(String((e as Error)?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-ok">repay</span>}>Repay principal &amp; interest</SectionTitle>
      <div className="space-y-4">
        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <Row k="Principal owed" v={address ? `${fmt(owedPrincipal, 18, 4)} OBS` : "Connect a wallet"} />
          <Row k="Interest owed" v={address ? `${fmt(owedInterest, 18, 4)} OBS` : "Connect a wallet"} />
        </div>
        <div className="space-y-2">
          <AmountInput label="Principal to repay" value={principal} onChange={setPrincipal} />
          {badPrincipal && <p className="text-xs text-red-300">invalid amount</p>}
          {owedPrincipal !== undefined && owedPrincipal > 0n && (
            <button className="btn btn-ghost btn-sm" onClick={() => setPrincipal(formatUnits(owedPrincipal, 18))}>
              MAX principal
            </button>
          )}
          {principalOver && (
            <p className="text-xs text-amber-300">
              Exceeds the principal owed ({fmt(owedPrincipal, 18, 4)} OBS).
            </p>
          )}
          {debtError && <p className="text-xs text-red-300">Could not read your debt.</p>}
          {!enrolled && <p className="text-xs text-amber-300">Enroll in PQC before repaying.</p>}
          <ApproveObs amountWei={pWei} disabled={!enrolled} />
          <button className="btn btn-primary w-full" disabled={!enrolled || !pWei || badPrincipal || principalOver || busy || repayAction.isPending} onClick={() => void doRepay()}>
            {busy || repayAction.isPending ? "Repaying…" : "Repay principal"}
          </button>
          {signError && <p className="mt-2 text-xs text-red-300">Signing failed: {signError}</p>}
          <ActionBanner {...repayAction} onReset={repayAction.reset} successText="Principal repaid" />
        </div>
        <div className="space-y-2 border-t border-ink-800 pt-4">
          <AmountInput label="Interest to pay now" value={interest} onChange={setInterest} />
          {badInterest && <p className="text-xs text-red-300">invalid amount</p>}
          {owedInterest !== undefined && owedInterest > 0n && (
            <button className="btn btn-ghost btn-sm" onClick={() => setInterest(formatUnits(owedInterest, 18))}>
              MAX interest
            </button>
          )}
          {interestOver && (
            <p className="text-xs text-amber-300">
              Exceeds the interest owed ({fmt(owedInterest, 18, 4)} OBS).
            </p>
          )}
          {!enrolled && <p className="text-xs text-amber-300">Enroll in PQC before paying interest.</p>}
          <ApproveObs amountWei={iWei} disabled={!enrolled} />
          <button className="btn btn-ghost w-full" disabled={!enrolled || !iWei || badInterest || interestOver || busy || interestAction.isPending} onClick={() => void doPayInterest()}>
            {busy || interestAction.isPending ? "Paying…" : "Pay interest"}
          </button>
          <ActionBanner {...interestAction} onReset={interestAction.reset} successText="Interest paid" />
        </div>
        <p className="text-xs leading-5 text-ink-500">
          Fully repaying a loan earns credit score. Interest accrues over time — use
          “Accrue interest” in Risk tools if the on-chain figure looks stale.
        </p>
      </div>
    </Card>
  );
}

function PositionCard() {
  const { address } = useAccount();
  const who = address ?? LOAN;
  const { data, error: positionError } = useReadMany(
    "loan",
    [
      { fn: "creditScore", args: [who] },
      { fn: "onChainScore", args: [who] },
      { fn: "scoreLtvCeiling", args: [who] },
      { fn: "shares", args: [who] },
      { fn: "balanceOfAssets", args: [who] },
      { fn: "debtOf", args: [who] },
      { fn: "loans", args: [who] },
      { fn: "isLiquidatable", args: [who] },
      { fn: "earnedScore", args: [who] },
      { fn: "fullRepayments", args: [who] },
    ],
    // Every read here is "your" position: without a wallet the placeholder
    // address would be shown as the visitor's.
    { enabled: !!address },
  );
  const debt = Array.isArray(data?.debtOf) ? (data.debtOf as [bigint, bigint]) : undefined;
  const loan = Array.isArray(data?.loans) ? (data.loans as unknown[]) : undefined;
  const liq = Array.isArray(data?.isLiquidatable) ? (data.isLiquidatable as [boolean, string]) : undefined;
  const hasLoan = loan ? (loan[0] as bigint) > 0n || (loan[9] as bigint) > 0n : false;
  return (
    <Card>
      <SectionTitle right={<span className="chip">your position</span>}>Your position</SectionTitle>
      {!address ? (
        <p className="text-sm leading-6 text-ink-400">Connect a wallet to see your position.</p>
      ) : (
        <>
          <Row k="Credit score" v={data?.creditScore !== undefined ? String(data.creditScore) : "—"} />
          <Row k="On-chain score" v={data?.onChainScore !== undefined ? String(data.onChainScore) : "—"} />
          <Row k="Earned score / full repayments" v={`${data?.earnedScore ?? "—"} / ${data?.fullRepayments ?? "—"}`} />
          <Row k="LTV ceiling" v={pct(data?.scoreLtvCeiling as bigint)} />
          <Row k="Staking shares" v={`${fmt(data?.shares as bigint, 18, 4)} SH`} />
          <Row k="Staked assets" v={`${fmt(data?.balanceOfAssets as bigint, 18, 4)} OBS`} />
          <Row k="Debt (principal + interest)" v={debt ? `${fmt(debt[0], 18, 4)} + ${fmt(debt[1], 18, 4)} OBS` : "—"} />
          {hasLoan && loan && (
            <>
              <Row k="Collateral locked" v={`${fmt(loan[1] as bigint, 18, 4)} OBS`} />
              <Row k="Loan rate" v={`${pct(loan[6] as bigint)} / year`} />
              <Row k="Origination LTV" v={pct(loan[7] as bigint)} />
              <Row k="Maturity" v={dateOf(loan[5] as bigint)} />
              <Row k="Term" v={TERM_LABELS[Number(loan[10])] ?? String(loan[10])} />
              <Row k="Top-tier loan" v={loan[11] ? "Yes" : "No"} />
            </>
          )}
          <Row
            k="Liquidatable"
            v={liq ? (liq[0] ? <span className="text-red-300">Yes — {liq[1]}</span> : <span className="text-emerald-300">No</span>) : "—"}
          />
          {positionError && (
            <p className="mt-2 text-xs text-red-300">
              Could not read your position: {positionError.message.split("\n")[0]}
            </p>
          )}
        </>
      )}
    </Card>
  );
}

function RiskCard() {
  const { data, error } = useReadMany("loan", [
    { fn: "insuranceReserve" },
    { fn: "accruedReserve" },
    { fn: "totalCollateralHeld" },
    { fn: "totalPrincipalOut" },
    { fn: "totalUnsecuredOut" },
    { fn: "MIN_STAKE" },
    { fn: "MIN_ANNUAL_RATE_BPS" },
    { fn: "MAX_ANNUAL_RATE_BPS" },
    { fn: "MAX_UTILIZATION_BPS" },
    { fn: "GRACE_PERIOD" },
    { fn: "solvency" },
  ]);
  const solv = Array.isArray(data?.solvency) ? (data.solvency as bigint[]) : undefined;
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-warn">risk</span>}>Pool risk &amp; reserves</SectionTitle>
      <Row k="Insurance reserve" v={`${fmt(data?.insuranceReserve as bigint, 18, 4)} OBS`} />
      <Row k="Accrued reserve" v={`${fmt(data?.accruedReserve as bigint, 18, 4)} OBS`} />
      <Row k="Collateral held (all loans)" v={`${fmt(data?.totalCollateralHeld as bigint, 18, 4)} OBS`} />
      <Row k="Principal out (all loans)" v={`${fmt(data?.totalPrincipalOut as bigint, 18, 4)} OBS`} />
      <Row k="Unsecured out" v={`${fmt(data?.totalUnsecuredOut as bigint, 18, 4)} OBS`} />
      <Row k="Rate floor / ceiling" v={`${pct(data?.MIN_ANNUAL_RATE_BPS as bigint)} – ${pct(data?.MAX_ANNUAL_RATE_BPS as bigint)}`} />
      <Row k="Max utilization" v={pct(data?.MAX_UTILIZATION_BPS as bigint)} />
      <Row k="Grace period" v={data?.GRACE_PERIOD ? `${Number(data.GRACE_PERIOD as bigint) / 86400}d` : "—"} />
      {solv && (
        <>
          <Row k="Solvency · cash" v={`${fmt(solv[0], 18, 4)} OBS`} />
          <Row k="Solvency · collateral owed" v={`${fmt(solv[1], 18, 4)} OBS`} />
          <Row k="Solvency · reserve owed" v={`${fmt(solv[2], 18, 4)} OBS`} />
          <Row k="Solvency · lent out" v={`${fmt(solv[3], 18, 4)} OBS`} />
        </>
      )}
      {error && (
        <p className="mt-2 text-xs text-red-300">
          Could not read pool risk state: {error.message.split("\n")[0]}
        </p>
      )}
    </Card>
  );
}

function MarketOps() {
  const { address } = useAccount();
  const [target, setTarget] = useState("");
  const action = useAction();
  const valid = /^0x[0-9a-fA-F]{40}$/.test(target);
  // A non-empty but invalid target must NOT fall back to your wallet:
  // "Liquidate account" would otherwise liquidate yourself.
  const who = valid ? target : target ? undefined : address;
  return (
    <Card>
      <SectionTitle right={<span className="chip">permissionless</span>}>Risk tools</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Accrue interest for any account, or liquidate an account that fails its live LTV
        requirement (the liquidator bounty is paid by the contract).
      </p>
      <div className="mt-4 space-y-3">
        <Field label="Account" hint="defaults to your wallet">
          <input className="input" value={target} onChange={(e) => setTarget(e.target.value.trim())} placeholder={address ?? "0x…"} spellCheck={false} autoCapitalize="none" autoCorrect="off" />
        </Field>
        {target && !valid && (
          <p className="text-xs text-red-300">That is not a valid address (0x + 40 hex chars) — actions are disabled.</p>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <button className="btn btn-ghost" disabled={!who || action.isPending} onClick={() => void action.write({ contract: "loan", fn: "accrue", args: [who] })}>
            Accrue interest
          </button>
          <button
            className="btn btn-danger"
            disabled={!who || action.isPending}
            onClick={() => {
              if (!who) return;
              if (!window.confirm(`Liquidate account ${who}?\n\nThis is irreversible and pays the liquidation bounty from that account's collateral. Double-check the address.`)) return;
              void action.write({ contract: "loan", fn: "liquidate", args: [who] });
            }}
          >
            Liquidate account
          </button>
        </div>
      </div>
      <ActionBanner {...action} onReset={action.reset} />
    </Card>
  );
}

export default function LoansPage() {
  const { data, isLoading, error } = useReadMany("loan", [
    { fn: "totalPoolAssets" },
    { fn: "availableLiquidity" },
    { fn: "totalShares" },
    { fn: "totalPrincipalOut" },
    { fn: "utilizationBps" },
    { fn: "stakerAprBps" },
  ]);
  const apr = Array.isArray(data?.stakerAprBps) ? (data.stakerAprBps as bigint[]) : undefined;
  const util = data?.utilizationBps as bigint | undefined;
  const utilPct = util !== undefined ? Math.min(100, Number(util) / 100) : 0;

  return (
    <div>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            <ObsTokenImage size={44} />
            OBS lending market
            <span className="chip chip-ok">Live pool</span>
          </span>
        }
        subtitle="Stake OBS to earn borrower interest, or lock OBS collateral and borrow against your credit-score LTV ceiling. Every value-moving action is WOTS+ signed in your browser and gas-simulated before your wallet signs."
        right={<LinkPill href="/console?contract=loan">Raw loan console</LinkPill>}
      />

      <div className="mb-5 overflow-hidden rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/10 via-ink-900/70 to-violet-500/10 p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="label text-sky-300">How it works</div>
            <h2 className="mt-1 text-xl font-bold text-ink-50">1 · Enroll in PQC &nbsp;→&nbsp; 2 · Approve OBS &nbsp;→&nbsp; 3 · Stake, borrow or repay</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-300">
              Stakers earn the net APR; borrowers pay a score-based rate (50% at genesis score
              500, down to 2% at 850) and build credit with each full repayment.
            </p>
          </div>
          <span className="chip mono shrink-0">loan {shortAddr(LOAN, 6)}</span>
        </div>
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-ink-400">
            <span>Pool utilization</span>
            <span className="mono text-ink-100">{pct(util)}</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-400 transition-all"
              style={{ width: `${utilPct}%` }}
            />
          </div>
        </div>
      </div>

      <StatGrid>
        <Stat label="Pool assets (OBS)" value={fmt(data?.totalPoolAssets as bigint, 18, 2)} sub="All staked OBS" tone="ok" />
        <Stat label="Available liquidity" value={fmt(data?.availableLiquidity as bigint, 18, 2)} sub="Borrowable now" tone="violet" />
        <Stat label="Staker APR (net)" value={apr ? `${pct(apr[1])}` : "—"} sub={apr ? `gross ${pct(apr[0])}` : "No loans yet"} tone="warn" />
        <Stat label="Principal out" value={fmt(data?.totalPrincipalOut as bigint, 18, 2)} sub="Borrowed across pool" />
      </StatGrid>

      {/* Enrollment first: every panel below is gated on it, so a first-time
          visitor must meet the enroll button before the disabled panels. */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <PqcCard />
        <PositionCard />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <StakePanel />
        <UnstakePanel />
        <BorrowPanel />
        <RepayPanel />
        <RiskCard />
        <MarketOps />
      </div>

      {isLoading && <div className="mt-4 text-xs text-ink-500">Reading pool state from Arbitrum…</div>}
      {error && (
        <div className="mt-4 text-xs text-red-300">
          Could not read pool state: {error.message.split("\n")[0]}
        </div>
      )}
      <div className="mt-6 rounded-xl border border-ink-700/70 bg-ink-900/50 p-4 text-xs leading-5 text-ink-400">
        Signing note: the deployed design derives each WOTS+ key deterministically from the
        public wallet address, and the contract checks the signature against your enrolled
        key commitment. The signature must match the current key in that chain, but because
        the chain is derived from the public address it does not prove secret-key possession
        on its own and is not independent quantum-resistant protection: it is an
        attestation/consistency check layered on top of your wallet signature. Treat
        enrollment as the permanent opt-in it is. Every write is simulated first — if a
        signature or gate fails, the transaction is blocked before your wallet is asked to send.
      </div>
    </div>
  );
}
