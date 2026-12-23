"use client";

import { useState } from "react";
import { useBlock } from "wagmi";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { Card, LinkPill, PageHeader, Row, SectionTitle, Stat, StatGrid } from "@/components/ui";
import { TokenPair } from "@/components/token-images";
import { CONTRACTS, CONTRACT_LIST, type ContractKey } from "@/lib/contracts";
import { PqcConsent } from "@/components/pqc-consent";
import { useAction, useReadMany } from "@/lib/hooks";
import { loanPkHashFor } from "@/lib/wots";
import type { Address } from "viem";
import { fmt, shortAddr } from "@/lib/format";
import { ActionBanner } from "@/components/ui";

/** Placeholder for "no wallet": never a contract or a real holder. */
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;

const zeroAddr = "0x0000000000000000000000000000000000000000";

function addrOr(v: unknown): string {
  if (typeof v === "string" && v.startsWith("0x") && v.length >= 42) return v;
  if (typeof v === "bigint") return "0x" + v.toString(16).padStart(40, "0");
  return zeroAddr;
}

function hex32(v: unknown): string {
  if (typeof v === "string" && v.startsWith("0x")) return v;
  if (typeof v === "bigint") return "0x" + v.toString(16).padStart(64, "0");
  return `0x${"00".repeat(32)}`;
}

/** Loan PQC enrollment: the only permissionless "toggle on PQC" flow. */
function LoanPqcToggle({ who }: { who?: string }) {
  const { data, error } = useReadMany(
    "loan",
    [
      { fn: "isPqcEnrolled", args: [who ?? NO_WALLET] },
      { fn: "pqcKeyHash", args: [who ?? NO_WALLET] },
      { fn: "pqcNonce", args: [who ?? NO_WALLET] },
    ],
    // Enrollment is per wallet: without one the placeholder must not be read
    // or shown as if it were the visitor's account.
    { enabled: !!who },
  );
  const action = useAction();
  const [busy, setBusy] = useState(false);
  const readError = error ? (
    <p className="mt-2 text-xs leading-5 text-red-300">Could not read loan PQC state: {error.message}</p>
  ) : null;
  const enrolled = !!who && data?.isPqcEnrolled === true;
  const nonce = typeof data?.pqcNonce === "bigint" ? data.pqcNonce : 0n;
  // Unenrolled accounts read back bytes32(0) - a truthy string. Treat it as
  // "no commitment" or the enable button is permanently disabled.
  const ZERO32 = `0x${"0".repeat(64)}`;
  const pkComputed =
    typeof data?.pqcKeyHash === "string" && data.pqcKeyHash !== ZERO32 ? data.pqcKeyHash : null;

  if (enrolled) {
    return (
      <Card>
        <SectionTitle right={<span className="chip chip-violet">permanent · irreversible</span>}>Loan PQC enrollment</SectionTitle>
        <Row k="Enrolled" v={<span className="text-emerald-300">Yes</span>} />
        <Row k="PQC key hash" v={hex32(pkComputed)} />
        <Row k="Nonce" v={fmt(nonce, 0, 0)} />
        <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs leading-5 text-emerald-100/80">
          This wallet is permanently enrolled in loan PQC. There is no on-chain unregister.
        </div>
        {readError}
      </Card>
    );
  }

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">permanent · irreversible</span>}>Loan PQC enrollment</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Enroling is irreversible: <span className="mono">registerPqcKey(bytes32)</span> stores
        your WOTS+ public-key commitment for the account. After that, every value-moving loan
        action (<span className="mono">stake</span>, <span className="mono">unstake</span>,{" "}
        <span className="mono">requestLoan</span>, <span className="mono">repay</span>,{" "}
        <span className="mono">payInterest</span>) additionally requires a valid WOTS+
        signature over the action digest, and the key rotates to its successor on every action.
      </p>
      <p className="mt-2 text-xs leading-5 text-ink-500">
        Honest scope: the WOTS+ key chain is derived from your public wallet address, so it
        adds a second, post-quantum-style check inside the contract but is not an independent
        identity proof. Enrollment is permanent.
      </p>
      <button
        className="btn btn-violet w-full"
        disabled={busy || !who}
        onClick={() => {
          if (!who) return;
          setBusy(true);
          const computed = loanPkHashFor(who as Address, CONTRACTS.loan.address, 0);
          void action.write({ contract: "loan", fn: "registerPqcKey", args: [computed] }).finally(() => setBusy(false));
        }}
      >
        Enable PQC for this wallet
      </button>
      <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3 text-xs leading-5 text-ink-500">
        Commitment to register:{" "}
        {who ? (
          <span className="mono break-all text-ink-300">{hex32(loanPkHashFor(who as Address, CONTRACTS.loan.address, 0))}</span>
        ) : (
          <span>connect a wallet to derive it.</span>
        )}
      </div>
      <ActionBanner {...action} onReset={action.reset} successText="PQC key registered" />
      {readError}
    </Card>
  );
}

/** Admin-only contract PQC verifier configuration (Corral). */
function CorralPqcControls({ master, pqcVerifier, robotReady, sealed, readError }: { master?: string; pqcVerifier?: unknown; robotReady?: boolean | null; sealed?: boolean | null; readError?: string }) {
  const { address } = useAccount();
  const action = useAction();
  const isMaster = !!address && !!master && address.toLowerCase() === master.toLowerCase();
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-warn">master wallet only</span>}>Corral PQC verifier</SectionTitle>
      <Row k="Configured verifier" v={<span className="mono text-xs">{pqcVerifier === undefined ? "Unknown" : addrOr(pqcVerifier)}</span>} />
      <Row k="Robot configured" v={robotReady == null ? <span className="text-ink-400">Unknown</span> : robotReady ? <span className="text-emerald-300">Yes</span> : <span className="text-amber-300">No</span>} />
      <Row k="Sealed forever" v={sealed == null ? <span className="text-ink-400">Unknown</span> : sealed ? <span className="text-red-300">Yes</span> : <span className="text-ink-300">No</span>} />
      {readError && <p className="mt-2 text-xs leading-5 text-red-300">Could not read Corral state: {readError}</p>}
      <div className="mt-4 space-y-2">
        <button
          className="btn btn-violet w-full"
          disabled={!isMaster || action.isPending}
          onClick={() => void action.write({ contract: "corral", fn: "setPQCVerifier", args: [CONTRACTS.wots.address] })}
        >
          Set WOTS+ verifier (master)
        </button>
        <button
          className="btn btn-danger w-full"
          disabled={!isMaster || robotReady !== true || sealed !== false || action.isPending}
          onClick={() => {
            if (!window.confirm("Seal Corral forever?\n\nThis permanently revokes every future update to the Corral robot/verifier configuration. It cannot be undone.")) return;
            void action.write({ contract: "corral", fn: "revokeUpdatesAndSealForever", args: [] });
          }}
        >
          Seal Corral forever (master)
        </button>
        {!isMaster && <div className="text-xs leading-5 text-ink-500">Only the master controller wallet can call these.</div>}
        {isMaster && robotReady === false && <div className="text-xs leading-5 text-amber-300">Robot must be configured before sealing.</div>}
      </div>
      <ActionBanner {...action} onReset={action.reset} />
    </Card>
  );
}

/** OBS verifier timelock state + the three signed entry points. */
function ObsPqcControls({ pqVerifier, pending, activation, readError }: { pqVerifier?: unknown; pending?: unknown; activation?: unknown; readError?: string }) {
  const { address } = useAccount();
  const action = useAction();
  const [newVerifier, setNewVerifier] = useState<string>(CONTRACTS.wots.address);
  // On-chain clock (no Date.now during render): timelock comparisons use the
  // latest Arbitrum block timestamp once a pending verifier exists.
  const { data: block } = useBlock({ watch: true });

  const verifierAddr = addrOr(pqVerifier);
  const pendingAddr = addrOr(pending);
  const verifierKnown = pqVerifier !== undefined;
  const pendingKnown = pending !== undefined;
  const isZero = (a: string) => a.toLowerCase() === zeroAddr;
  // The decompiled bytecode requires msg.sender == pqVerifier for schedule/cancel.
  const isVerifier = !!address && verifierKnown && !isZero(verifierAddr) && address.toLowerCase() === verifierAddr.toLowerCase();
  const activationTs = typeof activation === "bigint" ? activation : 0n;
  const nowTs = block?.timestamp ?? 0n;
  const pendingSet = pendingKnown && !isZero(pendingAddr);
  const canFinalize = pendingSet && activationTs > 0n && nowTs >= activationTs;
  const wait = activationTs > nowTs ? activationTs - nowTs : 0n;

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-warn">wallet-signed</span>}>OBS PQC permanence</SectionTitle>
      <Row k="pqVerifier" v={<span className="mono text-xs">{verifierKnown ? verifierAddr : "Unknown"}</span>} />
      <Row k="Pending verifier" v={<span className="mono text-xs">{pendingKnown ? pendingAddr : "Unknown"}</span>} />
      <Row k="Activation timestamp" v={activation === undefined ? "Unknown" : fmt(activationTs, 0, 0)} />
      <Row k="Timelock remaining" v={!pendingKnown ? "Unknown" : pendingSet ? (wait > 0n ? `${fmt(wait, 0, 0)}s` : "elapsed") : "no pending verifier"} />

      <div className="mt-4 space-y-2">
        <label className="block">
          <span className="label">WOTS+ verifier address</span>
          <input className="input mt-1.5" value={newVerifier} onChange={(e) => setNewVerifier(e.target.value.trim())} spellCheck={false} />
        </label>
        <button
          className="btn btn-violet w-full"
          disabled={!isVerifier || !/^0x[0-9a-fA-F]{40}$/.test(newVerifier) || newVerifier.toLowerCase() === zeroAddr || action.isPending}
          onClick={() => {
            if (!window.confirm("Call selector 0xc3893d54 (inferred: schedule a new WOTS+ verifier with a 7-day timelock). Its semantics were recovered from bytecode, not source. Continue?")) return;
            void action.write({ contract: "obs", fn: "Unresolved_c3893d54", args: [newVerifier] });
          }}
        >
          1 · Schedule verifier (caller must be pqVerifier)
        </button>
        <button
          className="btn btn-danger w-full"
          disabled={!isVerifier || !pendingSet || action.isPending}
          onClick={() => {
            if (!window.confirm("Call selector 0x4f9b281e (inferred: cancel the pending verifier change). Its semantics were recovered from bytecode, not source. Continue?")) return;
            void action.write({ contract: "obs", fn: "Unresolved_4f9b281e", args: [] });
          }}
        >
          2 · Cancel pending verifier
        </button>
        <button
          className="btn btn-primary w-full"
          disabled={!canFinalize || action.isPending}
          onClick={() => {
            if (!window.confirm("Call selector 0x87aa8799 (inferred: finalize the pending verifier after the timelock). Its semantics were recovered from bytecode, not source. Continue?")) return;
            void action.write({ contract: "obs", fn: "Unresolved_87aa8799", args: [] });
          }}
        >
          3 · Finalize after 7-day timelock
        </button>
      </div>
      <ActionBanner {...action} onReset={action.reset} successText="Verifier transaction confirmed" />
      {readError && <p className="mt-2 text-xs leading-5 text-red-300">Could not read OBS verifier state: {readError}</p>}

      <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3 text-xs leading-5 text-ink-500">
        {!verifierKnown ? (
          <>
            <span className="text-amber-300">pqVerifier could not be read</span> from the chain right now,
            so schedule/cancel stay disabled until the read succeeds.
          </>
        ) : isZero(verifierAddr) ? (
          <>
            <span className="text-amber-300">pqVerifier is unset (zero)</span>, and the bytecode requires
            the caller to <em>be</em> pqVerifier for schedule/cancel. No wallet can satisfy that today,
            so the buttons stay disabled until contract logic sets a verifier.
          </>
        ) : (
          <>Schedule/cancel are callable only by the wallet at pqVerifier ({shortAddr(verifierAddr, 6)}).</>
        )}{" "}
        Finalize is only valid after a pending verifier is scheduled and the 7-day timelock
        (<span className="mono">Unresolved_b1c8fffb</span>) elapses. Nothing here is a UI switch:
        each step is a signed on-chain transaction, and permanence depends on the deployed contract logic.
      </div>
    </Card>
  );
}

/** Iskon immutable PQC configuration state. */
function IskonPqcState({ verifier, robot, updatable, immutable, readError }: { verifier?: unknown; robot?: unknown; updatable?: unknown; immutable?: unknown; readError?: string }) {
  return (
    <Card>
      <SectionTitle>Iskon PQC configuration</SectionTitle>
      <Row k="Verifier linked" v={verifier === undefined ? "Unknown" : addrOr(verifier)} />
      <Row k="Robot configured" v={robot === undefined ? "Unknown" : addrOr(robot)} />
      <Row k="Config updatable" v={updatable === undefined ? <span className="text-ink-400">Unknown</span> : updatable ? <span className="text-emerald-300">Yes</span> : <span className="text-amber-300">No</span>} />
      <Row k="Fully immutable" v={immutable === undefined ? <span className="text-ink-400">Unknown</span> : immutable ? <span className="text-red-300">Yes</span> : <span className="text-ink-300">No</span>} />
      {readError && <p className="mt-2 text-xs leading-5 text-red-300">Could not read Iskon PQC state: {readError}</p>}
      <div className="mt-3 rounded-xl border border-ink-800 bg-ink-950/40 p-3 text-xs leading-5 text-ink-500">
        <span className="mono">revokeRobotConfigUpdates()</span> is master-only and has a 7-day
        delay after the last key change before it permanently locks robot + PQC keys.
      </div>
    </Card>
  );
}

/** Live verifier wiring for every contract: on-chain hook or local-only. */
function VerifierStatusCard({
  obsVerifier,
  corralVerifier,
  iskonVerifier,
  loanEnrolled,
}: {
  obsVerifier: unknown;
  corralVerifier: unknown;
  iskonVerifier: unknown;
  loanEnrolled?: boolean;
}) {
  const { data: pos, error: posError } = useReadMany("pos", [{ fn: "pqcVerifier" }]);
  const posAddr =
    typeof pos?.pqcVerifier === "bigint"
      ? "0x" + pos.pqcVerifier.toString(16).padStart(40, "0")
      : addrOr(pos?.pqcVerifier);
  const isWots = (a: string) => a.toLowerCase() === CONTRACTS.wots.address.toLowerCase();
  const row = (name: string, addr: string, note: string) => (
    <Row
      k={name}
      v={
        <span className="text-xs">
          <span className="mono">{shortAddr(addr, 6)}</span>{" "}
          <span className={isWots(addr) ? "text-emerald-300" : "text-amber-300"}>{note}</span>
        </span>
      }
    />
  );
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">every contract</span>}>PQC verifier wiring</SectionTitle>
      {row("OBS pqVerifier (timelock governor)", addrOr(obsVerifier), "EOA — transfers stay wallet-signed")}
      {row("POS pqcVerifier", posAddr, isWots(posAddr) ? "WOTS+ on-chain" : "check")}
      {row("Corral pqcVerifier", addrOr(corralVerifier), isWots(addrOr(corralVerifier)) ? "WOTS+ on-chain" : "check")}
      {row("Iskon obsWotsVerifier", addrOr(iskonVerifier), isWots(addrOr(iskonVerifier)) ? "WOTS+ on-chain" : "check")}
      <Row
        k="Loan market (your wallet)"
        v={
          loanEnrolled === undefined ? (
            <span className="text-ink-500">Connect a wallet</span>
          ) : loanEnrolled ? (
            <span className="text-emerald-300">Enrolled — WOTS on every action</span>
          ) : (
            <span className="text-amber-300">Not enrolled — enroll in the card above</span>
          )
        }
      />
      <Row k="Bee · Grow · DAC · Forest · Ant" v={<span className="text-xs text-ink-400">no verifier hook — local consent attestation (signer below)</span>} />
      {posError && <p className="mt-2 text-xs leading-5 text-red-300">Could not read POS verifier: {posError.message}</p>}
      <p className="mt-3 text-xs leading-5 text-ink-500">
        On-chain WOTS verification covers POS consent proofs, Corral/Iskon PQC actions and
        enrolled loan actions. Everything else is attested locally with the same key scheme;
        the underlying Arbitrum transactions remain ECDSA-signed by your wallet.
      </p>
    </Card>
  );
}

/** Universal signer: any contract × any action → WOTS consent proof. */
function UniversalPqcSigner() {
  const [contractKey, setContractKey] = useState<ContractKey>("obs");
  const [action, setAction] = useState("transfer");
  const [arg1s, setArg1s] = useState("0");
  const [arg2s, setArg2s] = useState("0");
  const parseBig = (s: string) => {
    try { return BigInt(s.trim() || "0"); } catch { return 0n; }
  };
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">universal</span>}>Universal PQC consent signer</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        Produce a WOTS+ consent signature for any contract and action with your derived key
        chain — the same scheme the loan market verifies on-chain. Use it wherever a flow
        asks for post-quantum consent material.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">Contract</span>
          <select className="input mt-1.5" value={contractKey} onChange={(e) => setContractKey(e.target.value as ContractKey)}>
            {CONTRACT_LIST.map((c) => (
              <option key={c.key} value={c.key}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Action</span>
          <input className="input mt-1.5" value={action} onChange={(e) => setAction(e.target.value)} placeholder="transfer / vote / checkout…" spellCheck={false} />
        </label>
        <label className="block">
          <span className="label">arg1 (uint256)</span>
          <input className="input mt-1.5 mono" value={arg1s} onChange={(e) => setArg1s(e.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" />
        </label>
        <label className="block">
          <span className="label">arg2 (uint256)</span>
          <input className="input mt-1.5 mono" value={arg2s} onChange={(e) => setArg2s(e.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" />
        </label>
      </div>
      <PqcConsent
        contract={contractKey}
        action={action.trim() || "action"}
        arg1={parseBig(arg1s)}
        arg2={parseBig(arg2s)}
        label="Sign with my PQC key"
      />
    </Card>
  );
}

export default function PqcPage() {
  const { address } = useAccount();
  const who = address ?? NO_WALLET;

  const { data: loan } = useReadMany(
    "loan",
    [
      { fn: "isPqcEnrolled", args: [who] },
      { fn: "pqcKeyHash", args: [who] },
    ],
    { enabled: !!address },
  );
  const { data: obs, error: obsError } = useReadMany("obs", [
    { fn: "pqVerifier" },
    { fn: "Unresolved_4d4dc1c4" },
    { fn: "Unresolved_b1c8fffb" },
  ]);
  const { data: corral, error: corralError } = useReadMany("corral", [
    { fn: "pqcVerifier" },
    { fn: "sealedForever" },
    { fn: "robotConfigured" },
    { fn: "MASTER_CONTROLLER_WALLET" },
  ]);
  const { data: iskon, error: iskonError } = useReadMany("iskon", [
    { fn: "isFullyImmutable" },
    { fn: "robotConfigUpdatable" },
    { fn: "obsWotsVerifier" },
    { fn: "connectedRoomieRobotAddress" },
  ]);

  const obsVerifier = addrOr(obs?.pqVerifier);
  const obsVerifierKnown = obs?.pqVerifier !== undefined;
  const loanEnrolled = loan?.isPqcEnrolled;
  const loanKnown = typeof loanEnrolled === "boolean";
  const corralSealed = typeof corral?.sealedForever === "boolean" ? corral.sealedForever : null;
  const corralVerifier = addrOr(corral?.pqcVerifier);
  const corralVerifierKnown = corral?.pqcVerifier !== undefined;
  const isWots = (a: string) => a.toLowerCase() === CONTRACTS.wots.address.toLowerCase();

  return (
    <div>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-3"><TokenPair size={38} linked />PQC control center</span>}
        subtitle="Live post-quantum control surface for OBS, the loan market, Corral and Iskon. Ordinary EOA transactions are NOT post-quantum signed; this page only shows what the contracts actually allow."
        right={<LinkPill href="/console?contract=loan">Raw loan console</LinkPill>}
      />
      <StatGrid>
        <Stat label="WOTS+ verifier" value={shortAddr(CONTRACTS.wots.address, 8)} sub="Canonical verifier" tone="violet" />
        <Stat
          label="OBS pqVerifier"
          value={!obsVerifierKnown ? "Unknown" : obsVerifier === zeroAddr ? "unset" : shortAddr(obsVerifier, 8)}
          sub="Verifier link"
          tone={!obsVerifierKnown ? undefined : obsVerifier === zeroAddr ? "warn" : "ok"}
        />
        <Stat
          label="Loan PQC enrolled"
          value={!address ? "Connect a wallet" : !loanKnown ? "Unknown" : loanEnrolled ? "Yes" : "No"}
          sub={address ? "For connected wallet" : "No wallet connected"}
          tone={!address || !loanKnown ? undefined : loanEnrolled ? "ok" : "warn"}
        />
        <Stat
          label="Corral sealed"
          value={corralSealed == null ? "Unknown" : corralSealed ? "Yes" : "No"}
          sub="IRREVERSIBLE"
          tone={corralSealed ? "bad" : undefined}
        />
      </StatGrid>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <LoanPqcToggle who={address} />
        <CorralPqcControls
          master={addrOr(corral?.MASTER_CONTROLLER_WALLET)}
          pqcVerifier={corral?.pqcVerifier}
          robotReady={typeof corral?.robotConfigured === "boolean" ? corral.robotConfigured : null}
          sealed={corralSealed}
          readError={corralError?.message}
        />
        <ObsPqcControls pqVerifier={obs?.pqVerifier} pending={obs?.Unresolved_4d4dc1c4} activation={obs?.Unresolved_b1c8fffb} readError={obsError?.message} />
        <IskonPqcState
          verifier={iskon?.obsWotsVerifier}
          robot={iskon?.connectedRoomieRobotAddress}
          updatable={iskon?.robotConfigUpdatable}
          immutable={iskon?.isFullyImmutable}
          readError={iskonError?.message}
        />
        <VerifierStatusCard
          obsVerifier={obs?.pqVerifier}
          corralVerifier={corral?.pqcVerifier}
          iskonVerifier={iskon?.obsWotsVerifier}
          loanEnrolled={address ? loan?.isPqcEnrolled === true : undefined}
        />
        <UniversalPqcSigner />
        <Card>
          <SectionTitle>Contract-level verifier wiring</SectionTitle>
          <Row k="WOTS+ verifier" v={shortAddr(CONTRACTS.wots.address, 8)} />
          <Row k="Corral pqcVerifier" v={corralVerifierKnown ? corralVerifier : "Unknown"} />
          <Row k="Iskon obsWotsVerifier" v={addrOr(iskon?.obsWotsVerifier)} />
          <div className="mt-3 text-xs leading-5 text-ink-500">
            POS always carries the canonical WOTS+ verifier constant.{" "}
            {!corralVerifierKnown
              ? "Corral's live pqcVerifier could not be read right now."
              : isWots(corralVerifier)
                ? "Corral's live pqcVerifier is the canonical WOTS+ verifier."
                : corralVerifier === zeroAddr
                  ? "Corral's live pqcVerifier is unset (zero address)."
                  : `Corral's live pqcVerifier is ${shortAddr(corralVerifier, 6)} — not the canonical WOTS+ verifier.`}{" "}
            Loan carries its own WOTS+ verifier internally (see the loan PQC enrollment).
          </div>
        </Card>
      </div>
      <div className="mt-6 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 text-xs leading-5 text-violet-100/80">
        Security boundary: on-chain WOTS verification protects application calls only. It does not
        change Arbitrum consensus, and ordinary EOA transactions are not post-quantum signed.
      </div>
    </div>
  );
}
