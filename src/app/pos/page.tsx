"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { Card, ActionBanner, Field, PageHeader, Row, SectionTitle, Stat, StatGrid, LinkPill } from "@/components/ui";
import { TokenPair } from "@/components/token-images";
import { PqcConsent } from "@/components/pqc-consent";
import { useAction, useReadMany } from "@/lib/hooks";
import { bytesToString, shortAddr, unwrapBytes } from "@/lib/format";
import { parseUnits } from "viem";

/** Placeholder for "no wallet": never a contract or a real holder. */
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;

function MerchantPanel() {
  const [commitment, setCommitment] = useState("");
  const action = useAction();
  const valid = /^0x[0-9a-fA-F]{64}$/.test(commitment);
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">PQC consent</span>}>Register merchant</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Register the merchant&apos;s 32-byte commitment. Subsequent POS consent proofs are
        replay-protected by leaves, nonces and proof hashes.
      </p>
      <div className="mt-4">
        <Field label="Merchant commitment" hint="bytes32">
          <input className="input" value={commitment} onChange={(e) => setCommitment(e.target.value)} placeholder={`0x${"00".repeat(32)}`} />
        </Field>
        <button className="btn btn-primary mt-3 w-full" disabled={!valid || action.isPending} onClick={() => void action.write({ contract: "pos", fn: "registerMerchant", args: [commitment] })}>
          {action.isPending ? "Registering…" : "Register merchant"}
        </button>
      </div>
      <ActionBanner {...action} onReset={action.reset} successText="Merchant registered" />
    </Card>
  );
}

/**
 * Merchant-side controls recovered from bytecode:
 *  - Unresolved_b4399f54(uint256): self-service flag; requires a registered,
 *    unfrozen merchant and a non-zero value, emits Event_563eeb54(sender, value, 0).
 *  - Unresolved_47066932(address,uint256): owner-only merchant flag setter,
 *    emits Event_563eeb51(merchant, value, 1).
 * Semantics are inferred from the decompilation; writes are gas-simulated first.
 */
function MerchantOpsPanel() {
  const [flag, setFlag] = useState("1");
  const [merchant, setMerchant] = useState("");
  const [adminFlag, setAdminFlag] = useState("1");
  const self = useAction();
  const admin = useAction();
  const flagOk = /^\d+$/.test(flag) && BigInt(flag || "0") > 0n;
  const adminOk = /^0x[0-9a-fA-F]{40}$/.test(merchant) && /^\d+$/.test(adminFlag);
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-warn">recovered selectors</span>}>Merchant operations</SectionTitle>
      <div className="space-y-4">
        <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
          <div className="text-sm font-semibold">Set my merchant flag</div>
          <div className="mt-1 text-xs leading-5 text-ink-400">
            <span className="mono text-violet-300">0xb4399f54</span> · self-service, non-zero uint256.
            Reverts in simulation if your wallet is not a registered, unfrozen merchant.
          </div>
          <div className="mt-3 flex gap-2">
            <input className="input" value={flag} onChange={(e) => setFlag(e.target.value.replace(/\D/g, ""))} placeholder="1" inputMode="numeric" />
            <button className="btn btn-ghost btn-sm" disabled={!flagOk || self.isPending} onClick={() => void self.write({ contract: "pos", fn: "Unresolved_b4399f54", args: [BigInt(flag || "0")] })}>
              {self.isPending ? "…" : "Set flag"}
            </button>
          </div>
          <ActionBanner {...self} onReset={self.reset} successText="Merchant flag updated" />
        </div>
        <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
          <div className="text-sm font-semibold">Admin: set merchant flag</div>
          <div className="mt-1 text-xs leading-5 text-ink-400">
            <span className="mono text-violet-300">0x47066932</span> · owner-only (address, uint256).
            Simulation rejects non-owner wallets before anything is signed.
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
            <input className="input" value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder="merchant 0x…" />
            <input className="input w-24" value={adminFlag} onChange={(e) => setAdminFlag(e.target.value.replace(/\D/g, ""))} placeholder="1" inputMode="numeric" />
            <button className="btn btn-ghost btn-sm" disabled={!adminOk || admin.isPending} onClick={() => void admin.write({ contract: "pos", fn: "Unresolved_47066932", args: [merchant, BigInt(adminFlag || "0")] })}>
              {admin.isPending ? "…" : "Set"}
            </button>
          </div>
          <ActionBanner {...admin} onReset={admin.reset} successText="Merchant flag set by admin" />
        </div>
      </div>
    </Card>
  );
}

function ConsentCheckoutPanel() {
  const [amount, setAmount] = useState("");
  const amountWei = (() => {
    try { return amount.trim() ? parseUnits(amount, 18) : 0n; } catch { return 0n; }
  })();
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">PQC-gated</span>}>Consent checkout</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Checkout is gated by a post-quantum consent proof. The recovered entry point
        <span className="mono text-violet-300"> 0x22c796a5</span> takes the merchant address plus a
        large WOTS+ proof payload (the bytecode reads ~8.8&nbsp;KB of calldata), so it cannot be
        reduced to a simple “pay(amount)” form without the signed consent material.
      </p>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-5 text-ink-500">
        <li>Register the merchant commitment first (panel above).</li>
        <li>Build the consent proof in the PQC lab, then submit it via the raw console.</li>
        <li>Replay protection: leaves, nonces and proof hashes are all checked on-chain.</li>
      </ul>
      <div className="mt-4">
        <Field label="Checkout amount (OBS)" hint="signs the consent digest for the proof payload">
          <input
            className="input"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
            placeholder="0.0"
            inputMode="decimal"
          />
        </Field>
        <PqcConsent contract="pos" action="consent-checkout" arg1={amountWei} arg2={0n} label="Sign checkout consent (PQC)" mode="local" />
        <p className="mt-2 text-xs leading-5 text-ink-500">
          The signed digest above is the consent material for this checkout; the verifier checks
          the full proof payload on-chain when submitted through the console entry point.
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <LinkPill href="/console?contract=pos">Submit consent proof</LinkPill>
        <LinkPill href="/pqc">PQC lab</LinkPill>
      </div>
    </Card>
  );
}

export default function PosPage() {
  const { address } = useAccount();
  const who = address ?? NO_WALLET;
  const { data, isLoading } = useReadMany("pos", [
    { fn: "owner" },
    { fn: "paused" },
    { fn: "obsToken" },
    { fn: "pqcVerifier" },
    { fn: "isMerchantRegistered", args: [who] },
    { fn: "getMerchantStats", args: [who] },
    { fn: "usedLeaves", args: [`0x${"00".repeat(32)}`] },
    { fn: "usedProofs", args: [`0x${"00".repeat(32)}`] },
    { fn: "usedNonces", args: [who, 0n] },
    { fn: "MAX_CONSENT_WINDOW" },
  ]);
  return (
    <div>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-3"><TokenPair size={38} linked />Point of Sale</span>}
        subtitle="Merchant registration and consent-proof settlement for OBS payments. The terminal contracts PQC verifier state into every protected checkout."
        right={<LinkPill href="/console?contract=pos">Raw POS console</LinkPill>}
      />
      <StatGrid>
        <Stat label="Terminal" value={data?.paused ? "Paused" : "Online"} sub="POS contract status" tone={data?.paused ? "warn" : "ok"} />
        <Stat label="Merchant status" value={data?.isMerchantRegistered ? "Registered" : "Not registered"} sub={shortAddr(who, 5)} tone={data?.isMerchantRegistered ? "ok" : "warn"} />
        <Stat label="Consent window" value={data?.MAX_CONSENT_WINDOW ? `${String(data.MAX_CONSENT_WINDOW)}s` : "—"} sub="Max proof age" tone="violet" />
        <Stat label="Replay protection" value="3 rails" sub="leaves · nonces · proofs" />
      </StatGrid>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <MerchantPanel />
        <Card>
          <SectionTitle>Protected state</SectionTitle>
          <Row k="Owner" v={shortAddr(String(data?.owner ?? ""), 6)} />
          <Row k="OBS token" v={<span className="mono text-xs">{String(data?.obsToken ?? "—")}</span>} />
          <Row k="PQC verifier" v={<span className="mono text-xs">{String(data?.pqcVerifier ?? "—")}</span>} />
          <Row k="Merchant stats" v={bytesToString(data?.getMerchantStats) || String(unwrapBytes(data?.getMerchantStats) ?? "—")} />
          <Row k="Zero nonce used" v={data?.usedNonces ? "Yes" : "No"} />
          <p className="mt-4 text-xs leading-5 text-ink-500">Every recovered POS function — including the unresolved consent and admin selectors — remains callable in the raw contract console with its exact 4-byte selector.</p>
        </Card>
        <MerchantOpsPanel />
        <ConsentCheckoutPanel />
      </div>
      {isLoading && <div className="mt-4 text-xs text-ink-500">Reading terminal state from Arbitrum…</div>}
    </div>
  );
}
