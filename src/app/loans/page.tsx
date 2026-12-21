"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { Card, ActionBanner, Field, PageHeader, Row, SectionTitle, Stat, StatGrid, LinkPill } from "@/components/ui";
import { CONTRACTS } from "@/lib/contracts";
import { useAction, useReadMany } from "@/lib/hooks";
import { bytesToString, fmt, pct, unwrapBytes } from "@/lib/format";

const zeroKey = `0x${"00".repeat(32)}` as const;

function KeyPanel() {
  const [key, setKey] = useState("");
  const action = useAction();
  const valid = /^0x[0-9a-fA-F]{64}$/.test(key);
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">WOTS+ link</span>}>Register PQC key</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Register a 32-byte post-quantum public-key commitment before using a protected
        lending flow. The loan contract emits <span className="mono">PqcKeyRegistered</span>.
      </p>
      <div className="mt-4">
        <Field label="Compressed WOTS key" hint="bytes32">
          <input className="input" value={key} onChange={(e) => setKey(e.target.value)} placeholder={zeroKey} />
        </Field>
        <button className="btn btn-violet mt-3 w-full" disabled={!valid || action.isPending} onClick={() => void action.write({ contract: "loan", fn: "registerPqcKey", args: [key] })}>
          {action.isPending ? "Registering…" : "Register PQC key"}
        </button>
      </div>
      <ActionBanner {...action} onReset={action.reset} successText="PQC key registered" />
    </Card>
  );
}

function LoanActions() {
  const { address } = useAccount();
  const [borrower, setBorrower] = useState("");
  const action = useAction();
  const target = /^0x[0-9a-fA-F]{40}$/.test(borrower) ? borrower : address;
  return (
    <Card>
      <SectionTitle>Market operations</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Accrue interest for an account or liquidate an account that fails the live LTV
        requirement. Borrow / repay / collateral entry points that were unresolved in the
        bytecode are available in the raw console.
      </p>
      <div className="mt-4 space-y-3">
        <Field label="Account">
          <input className="input" value={borrower} onChange={(e) => setBorrower(e.target.value)} placeholder={address ?? "0x…"} />
        </Field>
        <div className="grid gap-2 sm:grid-cols-2">
          <button className="btn btn-ghost" disabled={!target || action.isPending} onClick={() => void action.write({ contract: "loan", fn: "accrue", args: [target] })}>Accrue interest</button>
          <button className="btn btn-danger" disabled={!target || action.isPending} onClick={() => void action.write({ contract: "loan", fn: "liquidate", args: [target] })}>Liquidate</button>
        </div>
      </div>
      <ActionBanner {...action} onReset={action.reset} />
    </Card>
  );
}

export default function LoansPage() {
  const { address } = useAccount();
  const who = address ?? CONTRACTS.loan.address;
  const { data, isLoading } = useReadMany("loan", [
    { fn: "totalPoolAssets" },
    { fn: "availableLiquidity" },
    { fn: "totalShares" },
    { fn: "totalPrincipalOut" },
    { fn: "totalCollateralHeld" },
    { fn: "utilizationBps" },
    { fn: "insuranceReserve" },
    { fn: "accruedReserve" },
    { fn: "creditScore", args: [who] },
    { fn: "shares", args: [who] },
    { fn: "balanceOfAssets", args: [who] },
    { fn: "isLiquidatable", args: [who] },
    { fn: "debtOf", args: [who] },
    { fn: "loans", args: [who] },
    { fn: "MIN_STAKE" },
    { fn: "LTV_TIER_1" },
    { fn: "LTV_TIER_2" },
    { fn: "LTV_TIER_3" },
    { fn: "MIN_ANNUAL_RATE_BPS" },
    { fn: "MAX_ANNUAL_RATE_BPS" },
  ]);
  return (
    <div>
      <PageHeader
        title="OBS lending market"
        subtitle="A transparent over-collateralised pool with credit-score tiers, dynamic LTV, interest accrual, reserve accounting, liquidations and PQC identity."
        right={<LinkPill href="/console?contract=loan">Raw loan console</LinkPill>}
      />
      <StatGrid>
        <Stat label="Pool assets" value={fmt(data?.totalPoolAssets as bigint, 18, 2)} sub="Live pool" tone="ok" />
        <Stat label="Available liquidity" value={fmt(data?.availableLiquidity as bigint, 18, 2)} sub="Withdrawable" tone="violet" />
        <Stat label="Utilization" value={pct(data?.utilizationBps as bigint)} sub="Basis points" tone="warn" />
        <Stat label="Principal out" value={fmt(data?.totalPrincipalOut as bigint, 18, 2)} sub="Borrowed" />
      </StatGrid>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle>Your position</SectionTitle>
          <Row k="Credit score" v={String(data?.creditScore ?? "—")} />
          <Row k="Shares" v={fmt(data?.shares as bigint, 18, 4)} />
          <Row k="Assets represented" v={fmt(data?.balanceOfAssets as bigint, 18, 4)} />
          <Row k="Debt record" v={bytesToString(data?.debtOf) || String(unwrapBytes(data?.debtOf) ?? "—")} />
          <Row k="Loan record" v={bytesToString(data?.loans) || String(unwrapBytes(data?.loans) ?? "—")} />
          <Row k="Liquidatable" v={data?.isLiquidatable === true ? <span className="text-red-300">Yes</span> : <span className="text-emerald-300">No</span>} />
        </Card>
        <Card>
          <SectionTitle>Risk parameters</SectionTitle>
          <Row k="Minimum stake" v={fmt(data?.MIN_STAKE as bigint, 18, 4)} />
          <Row k="LTV tier 1" v={pct(data?.LTV_TIER_1 as bigint)} />
          <Row k="LTV tier 2" v={pct(data?.LTV_TIER_2 as bigint)} />
          <Row k="LTV tier 3" v={pct(data?.LTV_TIER_3 as bigint)} />
          <Row k="Annual rate floor" v={pct(data?.MIN_ANNUAL_RATE_BPS as bigint)} />
          <Row k="Annual rate ceiling" v={pct(data?.MAX_ANNUAL_RATE_BPS as bigint)} />
          <Row k="Insurance reserve" v={fmt(data?.insuranceReserve as bigint, 18, 4)} />
        </Card>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <KeyPanel />
        <LoanActions />
      </div>
      {isLoading && <div className="mt-4 text-xs text-ink-500">Reading pool state from Arbitrum…</div>}
      <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs leading-5 text-amber-100/80">
        Borrow / repay parameter names were not exposed in the recovered ABI. The raw console
        preserves every selector and argument type; do not submit a write until you have
        verified the decoded preconditions for your account.
      </div>
    </div>
  );
}
