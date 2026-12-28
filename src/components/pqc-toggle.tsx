"use client";

import { useEffect, useState } from "react";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { CONTRACTS } from "@/lib/contracts";
import { useAction, useRead } from "@/lib/hooks";
import { loanPkHashFor } from "@/lib/wots";
import { ActionBanner } from "@/components/ui";
import { buildObsWotsTree, obsWotsMaster } from "@/lib/obs-wots";

const STORAGE_KEY = "obscura:pqc-enabled:v1";
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;

function readStored() {
  if (typeof window === "undefined") return false;
  try { return window.localStorage.getItem(STORAGE_KEY) === "1"; } catch { return false; }
}
const SYNC_EVENT = "obscura:pqc-sync";
function writeStored(on: boolean) {
  try {
    if (on) window.localStorage.setItem(STORAGE_KEY, "1");
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignore */ }
  try { window.dispatchEvent(new Event(SYNC_EVENT)); } catch { /* ignore */ }
}

/**
 * Global PQC toggle.
 *
 * - On-chain: registers the wallet's WOTS+ key on the Loan contract when not
 *   enrolled (the only user-enrollable PQC registry in the deployed suite).
 *   Loan enrollment is permanent on-chain.
 * - UI-wide: enables PQC consent signing for every contract interaction
 *   (deterministic per-user/per-contract WOTS+ attestations via src/lib/pqc.ts).
 * - DAO robot PQC is admin-configured on-chain (separate from user toggle).
 *
 * One button controls the user-side PQC posture across the UI.
 */
export function PqcToggle({ compact = false }: { compact?: boolean }) {
  const { address } = useAccount();
  const action = useAction();
  const [enabled, setEnabled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setEnabled(readStored()); setMounted(true); }, []);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) setEnabled(readStored()); };
    const onSync = () => setEnabled(readStored());
    window.addEventListener("storage", onStorage);
    window.addEventListener(SYNC_EVENT, onSync);
    return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(SYNC_EVENT, onSync); };
  }, []);

  const { data: loanEnrolled } = useRead<boolean>("loan", "isPqcEnrolled", [address ?? NO_WALLET], {
    refetchInterval: 15_000,
    staleTime: 0,
  });
  const { data: obsRoot } = useRead<`0x${string}`>("obs", "wotsActiveMerkleRoot", [address ?? NO_WALLET], {
    refetchInterval: 15_000,
    staleTime: 0,
  });
  const hasObsRoot = typeof obsRoot === "string" && /^0x[0-9a-fA-F]{64}$/.test(obsRoot) && !/^0x0{64}$/i.test(obsRoot);
  const on = enabled || (mounted && loanEnrolled === true);
  const needsOnChainEnroll = mounted && !!address && loanEnrolled === false;
  const needsObsRoot = mounted && !!address && !hasObsRoot;

  const turnOn = async () => {
    setEnabled(true);
    writeStored(true);
    // Register OBS WOTS+ root on-chain (enables real pqcTransfer proofs for this wallet).
    if (needsObsRoot && address) {
      const tree = buildObsWotsTree(obsWotsMaster(address, CONTRACTS.obs.address));
      await action.write({
        contract: "obs",
        fn: "registerWotsMerkleRoot",
        args: [tree.root, tree.height],
      });
    }
    // Register the on-chain loan PQC key when missing.
    if (needsOnChainEnroll && address) {
      await action.write({
        contract: "loan",
        fn: "registerPqcKey",
        args: [loanPkHashFor(address, CONTRACTS.loan.address, 0)],
      });
    }
  };

  const label = on ? "PQC on" : "PQC off";
  const detail = !address
    ? "Connect a wallet to register PQC on-chain (OBS WOTS root + loan registry)."
    : "When ON: registers OBS WOTS+ root and loan PQC key on-chain (wallet txs), and enables PQC mode across UI. Turning OFF only disables UI mode; on-chain registrations remain."


  if (compact) {
    return (
      <div className={`flex items-center gap-2 rounded-full border px-2 py-1.5 ${on ? "border-violet-400/50 bg-violet-500/10" : "border-ink-700 bg-ink-900/60"}`}>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Enable PQC for all contracts"
          disabled={action.isPending}
          onClick={() => { if (!on || needsOnChainEnroll || needsObsRoot) void turnOn(); else { setEnabled(false); writeStored(false); } }}
          className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.7)]" : "bg-ink-700"} ${action.isPending ? "opacity-70" : "cursor-pointer"}`}
          title={detail}
        >
          <span className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} />
        </button>
        <span className={`min-w-[3.5rem] text-xs font-semibold tracking-wide ${on ? "text-violet-200" : "text-ink-400"}`}>
          {action.isPending ? "SETUP…" : (needsOnChainEnroll || needsObsRoot) ? "SETUP" : on ? "PQC ON" : "PQC OFF"}
        </span>
        <span className={`h-2 w-2 rounded-full ${on ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" : "bg-ink-600"}`} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className={`rounded-xl border p-3 ${on ? "border-violet-400/40 bg-violet-500/10 shadow-[0_0_0_1px_rgba(139,92,246,0.15)]" : "border-ink-700 bg-ink-900/40"}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink-100">
            <span>PQC security</span>
            <span className="text-violet-300">· WOTS+</span>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${(needsOnChainEnroll || needsObsRoot) ? "bg-amber-500/25 text-amber-200" : on ? "bg-violet-500/25 text-violet-100" : "bg-ink-800 text-ink-400"}`}>
              {action.isPending ? "SETUP…" : (needsOnChainEnroll || needsObsRoot) ? "SETUP NEEDED" : on ? "ON" : "OFF"}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-5 text-ink-400">
            {detail} DAO robot PQC keys are admin-configured on-chain.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Enable PQC for all contracts"
          disabled={action.isPending}
          onClick={() => { if (!on || needsOnChainEnroll || needsObsRoot) void turnOn(); else { setEnabled(false); writeStored(false); } }}
          className={`relative h-10 w-14 shrink-0 rounded-full transition ${on ? "bg-violet-500 shadow-[0_0_14px_rgba(139,92,246,0.75)]" : "bg-ink-700"} ${action.isPending ? "opacity-70" : "cursor-pointer hover:bg-violet-400/70"}`}
          title={on ? "PQC enabled - click to turn off UI mode" : "Enable PQC"}
        >
          <span className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-all ${on ? "left-8" : "left-1"}`} />
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
        <span className={`chip ${on ? "chip-ok" : ""}`}>UI PQC mode: {on ? "on" : "off"}</span>
        <span className="chip chip-ok">OBS WOTS verifier: connected</span>
        <span className={`chip ${hasObsRoot ? "chip-ok" : ""}`}>OBS WOTS root: {hasObsRoot ? "registered on-chain" : "not registered"}</span>
        <span className={`chip ${loanEnrolled === true ? "chip-ok" : ""}`}>Loan registry: {loanEnrolled === true ? "enrolled on-chain" : loanEnrolled === false ? "not enrolled" : "checking"}</span>
        <span className="chip">DAO robot PQC: admin-set on-chain</span>
      </div>
      <ActionBanner {...action} onReset={action.reset} successText="PQC on-chain setup tx submitted. UI PQC mode is ON (you can toggle UI mode off/on; on-chain registrations stay)." />
    </div>
  );
}
