"use client";

import { useEffect, useState } from "react";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { CONTRACTS } from "@/lib/contracts";
import { useAction, useRead } from "@/lib/hooks";
import { loanPkHashFor } from "@/lib/wots";
import { ActionBanner } from "@/components/ui";
import { buildObsWotsTree, obsWotsMaster } from "@/lib/obs-wots";
import { usePublicClient } from "wagmi";

const STORAGE_KEY = "obscura:pqc-enabled:v1";
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;
const SYNC_EVENT = "obscura:pqc-sync";

function readStored() {
  if (typeof window === "undefined") return false;
  try { return window.localStorage.getItem(STORAGE_KEY) === "1"; } catch { return false; }
}
function writeStored(on: boolean) {
  try {
    if (on) window.localStorage.setItem(STORAGE_KEY, "1");
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignore */ }
  try { window.dispatchEvent(new Event(SYNC_EVENT)); } catch { /* ignore */ }
}

export function PqcToggle({ compact = false }: { compact?: boolean }) {
  const { address } = useAccount();
  const action = useAction();
  const publicClient = usePublicClient();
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

  const { data: loanEnrolled } = useRead<boolean>("loan", "isPqcEnrolled", [address ?? NO_WALLET], { refetchInterval: 15_000, staleTime: 0 });
  const { data: obsRoot } = useRead<`0x${string}`>("obs", "wotsActiveMerkleRoot", [address ?? NO_WALLET], { refetchInterval: 15_000, staleTime: 0 });
  const { data: obsNextRoot } = useRead<`0x${string}`>("obs", "wotsNextMerkleRoot", [address ?? NO_WALLET], { refetchInterval: 15_000, staleTime: 0 });

  const hasObsRoot = typeof obsRoot === "string" && /^0x[0-9a-fA-F]{64}$/.test(obsRoot) && !/^0x0{64}$/i.test(obsRoot);
  const hasNextRoot = typeof obsNextRoot === "string" && /^0x[0-9a-fA-F]{64}$/.test(obsNextRoot) && !/^0x0{64}$/i.test(obsNextRoot);
  const setupComplete = mounted && !!address && hasObsRoot && loanEnrolled === true;
  // Switch reflects actual PQC mode. It lights ON when mode is ON (and we show setup status separately).
  const on = enabled;
  const needsSetup = mounted && !!address && (!hasObsRoot || loanEnrolled === false);

  const setupMissing = async () => {
    if (!address || !publicClient) return false;
    const { obsAbi } = await import("@/lib/abis/obs");
    const { loanAbi } = await import("@/lib/abis/loan");
    const [rootNow, nextNow, enrolledNow] = await Promise.all([
      publicClient.readContract({ address: CONTRACTS.obs.address, abi: obsAbi, functionName: "wotsActiveMerkleRoot", args: [address] }).catch(() => "0x" + "00".repeat(32)),
      publicClient.readContract({ address: CONTRACTS.obs.address, abi: obsAbi, functionName: "wotsNextMerkleRoot", args: [address] }).catch(() => "0x" + "00".repeat(32)),
      publicClient.readContract({ address: CONTRACTS.loan.address, abi: loanAbi, functionName: "isPqcEnrolled", args: [address] }).catch(() => false),
    ]);
    const hasRootNow = typeof rootNow === "string" && /^0x[0-9a-fA-F]{64}$/.test(rootNow) && !/^0x0{64}$/i.test(rootNow);
    const hasNextNow = typeof nextNow === "string" && /^0x[0-9a-fA-F]{64}$/.test(nextNow) && !/^0x0{64}$/i.test(nextNow);

    if (!hasRootNow) {
      const tree = buildObsWotsTree(obsWotsMaster(address, CONTRACTS.obs.address, 0));
      const reg = await action.write({ contract: "obs", fn: "registerWotsMerkleRoot", args: [tree.root, tree.height] });
      if (!reg) return false;
      await publicClient.waitForTransactionReceipt({ hash: reg });
    }
    if (!hasNextNow) {
      const nextTree = buildObsWotsTree(obsWotsMaster(address, CONTRACTS.obs.address, 1));
      const nextTx = await action.write({ contract: "obs", fn: "registerNextWotsMerkleRoot", args: [nextTree.root, nextTree.height] });
      if (nextTx) await publicClient.waitForTransactionReceipt({ hash: nextTx }).catch(() => undefined);
    }
    if (!enrolledNow) {
      const regKey = await action.write({ contract: "loan", fn: "registerPqcKey", args: [loanPkHashFor(address, CONTRACTS.loan.address, 0)] });
      if (!regKey) return false;
    }
    return true;
  };

  const onToggle = async () => {
    if (action.isPending) return;
    if (on) {
      setEnabled(false);
      writeStored(false);
      return;
    }
    // Turning ON: if wallet connected and setup missing, run setup first.
    if (address && needsSetup) {
      const ok = await setupMissing();
      if (!ok) return;
    }
    setEnabled(true);
    writeStored(true);
  };

  const detail = !address
    ? "Connect wallet to complete PQC setup (OBS WOTS root + loan PQC key)."
    : needsSetup
      ? "PQC setup incomplete for this wallet. Turn ON to register missing OBS/loan PQC setup."
      : "PQC setup complete. Toggle ON to send OBS via on-chain pqcTransfer.";

  if (compact) {
    return (
      <div className={`flex items-center gap-2 rounded-full border px-2 py-1.5 ${on ? "border-violet-400/50 bg-violet-500/10" : "border-ink-700 bg-ink-900/60"}`}>
        <button type="button" role="switch" aria-checked={on} aria-label="Enable PQC for all contracts" disabled={action.isPending}
          onClick={() => { void onToggle(); }}
          className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.7)]" : "bg-ink-700"} ${action.isPending ? "opacity-70" : "cursor-pointer"}`}
          title={detail}>
          <span className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} />
        </button>
        <span className={`min-w-[3.5rem] text-xs font-semibold tracking-wide ${on ? "text-violet-200" : "text-ink-400"}`}>
          {action.isPending ? "SETUP…" : on ? "PQC ON" : "PQC OFF"}
        </span>
        <span className={`h-2 w-2 rounded-full ${setupComplete ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" : "bg-ink-600"}`} aria-hidden="true" />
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
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${action.isPending ? "bg-amber-500/25 text-amber-200" : on ? "bg-violet-500/25 text-violet-100" : "bg-ink-800 text-ink-400"}`}>
              {action.isPending ? "SETUP…" : on ? "ON" : "OFF"}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-5 text-ink-400">{detail}</p>
        </div>
        <button type="button" role="switch" aria-checked={on} aria-label="Enable PQC for all contracts" disabled={action.isPending}
          onClick={() => { void onToggle(); }}
          className={`relative h-10 w-14 shrink-0 rounded-full transition ${on ? "bg-violet-500 shadow-[0_0_14px_rgba(139,92,246,0.75)]" : "bg-ink-700"} ${action.isPending ? "opacity-70" : "cursor-pointer hover:bg-violet-400/70"}`}
          title={on ? "PQC on (click to turn off)" : "Enable PQC"}>
          <span className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-all ${on ? "left-8" : "left-1"}`} />
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-ink-500">
        <span className={`chip ${hasObsRoot ? "chip-ok" : ""}`}>OBS WOTS root: {hasObsRoot ? "registered on-chain" : "not registered"}</span>
        <span className={`chip ${hasNextRoot ? "chip-ok" : ""}`}>Next tree: {hasNextRoot ? "queued" : "not queued"}</span>
        <span className={`chip ${loanEnrolled === true ? "chip-ok" : ""}`}>Loan registry: {loanEnrolled === true ? "enrolled on-chain" : loanEnrolled === false ? "not enrolled" : "checking"}</span>
        <span className={`chip ${setupComplete ? "chip-ok" : ""}`}>Wallet setup: {setupComplete ? "complete" : "incomplete"}</span>
      </div>
      <ActionBanner {...action} onReset={action.reset} successText="PQC setup tx submitted/confirmed. Turn PQC ON to use on-chain pqcTransfer for OBS sends." />
    </div>
  );
}
