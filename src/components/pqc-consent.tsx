"use client";

import { useEffect, useRef, useState } from "react";
import { useAccount } from "wagmi";
import { CONTRACTS, type ContractKey } from "@/lib/contracts";
import { signPqcConsent, type PqcConsentProof } from "@/lib/pqc";
import { shortAddr } from "@/lib/format";

/**
 * One-click WOTS+ consent signature for any UI action.
 *
 * mode "onchain": the contract verifies the signature as part of the call
 *   (currently only the loan market, for enrolled wallets — those flows
 *   sign through src/app/loans with the contract-read digest).
 * mode "local" (default): the contract has no PQC hook for this call, so
 *   the proof is a locally generated, self-verifying attestation you can
 *   copy for audit. The transaction itself remains wallet-signed. The UI
 *   says so plainly — no fake enforcement.
 */
export function PqcConsent({
  contract,
  contractLabel,
  action,
  arg1,
  arg2,
  mode = "local",
  label = "Sign PQC consent",
}: {
  contract: ContractKey;
  contractLabel?: string;
  action: string;
  arg1: bigint;
  arg2: bigint;
  mode?: "local" | "onchain";
  label?: string;
}) {
  const { address } = useAccount();
  const [proof, setProof] = useState<PqcConsentProof | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [signError, setSignError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Never run a pending signing burst after the panel unmounts.
  useEffect(() => () => clearTimeout(timer.current), []);

  const signNow = () => {
    if (!address || busy) return;
    setBusy(true);
    setSignError("");
    // Yield once so the pending state paints before the ~1-2k keccak burst.
    timer.current = setTimeout(() => {
      try {
        setProof(
          signPqcConsent({
            user: address,
            contract: CONTRACTS[contract].address,
            action,
            arg1,
            arg2,
          }),
        );
      } catch (e) {
        setSignError((e as Error).message || "Signing failed.");
      } finally {
        setBusy(false);
      }
    }, 30);
  };

  const copyProof = async () => {
    if (!proof) return;
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(
          { ...proof, sig: undefined, sigWords: proof.sig.length, sigFirst3: proof.sig.slice(0, 3) },
          null,
          2,
        ),
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="mt-3 rounded-xl border border-violet-500/25 bg-violet-500/5 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-violet-200">
          PQC consent · {contractLabel ?? CONTRACTS[contract].short} · {action}
        </span>
        <button
          type="button"
          className="btn btn-violet btn-sm"
          disabled={!address || busy}
          onClick={signNow}
        >
          {busy ? "Signing…" : label}
        </button>
      </div>
      {!address && <p className="mt-1 text-xs text-ink-500">Connect a wallet to sign consent.</p>}
      {signError && <p className="mt-1 text-xs text-red-300">{signError}</p>}
      {proof && (
        <div className="mt-2 space-y-1 text-xs leading-5 text-ink-300">
          <div className="mono break-all">
            digest <span className="text-violet-200">{shortAddr(proof.digest, 10)}</span> · key{" "}
            <span className="text-violet-200">{shortAddr(proof.pkHash, 10)}</span> · sig {proof.sig.length} words ·{" "}
            {proof.verified ? (
              <span className="text-emerald-300">self-verified ✓</span>
            ) : (
              <span className="text-red-300">VERIFY FAILED</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button type="button" className="underline decoration-dotted hover:text-ink-100" onClick={() => void copyProof()}>
              {copied ? "Copied ✓" : "Copy proof JSON"}
            </button>
            <span className="text-ink-500">
              {mode === "onchain"
                ? "Submitted on-chain with the transaction signature."
                : "Local attestation — this contract has no PQC hook for this call; the tx itself is wallet-signed."}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
