"use client";

import { useSyncExternalStore } from "react";
import { useAccount } from "wagmi";

/** True only after hydration. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * useAccount() that reports a disconnected wallet until hydration completes.
 *
 * wagmi reconnects an already-authorized wallet shortly after mount
 * (eth_accounts/eth_chainId), which can land while Next is still hydrating
 * streamed Suspense boundaries. Any component rendering wallet state then
 * disagrees with the server HTML → React hydration error #418 for every
 * returning wallet user. Pages import this as `useAccount` so their markup is
 * identical to the server's first render; real state arrives one render later.
 * Effects are unaffected (they run after hydration anyway).
 */
export function useHydratedAccount() {
  const account = useAccount();
  const hydrated = useHydrated();
  if (hydrated) return account;
  return {
    ...account,
    address: undefined,
    addresses: undefined,
    chain: undefined,
    chainId: undefined,
    connector: undefined,
    isConnected: false,
    isConnecting: false,
    isDisconnected: true,
    isReconnecting: false,
    status: "disconnected",
  } as ReturnType<typeof useAccount>;
}
