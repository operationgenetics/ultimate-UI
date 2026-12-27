"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { encodeFunctionData, formatUnits, parseAbi, parseUnits } from "viem";
import { useReadContract } from "wagmi";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { ActionBanner, Card, Field, PageHeader, Row, SectionTitle, Stat, StatGrid, Tabs } from "@/components/ui";
import { CONTRACTS, OBS_IMAGE_CID, OBS_IMAGE_URL } from "@/lib/contracts";
import { isReadCallError, useAction, useRead, useReadMany } from "@/lib/hooks";
import { fmt, normalizeAmountInput, shortAddr } from "@/lib/format";
import { ARB_DAI, erc20Abi } from "@/lib/external";
import { PqcConsent } from "@/components/pqc-consent";

/** Placeholder for "no wallet": never a contract or a real holder. */
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;

function parseAmount(value: string, decimals = 18) {
  try {
    return value.trim() ? parseUnits(value, decimals) : 0n;
  } catch {
    return 0n;
  }
}

/** True when a non-empty input cannot be parsed as an 18-decimals amount. */
function invalidAmount(value: string) {
  if (!value.trim()) return false;
  try {
    parseUnits(value, 18);
    return false;
  } catch {
    return true;
  }
}

/**
 * quoteExit() actually returns two ABI words: a flag that is true when the
 * payout is zero, and the DAI payout itself. The recovered ABI only recorded
 * the first word as `bool`, so read it with the real shape here.
 */
const exitQuoteAbi = parseAbi([
  "function quoteExit(uint256) view returns (bool zeroPayout, uint256 daiOut)",
]);

/** Percent input -> basis points, clamped to the 0–50% guard range. */
const toSlippageBps = (v: string) =>
  BigInt(Math.round(Math.min(50, Math.max(0, Number(v) || 0)) * 100));

const invalidSlippage = (v: string) =>
  v.trim() !== "" && !(Number(v) >= 0 && Number(v) <= 50);

function TokenBalances() {
  const { address } = useAccount();
  const { data: obs, isError: obsError } = useRead<bigint>("obs", "balanceOf", [address ?? NO_WALLET], {
    enabled: !!address,
  });
  const dai = useReadContract({
    address: ARB_DAI,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    // Disconnected: undefined args make viem throw an ABI encoding error.
    query: { enabled: !!address },
  });
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Your OBS" value={address ? fmt(obs, 18, 4) : "Connect a wallet"} sub={address ? shortAddr(address) : "Wallet-scoped read"} tone="ok" />
        <Stat label="Your DAI" value={address ? fmt(dai.data as bigint | undefined, 18, 4) : "Connect a wallet"} sub="Arbitrum DAI" tone="violet" />
      </div>
      {(obsError || dai.isError) && (
        <p className="mt-2 text-xs text-red-300">Could not read your token balances.</p>
      )}
    </>
  );
}

function BuyPanel() {
  const { address } = useAccount();
  const [amount, setAmount] = useState("");
  const [slippage, setSlippage] = useState("1");
  const tokens = parseAmount(amount);
  const badAmount = invalidAmount(amount);
  const badSlippage = invalidSlippage(slippage);
  const {
    data: cost,
    isFetching: quoteLoading,
    isError: quoteError,
  } = useRead<bigint>(
    "obs",
    "getCostForTokens",
    [tokens],
    { enabled: tokens > 0n, staleTime: 3_000 },
  );
  const {
    data: allowance,
    isError: allowanceError,
  } = useReadContract({
    address: ARB_DAI,
    abi: erc20Abi,
    functionName: "allowance",
    args: address ? [address, CONTRACTS.obs.address] : undefined,
    // Disconnected: undefined args make viem throw an ABI encoding error.
    query: { enabled: !!address },
  });
  const {
    data: daiBalanceData,
    isError: daiError,
    isLoading: daiLoading,
  } = useReadContract({
    address: ARB_DAI,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });
  const daiBalance = typeof daiBalanceData === "bigint" ? daiBalanceData : undefined;
  const approve = useAction();
  const buy = useAction();
  const maxDai = useMemo(() => {
    if (!cost) return 0n;
    return (cost * (10000n + toSlippageBps(slippage))) / 10000n;
  }, [cost, slippage]);
  const insufficientDai = maxDai > 0n && daiBalance !== undefined && maxDai > daiBalance;
  const needsApproval = !allowance || allowance < maxDai;

  const approveDai = async () => {
    if (!maxDai || insufficientDai) return;
    await approve.write({
      contract: "obs",
      fn: "approve",
      to: ARB_DAI,
      data: encodeFunctionData({
        abi: erc20Abi,
        functionName: "approve",
        args: [CONTRACTS.obs.address, maxDai],
      }),
    });
    // The allowance read is invalidated automatically when the receipt confirms.
  };

  const buyObs = async () => {
    if (!tokens || !maxDai) return;
    // 0x78c01a9a is the recovered selector for buyWithDAI(uint256,uint256).
    // Unresolved selectors always ask first, naming selector, args and target.
    if (
      !window.confirm(
        `Call selector 0x78c01a9a (inferred: buy OBS with DAI) on ${CONTRACTS.obs.address}\n\nargs: OBS amount=${tokens}, max DAI cost=${maxDai}\n\nIts semantics were recovered from bytecode, not verified source. Continue?`,
      )
    ) {
      return;
    }
    await buy.write({
      contract: "obs",
      fn: "Unresolved_78c01a9a",
      args: [tokens, maxDai],
    });
  };

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-ok">DAI → OBS</span>}>Buy OBS</SectionTitle>
      <p className="mb-5 text-sm leading-5 text-ink-400">
        Preview the curve cost, approve canonical Arbitrum DAI, then submit the buy with a
        max-cost guard. Both steps are wallet transactions.
      </p>
      <div className="space-y-4">
        <Field label="OBS amount" hint="18 decimals">
          <div className="relative">
            <input className="input pr-16" value={amount} onChange={(e) => setAmount(normalizeAmountInput(e.target.value))} placeholder="1000" inputMode="decimal" />
            <span className="absolute right-3 top-2.5 text-xs text-ink-400">OBS</span>
          </div>
        </Field>
        {badAmount && <p className="text-xs text-red-300">invalid amount</p>}
        <Field label="Slippage guard" hint="max buy cost">
          <div className="relative">
            <input className="input pr-10" value={slippage} onChange={(e) => setSlippage(normalizeAmountInput(e.target.value))} placeholder="1" inputMode="decimal" />
            <span className="absolute right-3 top-2.5 text-xs text-ink-400">%</span>
          </div>
        </Field>
        {badSlippage && <p className="text-xs text-red-300">slippage must be between 0 and 50%</p>}
        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <Row k="Curve quote" v={quoteLoading ? "quoting…" : tokens > 0n ? `${fmt(cost, 18, 8)} DAI` : "Enter an OBS amount"} />
          <Row k="Max spend" v={`${fmt(maxDai, 18, 8)} DAI`} />
          <Row k="DAI allowance" v={address ? fmt(allowance, 18, 4) : "Connect a wallet"} />
          <Row k="Your DAI" v={!address ? "Connect a wallet" : daiLoading ? "reading…" : fmt(daiBalance, 18, 4)} />
        </div>
        {quoteError && <p className="text-xs text-red-300">Could not quote the curve cost.</p>}
        {allowanceError && <p className="text-xs text-red-300">Could not read your DAI allowance.</p>}
        {daiError && <p className="text-xs text-red-300">Could not read your DAI balance.</p>}
        {insufficientDai && (
          <p className="text-xs text-amber-300">
            insufficient DAI (need {fmt(maxDai, 18, 4)}, have {fmt(daiBalance, 18, 4)})
          </p>
        )}
        {!address && <p className="text-xs text-ink-500">Connect a wallet to buy OBS.</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            className="btn btn-ghost w-full"
            disabled={
              !maxDai || approve.isPending || badSlippage || !address ||
              daiBalance === undefined || insufficientDai
            }
            onClick={approveDai}
          >
            {approve.isPending ? "Approving…" : needsApproval ? "1 · Approve DAI" : "✓ DAI approved"}
          </button>
          <button
            className="btn btn-primary w-full"
            disabled={
              needsApproval || !tokens || buy.isPending || badAmount || badSlippage ||
              !address || daiBalance === undefined || insufficientDai
            }
            onClick={buyObs}
          >
            {buy.isPending ? "Buying…" : "2 · Buy OBS"}
          </button>
        </div>
      </div>
      <PqcConsent contract="obs" action="buy" arg1={tokens} arg2={maxDai} label="Sign buy consent (PQC)" />
      <ActionBanner {...approve} onReset={approve.reset} successText="DAI allowance updated" />
      <ActionBanner {...buy} onReset={buy.reset} successText="OBS purchased" />
      <div className="mt-4 text-xs leading-5 text-ink-500">
        Contract: <span className="mono break-all">{CONTRACTS.obs.address}</span>
        <br />DAI: <span className="mono break-all">{ARB_DAI}</span>
      </div>
    </Card>
  );
}

function ExitPanel() {
  const { address } = useAccount();
  const [amount, setAmount] = useState("");
  const [slippage, setSlippage] = useState("1");
  const tokens = parseAmount(amount);
  const badAmount = invalidAmount(amount);
  const badSlippage = invalidSlippage(slippage);
  const {
    data: balanceData,
    isError: balanceError,
  } = useRead<bigint>("obs", "balanceOf", [address ?? NO_WALLET], { enabled: !!address });
  const balance = typeof balanceData === "bigint" ? balanceData : undefined;
  const overBalance = balance !== undefined && tokens > balance;
  const {
    data: quote,
    isError: quoteError,
    isFetching: quoteLoading,
  } = useReadContract({
    address: CONTRACTS.obs.address,
    abi: exitQuoteAbi,
    functionName: "quoteExit",
    args: tokens > 0n ? [tokens] : undefined,
    // No amount yet: undefined args would throw an ABI encoding error.
    query: { enabled: tokens > 0n },
  });
  const quoteTuple = Array.isArray(quote) ? (quote as readonly [boolean, bigint]) : undefined;
  const zeroPayout = quoteTuple?.[0] === true;
  const daiOut = quoteTuple?.[1];
  const minOut =
    daiOut !== undefined ? (daiOut * (10000n - toSlippageBps(slippage))) / 10000n : undefined;
  const action = useAction();

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-warn">OBS → DAI</span>}>Exit OBS</SectionTitle>
      <p className="mb-5 text-sm leading-5 text-ink-400">
        Burn OBS and receive DAI from the curve reserve. The contract checks your balance
        and calculates the payout at execution time.
      </p>
      <div className="space-y-4">
        <Field label="OBS amount" hint={address ? `balance ${fmt(balance, 18, 4)}` : "connect wallet"}>
          <div className="relative">
            <input className="input pr-16" value={amount} onChange={(e) => setAmount(normalizeAmountInput(e.target.value))} placeholder="100" inputMode="decimal" />
            <span className="absolute right-3 top-2.5 text-xs text-ink-400">OBS</span>
          </div>
        </Field>
        <div className="flex gap-2">
          <button
            className="btn btn-ghost btn-sm"
            disabled={balance === undefined}
            onClick={() => balance !== undefined && setAmount(formatUnits(balance, 18))}
          >
            MAX
          </button>
        </div>
        {badAmount && <p className="text-xs text-red-300">invalid amount</p>}
        <Field label="Slippage guard" hint="minimum DAI out">
          <div className="relative">
            <input className="input pr-10" value={slippage} onChange={(e) => setSlippage(normalizeAmountInput(e.target.value))} placeholder="1" inputMode="decimal" />
            <span className="absolute right-3 top-2.5 text-xs text-ink-400">%</span>
          </div>
        </Field>
        {badSlippage && <p className="text-xs text-red-300">slippage must be between 0 and 50%</p>}
        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <Row
            k="Estimated DAI out (quoteExit)"
            v={quoteLoading ? "quoting…" : daiOut !== undefined ? `${fmt(daiOut, 18, 8)} DAI` : "Enter an amount"}
          />
          <Row k="Minimum DAI out" v={minOut !== undefined ? `${fmt(minOut, 18, 8)} DAI` : "Enter an amount"} />
          <Row
            k="Quote status"
            v={
              zeroPayout ? (
                <span className="text-amber-300">zero payout for this amount</span>
              ) : daiOut !== undefined ? (
                <span className="text-emerald-300">ok</span>
              ) : (
                "Enter an amount"
              )
            }
          />
        </div>
        {balanceError && <p className="text-xs text-red-300">Could not read your OBS balance.</p>}
        {quoteError && <p className="text-xs text-red-300">Could not quote the exit payout.</p>}
        {overBalance && (
          <p className="text-xs text-amber-300">
            insufficient OBS (balance {fmt(balance, 18, 4)})
          </p>
        )}
        <button
          className="btn btn-danger w-full"
          disabled={
            !tokens || badAmount || badSlippage || balance === undefined || overBalance ||
            zeroPayout || minOut === undefined || action.isPending
          }
          onClick={() => {
            const minDaiOut = minOut ?? 0n;
            // Unresolved selector: confirm with the exact selector, args and
            // target before the wallet is asked to sign anything.
            if (
              !window.confirm(
                `Call selector 0xf6eaa120 (inferred: exit OBS for DAI) on ${CONTRACTS.obs.address}\n\nargs: OBS amount=${tokens}, min DAI out=${minDaiOut}\n\nIts semantics were recovered from bytecode, not verified source. Continue?`,
              )
            ) {
              return;
            }
            void action.write({
              contract: "obs",
              fn: "Unresolved_f6eaa120",
              args: [tokens, minDaiOut],
            });
          }}
        >
          {action.isPending ? "Exiting…" : "Exit to DAI"}
        </button>
        <p className="text-xs leading-5 text-ink-500">
          The recovered exit entry point <span className="mono">0xf6eaa120</span> takes
          (OBS amount, minimum DAI out). The second argument is a slippage guard, not a
          quote: the payout is fixed by the curve at execution time, and the transaction
          reverts if it would pay less than the minimum. The estimate above comes from the
          read-only <span className="mono">quoteExit()</span>.
        </p>
      </div>
      <PqcConsent contract="obs" action="exit" arg1={tokens} arg2={minOut ?? 0n} label="Sign exit consent (PQC)" />
      <ActionBanner {...action} onReset={action.reset} successText="OBS exited and burned" />
    </Card>
  );
}

function GovernancePanel() {
  const { address } = useAccount();
  const [delegate, setDelegate] = useState("");
  const { data, error } = useReadMany(
    "obs",
    [
      { fn: "delegates", args: [address ?? NO_WALLET] },
      { fn: "getVotes", args: [address ?? NO_WALLET] },
      { fn: "nonces", args: [address ?? NO_WALLET] },
    ],
    // These are all wallet-scoped: never read (or show) the placeholder's data.
    { enabled: !!address, allowFailure: true },
  );
  const action = useAction();
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">ERC-20 Votes</span>}>Governance identity</SectionTitle>
      <p className="mb-4 text-sm leading-5 text-ink-400">
        Delegate OBS voting power to yourself or another address. Delegation is on-chain and
        enables the DAO interfaces to read your historical vote weight.
      </p>
      <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
        <Row k="Current delegate" v={address ? <span title={String(data?.delegates ?? "")}>{shortAddr(String(data?.delegates ?? ""), 6)}</span> : "Connect a wallet"} />
        <Row k="Current votes" v={address ? `${fmt(data?.getVotes as bigint, 18, 4)} OBS` : "Connect a wallet"} />
        <Row k="Permit nonce" v={address ? String(data?.nonces ?? "—") : "Connect a wallet"} />
      </div>
      <div className="mt-4">
        <Field label="Delegate address" hint="0x…">
          <input className="input" value={delegate} onChange={(e) => setDelegate(e.target.value)} placeholder={address ?? "0x0000…"} spellCheck={false} autoCapitalize="none" autoCorrect="off" />
        </Field>
        <button
          className="btn btn-violet mt-3 w-full"
          disabled={!/^0x[0-9a-fA-F]{40}$/.test(delegate) || action.isPending}
          onClick={() => void action.write({ contract: "obs", fn: "delegate", args: [delegate] })}
        >
          {action.isPending ? "Delegating…" : "Delegate votes"}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-xs text-red-300">
          Could not read governance state: {error.message.split("\n")[0]}
        </p>
      )}
      <ActionBanner {...action} onReset={action.reset} successText="Voting power delegated" />
    </Card>
  );
}

export default function TokenPage() {
  const { data, isLoading, error } = useReadMany("obs", [
    { fn: "name" },
    { fn: "symbol" },
    { fn: "decimals" },
    { fn: "totalSupply" },
    { fn: "MAX_SUPPLY" },
    { fn: "remainingMintable" },
    { fn: "currentPrice" },
    { fn: "daiReserve" },
    { fn: "totalMinted" },
    { fn: "totalExited" },
    { fn: "totalBurned" },
    { fn: "BASE_PRICE" },
    { fn: "SLOPE" },
    { fn: "WOTS_VERIFIER" },
    { fn: "pqVerifier" },
  ], { allowFailure: true });
  const [tab, setTab] = useState("trade");

  return (
    <div>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <span className="relative inline-block h-8 w-8 shrink-0 overflow-hidden rounded-full border border-ink-700">
              <Image src={OBS_IMAGE_URL} alt="OBS token artwork" fill sizes="32px" className="object-cover" unoptimized />
            </span>
            OBS token terminal
          </span>
        }
        subtitle="Obscura is the ecosystem asset: a capped ERC-20 with DAI bonding-curve minting, exits, permit approvals and delegated voting."
        right={
          <a className="btn btn-ghost btn-sm" href={`https://arbiscan.io/address/${CONTRACTS.obs.address}`} target="_blank" rel="noreferrer">
            View contract ↗
          </a>
        }
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs tabs={[{ id: "trade", label: "Trade" }, { id: "governance", label: "Delegation" }, { id: "contract", label: "Contract facts" }]} active={tab} onChange={setTab} />
        <span className="chip chip-ok">Arbitrum One · 42161</span>
      </div>

      <StatGrid>
        <Stat label="Total supply" value={fmt(data?.totalSupply as bigint, 18, 2)} sub={`${data?.symbol ?? "OBS"}`} tone="ok" />
        <Stat label="Current price" value={isReadCallError(data?.currentPrice) ? "unavailable" : `${fmt(data?.currentPrice as bigint, 18, 8)} DAI`} sub="Live curve read" tone="violet" />
        <Stat label="DAI reserve" value={fmt(data?.daiReserve as bigint, 18, 2)} sub="Liquidity backing" tone="warn" />
        <Stat label="Remaining mintable" value={fmt(data?.remainingMintable as bigint, 18, 2)} sub={`cap ${fmt(data?.MAX_SUPPLY as bigint, 18, 0)}`} />
      </StatGrid>

      <div className="mt-5">
        <TokenBalances />
      </div>

      {tab === "trade" && (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <BuyPanel />
          <ExitPanel />
        </div>
      )}
      {tab === "governance" && (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <GovernancePanel />
          <Card>
            <SectionTitle>Why delegation matters</SectionTitle>
            <p className="text-sm leading-6 text-ink-300">
              OBS exposes OpenZeppelin-style delegation and vote checkpoints. Delegate
              before a proposal snapshot to make voting power available to the governance
              layer without transferring your tokens.
            </p>
            <div className="mt-5 space-y-2 text-sm text-ink-400">
              <Row k="Permit" v="EIP-2612" />
              <Row k="Votes" v="ERC-5805 style checkpoints" />
              <Row k="WOTS+ verifier" v={<span className="mono text-xs">{String(data?.WOTS_VERIFIER ?? "—")}</span>} />
              <Row k="Hybrid PQ attestor role" v={<span className="mono text-xs">{String(data?.pqVerifier ?? "—")}</span>} />
            </div>
          </Card>
        </div>
      )}
      {tab === "contract" && (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <Card>
            <SectionTitle>On-chain facts</SectionTitle>
            <Row k="Name" v={String(data?.name ?? "—")} />
            <Row k="Symbol" v={String(data?.symbol ?? "—")} />
            <Row k="Decimals" v={String(data?.decimals ?? "—")} />
            <Row k="Base price" v={fmt(data?.BASE_PRICE as bigint, 18, 8)} />
            <Row k="Slope" v={fmt(data?.SLOPE as bigint, 18, 8)} />
            <Row k="Total minted" v={fmt(data?.totalMinted as bigint, 18, 2)} />
            <Row k="Total exited" v={fmt(data?.totalExited as bigint, 18, 2)} />
            <Row k="Total burned" v={fmt(data?.totalBurned as bigint, 18, 2)} />
          </Card>
          <Card>
            <SectionTitle>Addresses</SectionTitle>
            <Row k="OBS" v={<span className="mono text-xs">{CONTRACTS.obs.address}</span>} />
            <Row k="DAI" v={<span className="mono text-xs">{ARB_DAI}</span>} />
            <Row k="WOTS+ verifier (on-chain)" v={<span className="mono text-xs">{String(data?.WOTS_VERIFIER ?? "—")}</span>} />
            <Row k="Hybrid PQ attestor role" v={<span className="mono text-xs">{String(data?.pqVerifier ?? "—")}</span>} />
            <Row k="Token image" v={<span className="mono text-xs">{OBS_IMAGE_CID}</span>} />
            <p className="mt-5 text-xs leading-5 text-ink-500">
              Reads are decoded against the recovered ABI. Unresolved bytecode selectors
              are preserved and called by their exact 4-byte selector.
            </p>
          </Card>
        </div>
      )}
      {isLoading && <div className="mt-4 text-xs text-ink-500">Refreshing live contract reads…</div>}
      {error && (
        <div className="mt-4 text-xs text-red-300">
          Could not read token state: {error.message.split("\n")[0]}
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/loans" className="chip">Use OBS as lending collateral →</Link>
        <Link href="/lp" className="chip">See DAC LP voting →</Link>
      </div>
    </div>
  );
}
