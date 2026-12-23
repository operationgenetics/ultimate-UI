"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { WagmiProvider, useReconnect } from "wagmi";
import { useEffect, useState, type ReactNode } from "react";
import { config, isMetaMaskInAppBrowser } from "@/lib/wagmi";
import { CHAIN_ID } from "@/lib/contracts";

/** Hard cap for the reconnect probes. connector.isAuthorized() is an
 *  unbounded eth_accounts (with retries) in some wallets, and wagmi keeps a
 *  module-level isReconnecting flag set while one probe hangs, blocking every
 *  later reconnect. */
const RECONNECT_TIMEOUT_MS = 5_000;

/**
 * wagmi's default reconnect runs in an effect that can resolve BEFORE React
 * finishes hydrating a streamed page (an already-authorized wallet answers
 * eth_accounts in ~1.5s), so the first client render disagrees with the
 * server HTML → React hydration error #418 on every returning MetaMask user.
 * Reconnecting only after hydration removes the race at the source instead of
 * gating each consumer of wallet state.
 */
function ReconnectAfterHydration() {
  const { reconnectAsync } = useReconnect();
  useEffect(() => {
    // Deferred one tick past the hydration commit.
    const id = window.setTimeout(() => {
      // Inside MetaMask iOS the injected probe is the one that can hang
      // forever; the explicit header CTA already drives that provider, so
      // reconnect only the remaining connectors there. "metaMask" is excluded
      // too: that connector is injected-backed as well.
      const connectors = isMetaMaskInAppBrowser()
        ? config.connectors.filter(
            (connector) => connector.type !== "injected" && connector.type !== "metaMask",
          )
        : undefined;
      // reconnect() with an empty list falls back to ALL connectors, so an
      // empty filtered list must skip the call entirely.
      if (connectors && connectors.length === 0) return;
      let timer: number | undefined;
      const deadline = new Promise<never>((_, reject) => {
        timer = window.setTimeout(
          () => reject(new Error("wallet reconnect timed out")),
          RECONNECT_TIMEOUT_MS,
        );
      });
      void Promise.race([
        reconnectAsync(connectors ? { connectors } : undefined),
        deadline,
      ])
        .catch(() => {
          // A hung or failed probe must not become an unhandled rejection;
          // the header CTA stays as the manual connect path.
        })
        .finally(() => {
          if (timer !== undefined) window.clearTimeout(timer);
        });
    }, 0);
    return () => window.clearTimeout(id);
  }, [reconnectAsync]);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Chain reads change on every block; a short stale window avoids
            // refetch storms on focus/navigation without showing old data long.
            staleTime: 15_000,
            gcTime: 5 * 60_000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={queryClient}>
        {/* Inside QueryClientProvider: useReconnect is a mutation hook. */}
        <ReconnectAfterHydration />
        <RainbowKitProvider
          modalSize="wide"
          initialChain={CHAIN_ID}
          theme={darkTheme({
            accentColor: "#10b981",
            accentColorForeground: "#04120c",
            borderRadius: "large",
            fontStack: "system",
          })}
        >
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
