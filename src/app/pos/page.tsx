"use client";

import { useState } from "react";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { parseUnits } from "viem";
import {
  ActionBanner,
  Card,
  Field,
  LinkPill,
  PageHeader,
  Row,
  SectionTitle,
  Stat,
  StatGrid,
} from "@/components/ui";
import { TokenPair } from "@/components/token-images";
import { PqcConsent } from "@/components/pqc-consent";
import { useAction, useRead, useReadMany } from "@/lib/hooks";
import { bytesToString, normalizeAmountInput, shortAddr, unwrapBytes } from "@/lib/format";
import { CONTRACTS } from "@/lib/contracts";

/** Placeholder for "no wallet": never a contract or a real holder. */
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;
const ZERO_COMMITMENT = `0x${"00".repeat(32)}`;
const ZERO32 = `0x${"00".repeat(32)}` as const;

/** Writes to placeholder selectors always ask first, naming the recovered selector. */
const confirmRecovered = (selector: string, inferred: string) =>
  window.confirm(`Call selector ${selector} (inferred: ${inferred})? Its semantics were recovered from bytecode, not verified source. Continue?`);

/** Address from a value the ABI may report as address, bytes32 or uint256. */
function asAddress(v: unknown): string {
  if (typeof v === "string" && /^0x[0-9a-fA-F]{40}$/.test(v)) return v;
  if (typeof v === "string" && /^0x[0-9a-fA-F]{64}$/.test(v)) return `0x${v.slice(26)}`;
  if (typeof v === "bigint" && v > 0n) return `0x${v.toString(16).padStart(40, "0")}`;
  return "";
}

function isWots(v: unknown) {
  const a = asAddress(v);
  return a.toLowerCase() === CONTRACTS.wots.address.toLowerCase();
}

function parseAmount(value: string): bigint | undefined {
  try {
    return value.trim() ? parseUnits(value, 18) : 0n;
  } catch {
    return undefined;
  }
}

function Unknown({ known }: { known: boolean }) {
  return known ? null : <span className="text-xs text-ink-500"> (unknown)</span>;
}

/** Terminal-wide protected state: one card, every global read. */
function TerminalCard() {
  const { data, isLoading, error } = useReadMany("pos", [
    { fn: "owner" },
    { fn: "paused" },
    { fn: "obsToken" },
    { fn: "pqcVerifier" },
    { fn: "MAX_CONSENT_WINDOW" },
    { fn: "CONSENT_TYPEHASH" },
  ]);
  const known = (k: string) => data?.[k] !== undefined;
  const verifier = asAddress(data?.pqcVerifier);
  const owner = asAddress(data?.owner);
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">contract state</span>}>Terminal</SectionTitle>
      <Row k="Status" v={<span className={data?.paused === true ? "text-amber-300" : data?.paused === false ? "text-emerald-300" : "text-ink-400"}>{data?.paused === true ? "Paused" : data?.paused === false ? "Online" : "Unknown"}<Unknown known={known("paused")} /></span>} />
      <Row k="Owner" v={owner ? <span className="mono text-xs">{shortAddr(owner, 6)}</span> : "—"} />
      <Row k="OBS token" v={<span className="mono text-xs">{asAddress(data?.obsToken) || "—"}</span>} />
      <Row
        k="PQC verifier"
        v={
          verifier ? (
            <span className="text-xs">
              <span className="mono">{shortAddr(verifier, 6)}</span>{" "}
              <span className={isWots(data?.pqcVerifier) ? "text-emerald-300" : "text-amber-300"}>
                {isWots(data?.pqcVerifier) ? "WOTS+" : "not WOTS+"}
              </span>
            </span>
          ) : "—"
        }
      />
      <Row k="Consent window" v={data?.MAX_CONSENT_WINDOW !== undefined ? `${String(data.MAX_CONSENT_WINDOW)}s` : "—"} />
      <Row k="Consent typehash" v={<span className="mono text-xs">{typeof data?.CONSENT_TYPEHASH === "bigint" ? shortAddr(data.CONSENT_TYPEHASH.toString(16).padStart(64, "0"), 8) : "—"}</span>} />
      {error && <p className="mt-2 text-xs text-red-300">Read failed: {error.message.split("\n")[0]}</p>}
      {isLoading && <p className="mt-2 text-xs text-ink-500">Reading terminal state from Arbitrum…</p>}
      <p className="mt-3 text-xs leading-5 text-ink-500">
        Every recovered POS function is also callable in the{" "}
        <LinkPill href="/console?contract=pos">raw POS console</LinkPill> with its exact 4-byte selector.
      </p>
    </Card>
  );
}

/** Merchant registration + the connected wallet's merchant state. */
function MerchantStation() {
  const { address } = useAccount();
  const who = address ?? NO_WALLET;
  const [commitment, setCommitment] = useState("");
  const action = useAction();
  const { data } = useReadMany("pos", [
    { fn: "isMerchantRegistered", args: [who] },
    { fn: "merchants", args: [who] },
    { fn: "getMerchantStats", args: [who] },
  ]);
  const shaped = /^0x[0-9a-fA-F]{64}$/.test(commitment);
  const isZero = commitment.toLowerCase() === ZERO_COMMITMENT;
  const valid = shaped && !isZero;
  const stats = bytesToString(data?.getMerchantStats) || String(unwrapBytes(data?.getMerchantStats) ?? "");
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">PQC consent</span>}>Merchant station</SectionTitle>
      <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3">
        <Row k="Your merchant status" v={!address ? <span className="text-xs text-ink-500">Connect a wallet</span> : data?.isMerchantRegistered === undefined ? <span className="text-xs text-ink-400">Unknown</span> : data.isMerchantRegistered ? <span className="text-emerald-300">Registered</span> : <span className="text-amber-300">Not registered</span>} />
        {address && (
          <>
            <Row k="merchants(address)" v={data?.merchants === undefined ? "—" : data.merchants ? "true" : "false"} />
            <Row k="Merchant stats" v={<span className="mono text-xs">{stats || "—"}</span>} />
          </>
        )}
      </div>
      <p className="mt-3 text-sm leading-6 text-ink-400">
        Register the merchant&apos;s 32-byte commitment. Subsequent POS consent proofs are
        replay-protected by leaves, nonces and proof hashes.
      </p>
      <div className="mt-3">
        <Field label="Merchant commitment" hint="bytes32 · not zero">
          <input className="input" value={commitment} onChange={(e) => setCommitment(e.target.value.trim())} placeholder={ZERO_COMMITMENT} spellCheck={false} autoCapitalize="none" autoCorrect="off" />
        </Field>
        {shaped && isZero && (
          <p className="mt-2 text-xs leading-5 text-amber-300">
            An all-zero commitment is rejected on-chain (&quot;PQC root required&quot;).
          </p>
        )}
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
  const [flagValue, setFlagValue] = useState("");
  const [merchant, setMerchant] = useState("");
  const [adminFlag, setAdminFlag] = useState("1");
  const [adminValue, setAdminValue] = useState("");
  const self = useAction();
  const admin = useAction();
  const flagOk = /^\d+$/.test(flag) && BigInt(flag || "0") > 0n;
  const adminOk = /^0x[0-9a-fA-F]{40}$/.test(merchant) && /^\d+$/.test(adminFlag);
  const nativeValue = (v: string) => (/^\d+$/.test(v) ? BigInt(v) : 0n);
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
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input className="input" value={flag} onChange={(e) => setFlag(e.target.value.replace(/\D/g, ""))} placeholder="flag" inputMode="numeric" aria-label="Merchant flag" />
            <input className="input" value={flagValue} onChange={(e) => setFlagValue(e.target.value.replace(/\D/g, ""))} placeholder="value (wei, optional)" inputMode="numeric" aria-label="Native value in wei" />
            <button className="btn btn-ghost btn-sm" disabled={!flagOk || self.isPending} onClick={() => {
              if (!confirmRecovered("0xb4399f54", "set my merchant flag")) return;
              void self.write({ contract: "pos", fn: "Unresolved_b4399f54", args: [BigInt(flag || "0")], value: nativeValue(flagValue) });
            }}>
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
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
            <input className="input" value={merchant} onChange={(e) => setMerchant(e.target.value.trim())} placeholder="merchant 0x…" aria-label="Merchant address" spellCheck={false} autoCapitalize="none" autoCorrect="off" />
            <input className="input w-24" value={adminFlag} onChange={(e) => setAdminFlag(e.target.value.replace(/\D/g, ""))} placeholder="flag" inputMode="numeric" aria-label="Merchant flag" />
            <input className="input w-28" value={adminValue} onChange={(e) => setAdminValue(e.target.value.replace(/\D/g, ""))} placeholder="wei" inputMode="numeric" aria-label="Native value in wei" />
            <button className="btn btn-ghost btn-sm" disabled={!adminOk || admin.isPending} onClick={() => {
              if (!confirmRecovered("0x47066932", "owner sets a merchant flag")) return;
              void admin.write({ contract: "pos", fn: "Unresolved_47066932", args: [merchant, BigInt(adminFlag || "0")], value: nativeValue(adminValue) });
            }}>
              {admin.isPending ? "…" : "Set"}
            </button>
          </div>
          <ActionBanner {...admin} onReset={admin.reset} successText="Merchant flag set by admin" />
        </div>
      </div>
    </Card>
  );
}

/** Owner-only pause/unpause of the terminal. */
function AdminPanel({ owner }: { owner: string }) {
  const { address } = useAccount();
  const { data: paused } = useRead<boolean>("pos", "paused");
  const action = useAction();
  const isOwner = !!address && !!owner && address.toLowerCase() === owner.toLowerCase();
  const fn = paused ? "unpause" : "pause";
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-warn">owner only</span>}>Terminal control</SectionTitle>
      <Row k="paused()" v={paused === undefined ? "Unknown" : paused ? <span className="text-amber-300">true</span> : <span className="text-emerald-300">false</span>} />
      <button
        className={paused ? "btn btn-primary mt-3 w-full" : "btn btn-danger mt-3 w-full"}
        disabled={!isOwner || action.isPending}
        onClick={() => {
          if (!window.confirm(`${fn === "pause" ? "Pause" : "Unpause"} the POS terminal?`)) return;
          void action.write({ contract: "pos", fn });
        }}
      >
        {action.isPending ? "Sending…" : paused ? "Unpause terminal" : "Pause terminal"}
      </button>
      {!isOwner && (
        <p className="mt-2 text-xs leading-5 text-ink-500">
          Only the owner wallet ({owner ? shortAddr(owner, 6) : "unknown"}) can pause or unpause.
        </p>
      )}
      <ActionBanner {...action} onReset={action.reset} successText="Terminal state updated" />
    </Card>
  );
}

/**
 * Consent material: the WOTS digest signer, plus a live read of the pure
 * 0x22c796a5(address,uint256) selector (the ABI's only consent entry point;
 * the bytecode around it validates a much larger proof payload).
 */
function ConsentPanel() {
  const { address } = useAccount();
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const amountWei = parseAmount(amount) ?? 0n;
  const merchantOk = /^0x[0-9a-fA-F]{40}$/.test(merchant);
  const { data: digest, error: digestError } = useRead<unknown>(
    "pos",
    "Unresolved_22c796a5",
    [merchantOk ? merchant : NO_WALLET, amountWei],
    { enabled: merchantOk && amountWei > 0n },
  );
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">PQC-gated</span>}>Checkout consent</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Checkout is gated by a post-quantum consent proof. The recovered entry point
        <span className="mono text-violet-300"> 0x22c796a5</span> takes the merchant address plus a
        large WOTS+ proof payload (the bytecode reads ~8.8&nbsp;KB of calldata), so it cannot be
        reduced to a simple “pay(amount)” form without the signed consent material.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Checkout amount (OBS)" hint="signs the consent digest">
          <input
            className="input"
            value={amount}
            onChange={(e) => setAmount(normalizeAmountInput(e.target.value))}
            placeholder="0.0"
            inputMode="decimal"
          />
        </Field>
        <Field label="Merchant" hint="address (for the digest read)">
          <input className="input mono" value={merchant} onChange={(e) => setMerchant(e.target.value.trim())} placeholder={address ?? "0x…"} spellCheck={false} autoCapitalize="none" autoCorrect="off" />
        </Field>
      </div>
      {amount && parseAmount(amount) === undefined && <p className="mt-2 text-xs text-red-300">Invalid amount.</p>}
      {/* Bind the merchant into the attestation (arg2 as uint256): signing
          {amount, 0} would attest to no merchant at all. */}
      <PqcConsent contract="pos" action="consent-checkout" arg1={amountWei} arg2={merchantOk ? BigInt(merchant) : 0n} label="Sign checkout consent (PQC)" />
      <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3">
        <div className="text-xs font-semibold text-ink-200">Live 0x22c796a5 read (eth_call)</div>
        <div className="mono mt-1 break-all text-xs text-ink-300">
          {!merchantOk || amountWei <= 0n
            ? "enter a merchant address and amount"
            : digestError
              ? `call failed: ${digestError.message.split("\n")[0]}`
              : digest === undefined
                ? "reading…"
                : typeof digest === "string" && digest.startsWith("0x")
                  ? digest === "0x" ? "0x (no return data)" : digest
                  : JSON.stringify(digest, (_, v) => (typeof v === "bigint" ? v.toString() : v))}
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
        <div className="text-sm font-semibold text-amber-200">Submit consent proof</div>
        <p className="mt-1 text-xs leading-5 text-ink-400">
          The recovered ABI entry is <span className="mono">Unresolved_22c796a5(address, uint256)</span>,
          but the bytecode validates roughly 8.8&nbsp;KB of calldata and reads proof sections far past
          that ABI head (offsets <span className="mono">0x103</span>, <span className="mono">0x10a0</span>,{" "}
          <span className="mono">0x1184</span>, <span className="mono">0x2224</span>). The decompiler does
          not preserve the WOTS+ proof layout, so a field form here would be guesswork. Even{" "}
          <span className="mono">msg.value</span> is uncertain: the ABI says <span className="mono">pure</span>,
          while the decompiled body contains value guards. No fields are invented: submit real proof
          material through the raw console instead.
        </p>
        <pre className="mono mt-2 overflow-x-auto rounded-lg border border-ink-800 bg-ink-950/60 p-3 text-xs leading-5 text-ink-300">
{`0x22c796a5
  + abi.encode(address arg0, uint256 arg1)  // 64-byte ABI head
  + <WOTS+ proof payload>                   // ~8.6 KB, layout not recovered`}
        </pre>
        <div className="mt-2 flex flex-wrap gap-2">
          <LinkPill href="/console?contract=pos">POS console · use Raw calldata</LinkPill>
          <LinkPill href="/pqc">PQC lab</LinkPill>
        </div>
      </div>
    </Card>
  );
}

/** Replay-protection inspector: check any leaf, proof hash or nonce live. */
function ReplayInspector() {
  const [leaf, setLeaf] = useState("");
  const [proof, setProof] = useState("");
  const [nonceOwner, setNonceOwner] = useState("");
  const [nonce, setNonce] = useState("");
  const hash32 = (v: string) => (/^0x[0-9a-fA-F]{64}$/.test(v) ? v : ZERO32);
  const ownerOk = /^0x[0-9a-fA-F]{40}$/.test(nonceOwner);
  const { data } = useReadMany("pos", [
    { fn: "usedLeaves", args: [hash32(leaf)] },
    { fn: "usedProofs", args: [hash32(proof)] },
    { fn: "usedNonces", args: [ownerOk ? nonceOwner : NO_WALLET, /^\d+$/.test(nonce) ? BigInt(nonce || "0") : 0n] },
  ]);
  const flag = (v: unknown, valid: boolean) =>
    !valid ? <span className="text-xs text-ink-500">enter a value</span> : v === undefined ? "Unknown" : v ? <span className="text-amber-300">used</span> : <span className="text-emerald-300">unused</span>;
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">3 rails</span>}>Replay protection</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Consent proofs are single-use: a leaf, a proof hash and a per-merchant nonce can each be
        spent exactly once. Check any value before building a proof.
      </p>
      <div className="mt-4 space-y-3">
        <Field label="Leaf hash" hint="bytes32">
          <input className="input mono" value={leaf} onChange={(e) => setLeaf(e.target.value.trim())} placeholder={ZERO32} spellCheck={false} autoCapitalize="none" autoCorrect="off" />
        </Field>
        <Row k="usedLeaves(leaf)" v={flag(data?.usedLeaves, /^0x[0-9a-fA-F]{64}$/.test(leaf))} />
        <Field label="Proof hash" hint="bytes32">
          <input className="input mono" value={proof} onChange={(e) => setProof(e.target.value.trim())} placeholder={ZERO32} spellCheck={false} autoCapitalize="none" autoCorrect="off" />
        </Field>
        <Row k="usedProofs(proof)" v={flag(data?.usedProofs, /^0x[0-9a-fA-F]{64}$/.test(proof))} />
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Nonce owner" hint="merchant address">
            <input className="input mono" value={nonceOwner} onChange={(e) => setNonceOwner(e.target.value.trim())} placeholder="0x…" spellCheck={false} autoCapitalize="none" autoCorrect="off" />
          </Field>
          <Field label="Nonce" hint="uint256">
            <input className="input mono" value={nonce} onChange={(e) => setNonce(e.target.value.replace(/\D/g, ""))} placeholder="0" inputMode="numeric" />
          </Field>
        </div>
        <Row k="usedNonces(owner, nonce)" v={flag(data?.usedNonces, ownerOk)} />
      </div>
    </Card>
  );
}

export default function PosPage() {
  const { data } = useReadMany("pos", [{ fn: "owner" }, { fn: "paused" }, { fn: "isMerchantRegistered", args: [NO_WALLET] }]);
  const owner = asAddress(data?.owner);
  return (
    <div>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-3"><TokenPair size={38} linked />Point of Sale</span>}
        subtitle="Merchant registration and consent-proof settlement for OBS payments. The terminal contracts PQC verifier state into every protected checkout."
        right={<LinkPill href="/console?contract=pos">Raw POS console</LinkPill>}
      />
      <StatGrid>
        <Stat label="Terminal" value={data?.paused === undefined ? "Unknown" : data?.paused ? "Paused" : "Online"} sub="POS contract status" tone={data?.paused === undefined ? undefined : data?.paused ? "warn" : "ok"} />
        <Stat label="Merchant entry" value="registerMerchant" sub="bytes32 PQC root" tone="violet" />
        <Stat label="Consent" value="WOTS+ gated" sub="verifier checked per proof" tone="ok" />
        <Stat label="Replay protection" value="3 rails" sub="leaves · nonces · proofs" />
      </StatGrid>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <TerminalCard />
        <MerchantStation />
        <ConsentPanel />
        <ReplayInspector />
        <MerchantOpsPanel />
        <AdminPanel owner={owner} />
      </div>
    </div>
  );
}
