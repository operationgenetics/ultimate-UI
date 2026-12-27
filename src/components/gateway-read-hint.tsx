"use client";

import { useEffect, useState } from "react";
import { getInjectedProvider, isIpfsGatewayHost, isStrictCspGateway, waitForInjectedProvider } from "@/lib/rpc-transport";

/**
 * Subtle hint shown on strict-CSP IPFS gateways (e.g. Filebase) when no
 * injected wallet provider is available. External RPC fetches are blocked by
 * gateway CSP, so live on-chain reads require a wallet provider (eth_call does
 * not need account connection, but the provider must exist).
 */
export function GatewayReadHint() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Only show on gateways known to block external RPC (Filebase) or any IPFS
    // gateway where no provider appears — but on permissive gateways (dweb.link)
    // HTTP RPC works, so avoid a misleading hint.
    if (!isStrictCspGateway()) return;
    if (getInjectedProvider()) return;
    let cancelled = false;
    // Wait briefly for late wallet injection (MetaMask mobile).
    void waitForInjectedProvider(3_000).then((provider) => {
      if (!cancelled && !provider) setShow(true);
    });
    const onInit = () => {
      if (getInjectedProvider()) setShow(false);
    };
    window.addEventListener("ethereum#initialized", onInit);
    return () => {
      cancelled = true;
      window.removeEventListener("ethereum#initialized", onInit);
    };
  }, []);

  if (!show) return null;

  return (
    <div
      role="status"
      className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.07] px-4 py-2.5 text-xs leading-relaxed text-amber-100/90"
    >
      Connect a wallet (e.g. MetaMask) on Arbitrum One to load live data on this IPFS gateway.
      <span className="text-amber-100/60"> External RPC is blocked by gateway CSP; a wallet provider can still serve reads.</span>
    </div>
  );
}
