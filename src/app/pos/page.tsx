"use client";

import { useEffect, useRef, useState } from "react";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { useWriteContract } from "wagmi";
import QRCode from "qrcode";
import { encodeAbiParameters, isAddress, parseUnits, type Hex } from "viem";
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
import { encodeCall } from "@/lib/abi-utils";
import { useAction, useRead, useReadMany } from "@/lib/hooks";
import { bytesToString, normalizeAmountInput, shortAddr, unwrapBytes } from "@/lib/format";
import { CONTRACTS } from "@/lib/contracts";
import { signPqcConsent, type PqcConsentProof } from "@/lib/pqc";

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
  ], { allowFailure: true });
  const known = (k: string) => data?.[k] !== undefined;
  const verifier = asAddress(data?.pqcVerifier);
  const owner = asAddress(data?.owner);
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">contract state</span>}>Terminal</SectionTitle>
      <Row k="Status" v={<span className={data?.paused === true ? "text-amber-300" : data?.paused === false ? "text-emerald-300" : "text-ink-400"}>{data?.paused === true ? "Paused" : data?.paused === false ? "Online" : "Unknown"}<Unknown known={known("paused")} /></span>} />
      <Row k="Owner" v={owner ? <span className="mono text-xs">{shortAddr(owner, 6)}</span> : "—"} />
      <Row k="POS contract" v={<span className="mono text-xs">{CONTRACTS.pos.address}</span>} />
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
  ], { allowFailure: true });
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
 * Checkout consent + submit.
 *
 * The POS ABI's only checkout entry point is the placeholder
 * Unresolved_22c796a5(address merchant, uint256 amount), selector 0x22c796a5.
 * Its 64-byte ABI head is exact, but the deployed bytecode validates ~8.8 KB
 * of calldata and reads proof sections far past that head (offsets 0x103,
 * 0x10a0, 0x1184, 0x2224), so the WOTS+ proof layout is not recovered. The
 * form submits the exact ABI head followed by the locally signed consent
 * material and any extra proof payload, keeping the explicit-confirmation
 * pattern used for unresolved-selector writes.
 */
const CHECKOUT_FN = "Unresolved_22c796a5";
const CHECKOUT_SELECTOR = "0x22c796a5";

/** Consent material: digest, key hashes, key index and the 67-word WOTS+ signature. */
const CONSENT_PROOF_PARAMS = [
  { type: "bytes32" },
  { type: "bytes32" },
  { type: "bytes32" },
  { type: "uint256" },
  { type: "bytes32[]" },
] as const;

function encodeConsentProof(proof: PqcConsentProof): Hex {
  return encodeAbiParameters(CONSENT_PROOF_PARAMS, [
    proof.digest,
    proof.pkHash,
    proof.nextPkHash,
    BigInt(proof.index),
    proof.sig,
  ]);
}

function ConsentPanel() {
  const { address } = useAccount();
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [extraProof, setExtraProof] = useState("");
  const [nativeValue, setNativeValue] = useState("");
  const [consent, setConsent] = useState<PqcConsentProof | null>(null);
  const [signing, setSigning] = useState(false);
  const [signError, setSignError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const action = useAction();

  // Never run a pending signing burst after the panel unmounts.
  useEffect(() => () => clearTimeout(timer.current), []);

  const amountWei = parseAmount(amount) ?? 0n;
  // isAddress also rejects a mixed-case address with a bad EIP-55 checksum,
  // which would make the ABI encoder throw during render.
  const merchantOk = isAddress(merchant);
  const { data: digest, error: digestError } = useRead<unknown>(
    "pos",
    CHECKOUT_FN,
    [merchantOk ? merchant : NO_WALLET, amountWei],
    { enabled: merchantOk && amountWei > 0n },
  );

  const extraHex = extraProof.replace(/\s+/g, "").replace(/^0x/i, "");
  const extraOk = /^[0-9a-fA-F]*$/.test(extraHex) && extraHex.length % 2 === 0;
  // Empty means no native value; the input strips everything but digits.
  const valueWei = /^\d*$/.test(nativeValue) ? BigInt(nativeValue || "0") : undefined;
  const consentHex = consent?.verified ? encodeConsentProof(consent) : "";
  const head =
    merchantOk && amountWei > 0n ? encodeCall("pos", CHECKOUT_FN, [merchant, amountWei]) : "0x";
  const data = `${head}${consentHex.slice(2)}${extraHex}` as Hex;
  const ready =
    !!address && merchantOk && amountWei > 0n && extraOk && valueWei !== undefined && !action.isPending;
  const consentStale =
    !!consent &&
    (BigInt(consent.arg1) !== amountWei ||
      BigInt(consent.arg2) !== (merchantOk ? BigInt(merchant) : 0n));

  const signConsent = () => {
    if (!address || signing) return;
    setSigning(true);
    setSignError("");
    // Yield once so the busy state paints before the keccak burst.
    timer.current = setTimeout(() => {
      try {
        setConsent(
          signPqcConsent({
            user: address,
            contract: CONTRACTS.pos.address,
            action: "consent-checkout",
            arg1: amountWei,
            arg2: merchantOk ? BigInt(merchant) : 0n,
          }),
        );
      } catch (e) {
        setSignError((e as Error).message || "Signing failed.");
      } finally {
        setSigning(false);
      }
    }, 30);
  };

  const submit = () => {
    if (!ready || valueWei === undefined) return;
    const bytes = (data.length - 2) / 2;
    if (
      !window.confirm(
        `Submit POS checkout via selector ${CHECKOUT_SELECTOR} (inferred: checkout with a WOTS+ consent proof)?\n\n` +
          `Target: ${CONTRACTS.pos.address}\nMerchant: ${merchant}\nAmount: ${amountWei} wei OBS\n` +
          `msg.value: ${valueWei} wei\nCalldata: ${bytes} bytes${consentHex ? " · includes the locally signed consent proof" : " · no local consent proof attached"}\n\n` +
          `This selector was recovered from bytecode, not verified source, and the proof layout is not recovered. The call is gas-simulated first; a revert is reported before anything is sent. Continue?`,
      )
    )
      return;
    void action.write({ contract: "pos", fn: CHECKOUT_FN, data, value: valueWei });
  };

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">PQC-gated</span>}>Checkout consent</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Checkout is gated by a post-quantum consent proof. The recovered entry point
        <span className="mono text-violet-300"> 0x22c796a5</span> takes the merchant address plus a
        large WOTS+ proof payload (the bytecode reads ~8.8&nbsp;KB of calldata), so the ABI head is
        exact while the proof sections are submitted as raw calldata.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Checkout amount (OBS)" hint="ABI arg1 · signs the consent digest">
          <input
            className="input"
            value={amount}
            onChange={(e) => setAmount(normalizeAmountInput(e.target.value))}
            placeholder="0.0"
            inputMode="decimal"
          />
        </Field>
        <Field label="Merchant" hint="ABI arg0 · address">
          <input className="input mono" value={merchant} onChange={(e) => setMerchant(e.target.value.trim())} placeholder={address ?? "0x…"} spellCheck={false} autoCapitalize="none" autoCorrect="off" />
        </Field>
      </div>
      {amount && parseAmount(amount) === undefined && <p className="mt-2 text-xs text-red-300">Invalid amount.</p>}
      <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3">
        <div className="text-xs font-semibold text-ink-200">Live 0x22c796a5 read (eth_call, ABI head only)</div>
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
      {/* Bind the merchant into the attestation (arg2 as uint256): signing
          {amount, 0} would attest to no merchant at all. */}
      <div className="mt-3 rounded-xl border border-violet-500/25 bg-violet-500/5 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-violet-200">PQC consent · POS · consent-checkout</span>
          <button
            type="button"
            className="btn btn-violet btn-sm"
            disabled={!address || !merchantOk || amountWei <= 0n || signing}
            onClick={signConsent}
          >
            {signing ? "Signing…" : consent ? "Re-sign consent" : "Sign checkout consent (PQC)"}
          </button>
        </div>
        {!address && <p className="mt-1 text-xs text-ink-500">Connect a wallet to sign consent.</p>}
        {address && (!merchantOk || amountWei <= 0n) && (
          <p className="mt-1 text-xs text-ink-500">Enter a merchant address and amount to bind them into the proof.</p>
        )}
        {signError && <p className="mt-1 text-xs text-red-300">{signError}</p>}
        {consent && (
          <div className="mt-2 space-y-1 text-xs leading-5 text-ink-300">
            <div className="mono break-all">
              digest <span className="text-violet-200">{shortAddr(consent.digest, 10)}</span> · key{" "}
              <span className="text-violet-200">{shortAddr(consent.pkHash, 10)}</span> · sig {consent.sig.length} words ·{" "}
              {consent.verified ? (
                <span className="text-emerald-300">self-verified ✓</span>
              ) : (
                <span className="text-red-300">VERIFY FAILED</span>
              )}
            </div>
            {consentStale && (
              <div className="text-amber-300">Merchant/amount changed since signing — re-sign so the proof binds the current values.</div>
            )}
            <div className="text-ink-500">
              Appended to the checkout calldata as digest, pkHash, nextPkHash, key index and the 67
              signature words. The placement is inferred: the bytecode reads proof sections past the
              ABI head, but the exact layout is not recovered.
            </div>
          </div>
        )}
      </div>
      <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
        <div className="text-sm font-semibold text-amber-200">Submit consent proof</div>
        <p className="mt-1 text-xs leading-5 text-ink-400">
          The recovered ABI entry is <span className="mono">Unresolved_22c796a5(address, uint256)</span>.
          The bytecode validates roughly 8.8&nbsp;KB of calldata and reads proof sections far past
          that ABI head (offsets <span className="mono">0x103</span>, <span className="mono">0x10a0</span>,{" "}
          <span className="mono">0x1184</span>, <span className="mono">0x2224</span>), so the remaining
          WOTS+ sections are appended verbatim. Even <span className="mono">msg.value</span> is uncertain:
          the ABI says <span className="mono">pure</span>, while the decompiled body contains value guards.
        </p>
        <pre className="mono mt-2 overflow-x-auto rounded-lg border border-ink-800 bg-ink-950/60 p-3 text-xs leading-5 text-ink-300">
{`0x22c796a5
  + abi.encode(address merchant, uint256 amount)  // exact ABI head
  + <signed consent material>                     // digest · pkHash · nextPkHash · index · sig[] (67 words)
  + <extra proof payload>                         // WOTS+/Merkle sections, hex`}
        </pre>
        <div className="mt-3 space-y-2">
          <Field label="Extra proof payload" hint="hex · optional, appended after the consent material">
            <textarea className="input mono min-h-20" value={extraProof} onChange={(e) => setExtraProof(e.target.value)} placeholder="0x…" spellCheck={false} autoCapitalize="none" autoCorrect="off" />
          </Field>
          {!extraOk && <p className="text-xs text-red-300">Payload must be whole bytes of hex.</p>}
          <Field label="Native value (msg.value)" hint="wei · optional">
            <input className="input" value={nativeValue} onChange={(e) => setNativeValue(e.target.value.replace(/\D/g, ""))} placeholder="0" inputMode="numeric" autoCapitalize="none" autoCorrect="off" />
          </Field>
          <div className="rounded-lg border border-ink-800 bg-ink-950/60 p-3 text-xs leading-5 text-ink-400">
            <div>
              Calldata: <span className="mono text-ink-200">{head === "0x" ? "enter merchant + amount" : `${(data.length - 2) / 2} bytes`}</span>
              {consentHex ? " · signed consent included" : " · no signed consent attached"}
            </div>
            {head !== "0x" && (
              <div className="mono mt-1 break-all text-ink-300">{`${data.slice(0, 74)}${data.length > 74 ? "…" : ""}`}</div>
            )}
          </div>
          {!consentHex && (
            <p className="text-xs text-amber-300">No signed consent attached yet — sign above or paste the full proof payload.</p>
          )}
          <button className="btn btn-primary w-full" disabled={!ready} onClick={submit}>
            {action.isPending ? "Submitting checkout…" : "Simulate + submit checkout"}
          </button>
          {!address && <p className="text-xs text-ink-500">Connect a wallet to submit.</p>}
          <div className="flex flex-wrap gap-2">
            <LinkPill href="/console?contract=pos">POS console · Raw calldata</LinkPill>
          </div>
        </div>
      </div>
      <ActionBanner {...action} onReset={action.reset} successText="Checkout transaction confirmed" />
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
  ], { allowFailure: true });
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

type Product = { id: string; name: string; price: string; emoji: string; category: string; image?: string; note?: string };
type StoreTheme = { accent: string; font: string; mode: "dark"|"light"; cardStyle: "glass"|"solid" };
type StoreState = { name: string; tagline: string; products: Product[]; categories: string[]; theme: StoreTheme };

const DEFAULT_PRODUCTS: Product[] = [
  { id: "p1", name: "Coffee", price: "2.50", emoji: "☕", category: "Drinks", note: "Fresh brewed" },
  { id: "p2", name: "Fresh Bread", price: "4.00", emoji: "🥖", category: "Food", note: "Baked daily" },
  { id: "p3", name: "House Special", price: "12.00", emoji: "🍽️", category: "Food", note: "Best seller" },
  { id: "p4", name: "Handmade Good", price: "18.00", emoji: "🎁", category: "Shop", note: "Local craft" },
];
const DEFAULT_STATE: StoreState = {
  name: "My OBS Shop",
  tagline: "Fast, friendly checkout powered by OBS on Arbitrum.",
  products: DEFAULT_PRODUCTS,
  categories: ["All", "Drinks", "Food", "Shop"],
  theme: { accent: "#34d399", font: "modern", mode: "dark", cardStyle: "glass" },
};

const FONTS: Record<string, string> = {
  modern: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
  serif: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  rounded: '"Trebuchet MS", "Segoe UI", ui-rounded, system-ui, sans-serif',
};

function Storefront() {
  const { address } = useAccount();
  const storageKey = address ? `obs-storefront-v2:${address.toLowerCase()}` : "obs-storefront-v2";
  const [store, setStore] = useState<StoreState>(DEFAULT_STATE);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeCat, setActiveCat] = useState("All");
  const [copied, setCopied] = useState(false);
  const [newP, setNewP] = useState({ name: "", price: "", emoji: "🛍️", category: "Shop", image: "", note: "" });
  const [newCat, setNewCat] = useState("");
  const [showCustomize, setShowCustomize] = useState(false);
  const [ipfsToken, setIpfsToken] = useState("");
  const [ipfsStatus, setIpfsStatus] = useState<string>("");
  const [catalogContract, setCatalogContract] = useState("");
  const [chainStatus, setChainStatus] = useState("");
  const [receiveTo, setReceiveTo] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    try {
      const token = localStorage.getItem("obs-ipfs-token") || "";
      setIpfsToken(token);
      setCatalogContract(localStorage.getItem("obs-pos-catalog-contract") || "0xd9551346d75fcaa4c4623817c244adebb3a23f2f");
      const raw = localStorage.getItem(storageKey) || localStorage.getItem("obs-storefront-v2");
      if (raw) {
        const p = JSON.parse(raw);
        setStore((s) => ({ ...s, ...p, theme: { ...s.theme, ...(p.theme||{}) }, products: Array.isArray(p.products)&&p.products.length?p.products:s.products, categories: Array.isArray(p.categories)&&p.categories.length?p.categories:s.categories }));
      } else {
        setStore(DEFAULT_STATE);
      }
    } catch {}
  }, [storageKey]);
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(store)); } catch {} }, [store, storageKey]);
  useEffect(() => { try { localStorage.setItem("obs-ipfs-token", ipfsToken); } catch {} }, [ipfsToken]);
  useEffect(() => { try { localStorage.setItem("obs-pos-catalog-contract", catalogContract); } catch {} }, [catalogContract]);
  useEffect(() => { if (address && !receiveTo) setReceiveTo(address); }, [address, receiveTo]);

  const products = store.products;
  const cats = store.categories;
  const filtered = activeCat === "All" ? products : products.filter(p => p.category === activeCat);
  const addToCart = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const dec = (id: string) => setCart((c) => { const n = { ...c }; if ((n[id]||0) <= 1) delete n[id]; else n[id] = (n[id]||0)-1; return n; });
  const clear = () => setCart({});
  const total = products.reduce((sum, p) => sum + (Number(p.price || 0) * (cart[p.id] || 0)), 0);
  const count = Object.values(cart).reduce((a,b)=>a+b,0);

  const addProduct = () => {
    if (!newP.name.trim() || !newP.price.trim()) return;
    const cat = newP.category.trim() || "Shop";
    setStore((s) => ({
      ...s,
      categories: s.categories.includes(cat) ? s.categories : [...s.categories, cat],
      products: [...s.products, { id: `p${Date.now()}`, name: newP.name.trim(), price: newP.price.trim().replace(/[^0-9.]/g,''), emoji: newP.emoji || "🛍️", category: cat, image: newP.image.trim() || undefined, note: newP.note.trim() || undefined }],
    }));
    setNewP({ name: "", price: "", emoji: "🛍️", category: cat, image: "", note: "" });
  };
  const removeProduct = (id: string) => { setStore((s)=>({...s, products: s.products.filter(p=>p.id!==id)})); setCart((c)=>{const n={...c}; delete n[id]; return n;}); };
  const addCategory = () => { const c = newCat.trim(); if(!c) return; setStore(s=> s.categories.includes(c)?s:{...s,categories:[...s.categories,c]}); setNewCat(""); };
  const removeCategory = (c: string) => { if(c==="All") return; setStore(s=>({...s,categories:s.categories.filter(x=>x!==c), products:s.products.map(p=>p.category===c?{...p,category:"Shop"}:p)})); if(activeCat===c) setActiveCat("All"); };

  const summary = Object.entries(cart).map(([id,qty]) => { const p = products.find(x=>x.id===id); return p ? `${qty}x ${p.name}` : null; }).filter(Boolean).join(", ");
  const copyTotal = async () => { try { await navigator.clipboard.writeText(total.toFixed(2)); setCopied(true); setTimeout(()=>setCopied(false), 1500);} catch {} };

  useEffect(() => {
    const make = async () => {
      try {
        if (!/^0x[0-9a-fA-F]{40}$/.test(receiveTo) || total <= 0) { setQrDataUrl(""); return; }
        const amountWei = (BigInt(Math.round(total * 1000000)) * 10n**12n).toString();
        const payUrl = `ethereum:${CONTRACTS.obs.address}@42161/transfer?address=${receiveTo}&uint256=${amountWei}`;
        const url = await QRCode.toDataURL(payUrl, { width: 220, margin: 1, color: { dark: "#111827", light: "#ffffff" } });
        setQrDataUrl(url);
      } catch { setQrDataUrl(""); }
    };
    void make();
  }, [receiveTo, total]);

  const { writeContractAsync } = useWriteContract();
  const pqcPay = useAction();
  const [pqcPayStatus, setPqcPayStatus] = useState("");
  const [pqcPayBusy, setPqcPayBusy] = useState(false);
  const payWithPqc = async () => {
    try {
      if (!address) { setPqcPayStatus("Connect wallet first."); return; }
      if (!/^0x[0-9a-fA-F]{40}$/.test(receiveTo)) { setPqcPayStatus("Set owner/merchant receive address."); return; }
      if (total <= 0) { setPqcPayStatus("Add items to set an amount."); return; }
      // chain is enforced by useAction simulation/send; no extra hook needed here
      setPqcPayBusy(true);
      setPqcPayStatus("Signing PQC consent...");
      const amountWei = BigInt(Math.round(total * 1000000)) * 10n**12n;
      const proof = await new Promise<any>((resolve, reject) => {
        setTimeout(() => {
          try {
            resolve(signPqcConsent({
              user: address,
              contract: CONTRACTS.pos.address,
              action: "consent-checkout",
              arg1: amountWei,
              arg2: BigInt(receiveTo),
            }));
          } catch (e) { reject(e); }
        }, 30);
      });
      if (!proof?.verified) throw new Error("PQC consent self-verification failed.");
      const consentHex = encodeConsentProof(proof);
      const head = encodeCall("pos", CHECKOUT_FN, [receiveTo, amountWei]);
      const data = `${head}${consentHex.slice(2)}` as Hex;
      setPqcPayStatus("Simulating + confirming PQC checkout in wallet...");
      const tx = await pqcPay.write({
        contract: "pos",
        fn: CHECKOUT_FN,
        to: CONTRACTS.pos.address,
        data,
      });
      if (tx) setPqcPayStatus(`PQC checkout submitted: ${tx}`);
      else setPqcPayStatus(pqcPay.error || "PQC checkout not sent (simulation/wallet rejected).");
    } catch (e:any) {
      setPqcPayStatus(e?.shortMessage || e?.message || "PQC checkout failed");
    } finally { setPqcPayBusy(false); }
  };
  const saveOnChain = async () => {
    try {
      if (!address) { setChainStatus("Connect wallet first."); return; }
      if (!catalogContract || !/^0x[0-9a-fA-F]{40}$/.test(catalogContract) || catalogContract === "0x0000000000000000000000000000000000000000") { setChainStatus("Set a deployed POSCatalog contract address first."); return; }
      if (!ipfsToken.trim()) { setChainStatus("Add Pinata JWT to upload catalog JSON to IPFS first."); return; }
      setChainStatus("Uploading catalog JSON to IPFS...");
      const payload = { version: 2, name: store.name, tagline: store.tagline, theme: store.theme, categories: store.categories, products: store.products, merchant: address, updatedAt: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      const form = new FormData();
      form.append("file", blob, `obs-shop-${address.slice(0,8)}.json`);
      const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", { method: "POST", headers: { Authorization: `Bearer ${ipfsToken.trim()}` }, body: form });
      if (!res.ok) throw new Error(`IPFS upload failed (${res.status})`);
      const json = await res.json() as { IpfsHash?: string };
      if (!json.IpfsHash) throw new Error("No IPFS hash returned");
      const uri = `ipfs://${json.IpfsHash}`;
      setChainStatus(`Saving on-chain (${uri})... confirm in wallet`);
      await writeContractAsync({
        address: catalogContract as `0x${string}`,
        abi: [{ type:"function", name:"setShop", stateMutability:"nonpayable", inputs:[{name:"catalogURI",type:"string"},{name:"name",type:"string"}], outputs:[] }] as const,
        functionName: "setShop",
        args: [uri, store.name || "My OBS Shop"],
      });
      setChainStatus(`Saved on-chain: ${uri}`);
    } catch (e:any) {
      setChainStatus(e?.shortMessage || e?.message || "Save failed");
    }
  };

  const loadOnChain = async () => {
    try {
      if (!catalogContract || !/^0x[0-9a-fA-F]{40}$/.test(catalogContract) || catalogContract === "0x0000000000000000000000000000000000000000") { setChainStatus("Set a deployed POSCatalog contract address first."); return; }
      if (!address) { setChainStatus("Connect wallet first."); return; }
      setChainStatus("Loading on-chain catalog...");
      const { createPublicClient } = await import("viem");
      const { arbitrum } = await import("viem/chains");
      const { RPC_URL } = await import("@/lib/contracts");
      const { cspResilientRpcTransport } = await import("@/lib/rpc-transport");
      const client = createPublicClient({
        chain: arbitrum,
        transport: cspResilientRpcTransport(RPC_URL),
      });
      const res = await client.readContract({
        address: catalogContract as `0x${string}`,
        abi: [{ type:"function", name:"getShop", stateMutability:"view", inputs:[{name:"merchant",type:"address"}], outputs:[{name:"catalogURI",type:"string"},{name:"name",type:"string"},{name:"updatedAt",type:"uint64"},{name:"exists",type:"bool"}]}] as const,
        functionName: "getShop",
        args: [address],
      }) as any;
      const [catalogURI, name, , exists] = res;
      if (!exists || !catalogURI) { setChainStatus("No on-chain catalog found for this wallet."); return; }
      const url = String(catalogURI).startsWith("ipfs://") ? `https://gateway.pinata.cloud/ipfs/${String(catalogURI).replace("ipfs://","")}` : String(catalogURI);
      const r = await fetch(url);
      if (!r.ok) throw new Error("Failed to fetch catalog from IPFS");
      const json = await r.json();
      setStore((s)=>({ ...s, ...json, theme: { ...s.theme, ...(json.theme||{}) }, products: Array.isArray(json.products)?json.products:s.products, categories: Array.isArray(json.categories)?json.categories:s.categories, name: json.name || name || s.name }));
      setChainStatus(`Loaded catalog from ${catalogURI}`);
    } catch (e:any) {
      setChainStatus(e?.message || "Load failed");
    }
  };

  const onImage = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewP(p => ({...p, image: String(reader.result || "")}));
    reader.readAsDataURL(file);
  };

  const uploadToIpfs = async (file?: File) => {
    if (!file) { setIpfsStatus("Choose an image file first."); return; }
    if (!ipfsToken.trim()) { setIpfsStatus("Add your Pinata JWT (free) to upload to IPFS. Image kept as local preview for now."); return; }
    try {
      setIpfsStatus("Uploading to IPFS...");
      const form = new FormData();
      form.append("file", file, file.name);
      const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        headers: { Authorization: `Bearer ${ipfsToken.trim()}` },
        body: form,
      });
      if (!res.ok) throw new Error(`IPFS upload failed (${res.status})`);
      const json = await res.json() as { IpfsHash?: string };
      if (!json.IpfsHash) throw new Error("No IPFS hash returned");
      const url = `https://gateway.pinata.cloud/ipfs/${json.IpfsHash}`;
      setNewP(p => ({...p, image: url}));
      setIpfsStatus(`Uploaded to IPFS: ${json.IpfsHash}`);
    } catch (e:any) {
      setIpfsStatus(e?.message || "IPFS upload failed. You can still paste an IPFS URL.");
    }
  };

  const accent = store.theme.accent || "#34d399";
  const font = FONTS[store.theme.font] || FONTS.modern;
  const light = store.theme.mode === "light";
  const panel = light ? "bg-white/90 border-slate-200 text-slate-900" : "bg-ink-900/50 border-ink-800 text-ink-100";
  const sub = light ? "text-slate-600" : "text-ink-400";
  const cardBg = light ? "bg-white border-slate-200" : (store.theme.cardStyle === "solid" ? "bg-ink-950 border-ink-800" : "bg-ink-900/60 border-ink-800");

  return (
    <Card className="lg:col-span-2">
      <SectionTitle right={<button className="btn btn-ghost btn-sm" onClick={()=>setShowCustomize(v=>!v)}>{showCustomize ? "Hide customize" : "Customize shop"}</button>}>Shop builder</SectionTitle>
      <p className={`mb-4 text-sm leading-6 ${sub}`}>Build your own shop: categories, product photos, names, prices, colors, and font. Saved locally on this device.</p>

      <div className="rounded-2xl border p-4 mb-5" style={{ borderColor: accent+"55", background: light ? `linear-gradient(180deg, ${accent}18, #ffffff)` : `linear-gradient(180deg, ${accent}22, rgba(2,6,23,0.2))`, fontFamily: font }}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em]" style={{color: accent}}>Your storefront</div>
            <h3 className={`mt-2 text-2xl font-bold ${light?"text-slate-900":"text-white"}`}>{store.name || "My OBS Shop"}</h3>
            <p className={`mt-1 text-sm ${sub}`}>{store.tagline}</p>
          </div>
          <div className="rounded-xl px-3 py-2 text-sm font-medium" style={{background: accent+"22", color: accent}}>Accepting OBS</div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {cats.map((c) => (
            <button key={c} onClick={()=>setActiveCat(c)} className="rounded-full px-3 py-1.5 text-xs font-medium border transition" style={activeCat===c ? {background: accent, color: "#04120c", borderColor: accent} : {borderColor: light?"#cbd5e1":"#334155", color: light?"#334155":"#cbd5e1"}}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {showCustomize && (
        <div className={`mb-5 rounded-2xl border p-4 ${panel}`}>
          <div className="label mb-3">Customize</div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Shop name"><input className="input" value={store.name} onChange={(e)=>setStore(s=>({...s,name:e.target.value}))} /></Field>
            <Field label="Tagline"><input className="input" value={store.tagline} onChange={(e)=>setStore(s=>({...s,tagline:e.target.value}))} /></Field>
            <Field label="Accent color"><div className="flex gap-2"><input type="color" className="h-10 w-12 rounded border border-ink-700 bg-transparent" value={store.theme.accent} onChange={(e)=>setStore(s=>({...s,theme:{...s.theme,accent:e.target.value}}))} /><input className="input" value={store.theme.accent} onChange={(e)=>setStore(s=>({...s,theme:{...s.theme,accent:e.target.value}}))} /></div></Field>
            <Field label="Font">
              <select className="input" value={store.theme.font} onChange={(e)=>setStore(s=>({...s,theme:{...s.theme,font:e.target.value}}))}>
                <option value="modern">Modern</option><option value="serif">Serif</option><option value="mono">Mono</option><option value="rounded">Rounded</option>
              </select>
            </Field>
            <Field label="Style">
              <select className="input" value={store.theme.mode} onChange={(e)=>setStore(s=>({...s,theme:{...s.theme,mode:e.target.value as any}}))}>
                <option value="dark">Dark</option><option value="light">Light</option>
              </select>
            </Field>
            <Field label="Cards">
              <select className="input" value={store.theme.cardStyle} onChange={(e)=>setStore(s=>({...s,theme:{...s.theme,cardStyle:e.target.value as any}}))}>
                <option value="glass">Glass</option><option value="solid">Solid</option>
              </select>
            </Field>
            <Field label="New category"><div className="flex gap-2"><input className="input" value={newCat} onChange={(e)=>setNewCat(e.target.value)} placeholder="e.g. Drinks" /><button className="btn btn-ghost btn-sm" onClick={addCategory}>Add</button></div></Field>
            <div>
              <div className="label mb-2">Categories</div>
              <div className="flex flex-wrap gap-2">{cats.filter(c=>c!=="All").map(c=>(<span key={c} className="chip">{c} <button className="ml-1 text-ink-500 hover:text-red-300" onClick={()=>removeCategory(c)}>×</button></span>))}</div>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-ink-800 bg-ink-950/40 p-3">
            <div className="label mb-2">On-chain backend (POSCatalog)</div>
            <p className="text-xs text-ink-500 mb-2">Saves your catalog IPFS URI on-chain for your connected wallet. POSCatalog: <span className="mono">0xd9551346d75fcaa4c4623817c244adebb3a23f2f</span></p>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
              <input className="input" value={catalogContract} onChange={(e)=>setCatalogContract(e.target.value.trim())} placeholder="POSCatalog contract address (0x...)" />
              <button className="btn btn-primary btn-sm w-full sm:w-auto" onClick={saveOnChain}>Save on-chain</button>
              <button className="btn btn-ghost btn-sm w-full sm:w-auto" onClick={loadOnChain}>Load from chain</button>
            </div>
            {chainStatus && <p className="mt-2 text-xs text-ink-300">{chainStatus}</p>}
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]" style={{fontFamily: font}}>
        <div>
          <div className="label mb-2">Products</div>
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((p) => (
              <div key={p.id} className={`overflow-hidden rounded-2xl border ${cardBg}`}>
                {p.image ? (
                  <img src={p.image} alt={p.name} className="h-36 w-full object-cover" />
                ) : (
                  <div className="flex h-36 w-full items-center justify-center text-4xl" style={{background: accent+"18"}}>{p.emoji}</div>
                )}
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className={`truncate text-sm font-semibold ${light?"text-slate-900":"text-ink-100"}`}>{p.name}</div>
                      <div className={`text-xs ${sub}`}>{p.category}{p.note ? ` · ${p.note}` : ""}</div>
                    </div>
                    <div className="mono text-sm font-medium" style={{color: accent}}>{p.price}</div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button className="btn btn-primary btn-sm" style={{background: accent, color:"#04120c"}} onClick={()=>addToCart(p.id)}>Add to order</button>
                    <button className="btn btn-ghost btn-sm px-2 text-ink-400 hover:text-red-300" onClick={()=>removeProduct(p.id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className={`mt-4 rounded-2xl border border-dashed p-4 ${light?"border-slate-300 bg-slate-50":"border-ink-700 bg-ink-900/30"}`}>
            <div className="label mb-3">Add a product</div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Name"><input className="input" value={newP.name} onChange={(e)=>setNewP(v=>({...v,name:e.target.value}))} placeholder="Product name" /></Field>
              <Field label="Price (OBS)"><input className="input" value={newP.price} onChange={(e)=>setNewP(v=>({...v,price:e.target.value.replace(/[^0-9.]/g,'')}))} placeholder="0.00" /></Field>
              <Field label="Category">
                <select className="input" value={newP.category} onChange={(e)=>setNewP(v=>({...v,category:e.target.value}))}>
                  {cats.filter(c=>c!=="All").map(c=><option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Emoji/icon"><input className="input" value={newP.emoji} onChange={(e)=>setNewP(v=>({...v,emoji:e.target.value}))} placeholder="🛍️" /></Field>
              <Field label="Image URL (optional)"><input className="input" value={newP.image} onChange={(e)=>setNewP(v=>({...v,image:e.target.value}))} placeholder="https://... or upload" /></Field>
              <Field label="Upload image"><input className="input" type="file" accept="image/*" onChange={(e)=>{ const f=e.target.files?.[0]; onImage(f); (window as any).__obsPosFile=f; }} /></Field>
              <div className="sm:col-span-2"><Field label="Short note (optional)"><input className="input" value={newP.note} onChange={(e)=>setNewP(v=>({...v,note:e.target.value}))} placeholder="Size, flavor, details..." /></Field></div>
            </div>
            <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3">
              <div className="label mb-2">IPFS image (optional)</div>
              <p className="mb-2 text-xs text-ink-500">For permanent product images, add a free Pinata JWT (stored locally) and upload. Or just paste an IPFS gateway URL above.</p>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <input className="input" value={ipfsToken} onChange={(e)=>setIpfsToken(e.target.value)} placeholder="Pinata JWT (optional, saved locally)" type="password" />
                <button className="btn btn-ghost btn-sm w-full sm:w-auto" onClick={()=>uploadToIpfs((window as any).__obsPosFile)}>Upload to IPFS</button>
              </div>
              {ipfsStatus && <p className="mt-2 text-xs text-ink-400">{ipfsStatus}</p>}
            </div>
            {newP.image && <img src={newP.image} alt="Preview" className="mt-3 h-24 w-24 rounded-xl object-cover border border-ink-700" />}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button className="btn btn-primary" style={{background: accent, color:"#04120c"}} onClick={addProduct}>Add product</button>
              <span className="text-xs text-ink-500">{address ? `Saving catalog for ${shortAddr(address,4)}` : "Connect wallet to save catalog per wallet"}</span>
            </div>
          </div>
        </div>

        <div className={`rounded-2xl border p-4 ${light?"bg-white border-slate-200":"border-emerald-500/20 bg-gradient-to-b from-emerald-500/10 to-ink-900/40"}`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="label">Current order</div>
              <div className={`mt-1 text-lg font-semibold ${light?"text-slate-900":"text-ink-100"}`}>{store.name}</div>
            </div>
            <span className="chip" style={{borderColor: accent+"55", color: accent}}>{count} item{count===1?"":"s"}</span>
          </div>
          <div className="mt-4 space-y-2">
            {Object.keys(cart).length === 0 ? (
              <div className={`rounded-xl border p-4 text-sm ${light?"border-slate-200 bg-slate-50 text-slate-500":"border-ink-800 bg-ink-950/40 text-ink-400"}`}>Add products to build an order.</div>
            ) : Object.entries(cart).map(([id, qty]) => {
              const p = products.find(x=>x.id===id); if(!p) return null;
              return (
                <div key={id} className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${light?"border-slate-200 bg-slate-50":"border-ink-800 bg-ink-950/40"}`}>
                  <div className="flex items-center gap-3">
                    {p.image ? <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <div className="text-xl">{p.emoji}</div>}
                    <div className={`text-sm ${light?"text-slate-800":"text-ink-200"}`}>{p.name} <span className={sub}>× {qty}</span></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="mono text-xs" style={{color: accent}}>{(Number(p.price||0)*qty).toFixed(2)} OBS</span>
                    <button className="btn btn-ghost btn-sm px-2" aria-label={`Remove one ${p.name}`} onClick={()=>dec(id)}>−</button>
                    <button className="btn btn-ghost btn-sm px-2" aria-label={`Add one ${p.name}`} onClick={()=>addToCart(id)}>+</button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className={`mt-4 border-t pt-4 ${light?"border-slate-200":"border-ink-800"}`}>
            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="label">Total</div>
                {summary && <div className={`mt-1 text-xs ${sub}`}>{summary}</div>}
              </div>
              <div className="text-right">
                <div className={`text-3xl font-semibold ${light?"text-slate-900":"text-ink-50"}`}>{total.toFixed(2)} <span className="text-base" style={{color: accent}}>OBS</span></div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn btn-primary" style={{background: accent, color:"#04120c"}} onClick={copyTotal}>{copied ? "Copied!" : "Copy total (OBS)"}</button>
              <button className="btn btn-ghost" onClick={clear}>Clear order</button>
            </div>

            <div className={`mt-4 rounded-xl border p-3 ${light?"border-slate-200 bg-slate-50":"border-ink-800 bg-ink-950/40"}`}>
              <div className="label mb-2">Checkout (OBS to shop owner)</div>
              <p className={`text-xs mb-2 ${sub}`}>Customer pays OBS directly to the shop owner wallet. Owner shows QR; customer scans/pays.</p>
              <Field label="Receive to (owner wallet)">
                <input className="input mono" value={receiveTo} onChange={(e)=>setReceiveTo(e.target.value.trim())} placeholder={address || "0x... owner wallet"} />
              </Field>
              <p className={`text-xs mt-1 ${sub}`}>Defaults to connected wallet. Funds go to this address.</p>
              {/^0x[0-9a-fA-F]{40}$/.test(receiveTo) && total > 0 && (
                <div className="flex flex-col items-center gap-2 py-3">
                  {qrDataUrl ? (
                    <img src={qrDataUrl} alt="OBS payment QR" className="rounded-xl bg-white p-2" width={220} height={220} />
                  ) : (
                    <div className="h-[220px] w-[220px] rounded-xl bg-ink-950/40 animate-pulse" />
                  )}
                  <div className={`text-xs text-center ${sub}`}>Scan to pay <span className="font-semibold" style={{color:accent}}>{total.toFixed(2)} OBS</span><br/><span className="mono">{shortAddr(receiveTo,6)}</span></div>
                  <div className={`text-[11px] text-center ${sub}`}>Arbitrum One · OBS token transfer</div>
                </div>
              )}
              <button
                className="btn btn-primary w-full mt-2"
                style={{background: accent, color:"#04120c"}}
                disabled={pqcPayBusy || !address || !/^0x[0-9a-fA-F]{40}$/.test(receiveTo) || total <= 0}
                onClick={payWithPqc}
              >{pqcPayBusy ? "Processing PQC checkout…" : `Pay ${total.toFixed(2)} OBS (PQC Checkout)`}</button>
              {(pqcPayStatus || pqcPay.error) && <p className={`mt-2 text-xs ${(pqcPay.error || pqcPayStatus).toLowerCase().includes("fail") || (pqcPay.error || pqcPayStatus).toLowerCase().includes("error") || (pqcPay.error || pqcPayStatus).toLowerCase().includes("revert") || (pqcPay.error || pqcPayStatus).toLowerCase().includes("reject") ? "text-red-300" : "text-emerald-300"}`}>{pqcPay.error || pqcPayStatus}</p>}
              {chainStatus && <p className={`mt-2 text-xs ${chainStatus.toLowerCase().includes("fail") || chainStatus.toLowerCase().includes("error") ? "text-red-300" : "text-emerald-300"}`}>{chainStatus}</p>}
              <p className={`mt-2 text-xs ${sub}`}>One button: signs PQC consent and submits the POS contract checkout on-chain (Arbitrum One). Owner wallet must be connected.</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
export default function PosPage() {
  const { data } = useReadMany("pos", [{ fn: "owner" }, { fn: "paused" }, { fn: "isMerchantRegistered", args: [NO_WALLET] }], { allowFailure: true });
  const owner = asAddress(data?.owner);
  return (
    <div>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-3"><TokenPair size={38} linked />OBS Point of Sale</span>}
        subtitle="A simple shop counter for small businesses: list products, build an order, and accept OBS on Arbitrum One. On-chain merchant registration and PQC consent tools are below."
        right={<LinkPill href="/console?contract=pos">Raw POS console</LinkPill>}
      />

      <div className="mb-5 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-4">
          <div className="text-2xl">🛍️</div>
          <div className="mt-2 text-sm font-semibold text-ink-100">1. Set up your shop</div>
          <p className="mt-1 text-xs leading-5 text-ink-400">Add products and prices in OBS. Your catalog is saved locally on this device.</p>
        </div>
        <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-4">
          <div className="text-2xl">🧾</div>
          <div className="mt-2 text-sm font-semibold text-ink-100">2. Build an order</div>
          <p className="mt-1 text-xs leading-5 text-ink-400">Tap products to add them, see the total instantly, and copy the OBS amount.</p>
        </div>
        <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-4">
          <div className="text-2xl">🔐</div>
          <div className="mt-2 text-sm font-semibold text-ink-100">3. Settle on-chain</div>
          <p className="mt-1 text-xs leading-5 text-ink-400">Register your merchant and use the POS consent/checkout tools to record payment on Arbitrum.</p>
        </div>
      </div>

      <StatGrid>
        <Stat label="Terminal" value={data?.paused === undefined ? "Unknown" : data?.paused ? "Paused" : "Online"} sub="POS contract status" tone={data?.paused === undefined ? undefined : data?.paused ? "warn" : "ok"} />
        <Stat label="Accepts" value="OBS" sub="on Arbitrum One" tone="ok" />
        <Stat label="Security" value="PQC + ECDSA" sub="WOTS+ consent proofs" tone="violet" />
        <Stat label="Fees" value="On-chain" sub="no card processor" />
      </StatGrid>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Storefront />
        <Card>
          <SectionTitle right={<span className="chip chip-emerald">simple checkout</span>}>Customer checkout</SectionTitle>
          <p className="text-sm leading-6 text-ink-400 mb-3">Owner connects wallet. Customer scans the QR or taps Pay OBS — funds go directly to the owner wallet on Arbitrum One.</p>
          <div className="rounded-xl border border-ink-800 bg-ink-900/50 p-3 text-sm text-ink-300 space-y-2">
            <div><span className="text-ink-500">Owner wallet: </span><span className="mono text-xs">{owner || "Connect wallet"}</span></div>
            <div><span className="text-ink-500">Payment: </span>OBS (ERC20) direct transfer</div>
            <div><span className="text-ink-500">QR: </span>shown in the order panel when total &gt; 0</div>
          </div>
        </Card>
      </div>

      <details className="mt-5 rounded-2xl border border-ink-800 bg-ink-900/30 p-4">
        <summary className="cursor-pointer text-sm font-semibold text-ink-100">Advanced POS (on-chain PQC consent / merchant / admin)</summary>
        <p className="mt-2 text-xs text-ink-400">For on-chain POS contract operations (merchant registration, PQC consent proof checkout, replay protection, admin). Most shops only need the QR + Pay OBS checkout above.</p>
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <TerminalCard />
          <MerchantStation />
          <ConsentPanel />
          <ReplayInspector />
          <MerchantOpsPanel />
          <AdminPanel owner={owner} />
        </div>
      </details>
    </div>
  );
}
