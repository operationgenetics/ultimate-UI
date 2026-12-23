"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useAccount, useConnect } from "wagmi";
import {
  getInjectedProvider,
  isMetaMaskInAppBrowser,
  waitForInjectedProvider,
} from "@/lib/wagmi";

type ProviderSnapshot = {
  present: boolean;
  isMetaMask: boolean;
  chainId: string | null;
  chainIdError: string | null;
  accounts: string | null;
  accountsError: string | null;
};

type AnnouncedWallet = {
  uuid: string;
  name: string;
  rdns: string;
};

/** Compact one-liner for an unknown thrown value (viem errors carry a
 *  shortMessage; provider errors are plain Errors). */
export function toErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "shortMessage" in error) {
    const { shortMessage } = error as { shortMessage?: unknown };
    if (typeof shortMessage === "string" && shortMessage.trim()) {
      return shortMessage.trim();
    }
  }
  if (error instanceof Error && error.message) {
    const firstLine = error.message
      .split("\n")
      .map((line) => line.trim())
      .find(Boolean);
    if (firstLine) return firstLine;
  }
  if (typeof error === "string" && error.trim()) return error.trim();
  return "Wallet connection failed";
}

/** Race a provider probe against a deadline: eth_chainId/eth_accounts can hang
 *  forever inside MetaMask iOS (documented in app-nav), and an unbounded probe
 *  would leave this panel stuck on "checking…" (or a real connect -32002'd). */
async function probeWithTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: number | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = window.setTimeout(
      () => reject(new Error(`provider did not respond within ${timeoutMs}ms`)),
      timeoutMs,
    );
  });
  try {
    return await Promise.race([promise, deadline]);
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
  }
}

/** The panel is a debugging tool, not production UI: off unless explicitly
 *  enabled via NEXT_PUBLIC_WALLET_DEBUG=1 (build-time) or ?wcdebug=1 /
 *  ?debug=wallet (per-visit, e.g. a user reporting a mobile connect failure). */
function isDebugEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_WALLET_DEBUG === "1") return true;
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return params.has("wcdebug") || params.get("debug") === "wallet";
}

function formatRaw(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

function describeChainId(chainId: string): string {
  const parsed = chainId.startsWith("0x") ? Number.parseInt(chainId, 16) : Number(chainId);
  return Number.isFinite(parsed) ? `${chainId} (${parsed})` : chainId;
}

// Last connect failure reported by the header button. useConnect keeps its
// mutation state per hook instance, so the panel's own useConnect would never
// see the button's error; this tiny store bridges the two.
let lastConnectError: string | null = null;
const connectErrorListeners = new Set<() => void>();

export function reportConnectError(message: string | null) {
  lastConnectError = message;
  for (const listener of connectErrorListeners) listener();
}

function subscribeConnectError(listener: () => void) {
  connectErrorListeners.add(listener);
  return () => {
    connectErrorListeners.delete(listener);
  };
}

function getConnectErrorSnapshot() {
  return lastConnectError;
}

function getConnectErrorServerSnapshot(): string | null {
  return null;
}

const noopSubscribe = () => () => {};

/** True only after hydration: the panel reads wallet state that may differ
 *  between the server render and the client's first render. */
function useMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
      {children}
    </p>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-1.5">
      <span className="shrink-0 text-ink-500">{label}:</span>
      <span className="min-w-0 break-all text-ink-200">{value}</span>
    </div>
  );
}

/**
 * Unobtrusive on-screen diagnostics for wallet connection problems.
 * Fixed bottom-left, collapsed by default, rendered only while disconnected.
 */
export function WalletDiagnostics() {
  const mounted = useMounted();
  const { isConnected } = useAccount();
  const { connectors, error } = useConnect();
  const reportedConnectError = useSyncExternalStore(
    subscribeConnectError,
    getConnectErrorSnapshot,
    getConnectErrorServerSnapshot,
  );
  const [provider, setProvider] = useState<ProviderSnapshot | null>(null);
  const [announced, setAnnounced] = useState<AnnouncedWallet[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testPending, setTestPending] = useState(false);
  const [providerTiming, setProviderTiming] = useState<string | null>(null);
  // Persistent dismiss (localStorage), unless the ?wcdebug=1 opt-in overrides it.
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return (
        typeof window !== "undefined" &&
        window.localStorage.getItem("obscura-wc-diag-dismissed") === "1" &&
        !isDebugEnabled()
      );
    } catch {
      return false;
    }
  });

  // Best-effort: was the provider there immediately, or only after waiting?
  // Mount-only so refreshes don't restart the wait.
  useEffect(() => {
    if (!isDebugEnabled()) return;
    let cancelled = false;
    const startedAt = Date.now();
    if (getInjectedProvider()) {
      // Deferred: setState directly in an effect body would trigger a
      // cascading render (react-hooks/set-state-in-effect).
      queueMicrotask(() => {
        if (!cancelled) setProviderTiming("available immediately");
      });
      return () => {
        cancelled = true;
      };
    }
    void waitForInjectedProvider().then((injectedProvider) => {
      if (cancelled) return;
      const elapsed = Date.now() - startedAt;
      setProviderTiming(
        injectedProvider
          ? `available after waiting (${elapsed}ms)`
          : `not available after ${elapsed}ms`,
      );
      // Late injection: re-read chainId/accounts now that the provider exists.
      if (injectedProvider) setRefreshKey((key) => key + 1);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // window.ethereum presence plus eth_chainId / eth_accounts, re-read on
  // provider events or manual refresh.
  useEffect(() => {
    if (!isDebugEnabled()) return;
    let cancelled = false;
    const ethereum = getInjectedProvider();
    if (!ethereum) {
      // Deferred: setState directly in an effect body would trigger a
      // cascading render (react-hooks/set-state-in-effect).
      queueMicrotask(() => {
        if (cancelled) return;
        setProvider({
          present: false,
          isMetaMask: false,
          chainId: null,
          chainIdError: null,
          accounts: null,
          accountsError: null,
        });
      });
      return () => {
        cancelled = true;
      };
    }
    const snapshot: ProviderSnapshot = {
      present: true,
      isMetaMask: Boolean(ethereum.isMetaMask),
      chainId: null,
      chainIdError: null,
      accounts: null,
      accountsError: null,
    };
    void (async () => {
      try {
        const chainId = await probeWithTimeout(ethereum.request({ method: "eth_chainId" }), 3_000);
        snapshot.chainId = typeof chainId === "string" ? chainId : formatRaw(chainId);
      } catch (requestError) {
        snapshot.chainIdError = toErrorMessage(requestError);
      }
      try {
        const accounts = await probeWithTimeout(ethereum.request({ method: "eth_accounts" }), 3_000);
        snapshot.accounts = formatRaw(accounts);
      } catch (requestError) {
        snapshot.accountsError = toErrorMessage(requestError);
      }
      if (!cancelled) setProvider({ ...snapshot });
    })();
    const handleChange = () => setRefreshKey((key) => key + 1);
    // Some in-app browsers expose a partial EIP-1193 provider; never let a
    // missing event API take the diagnostics panel down on the phone. Prefer
    // removeListener, fall back to off, and if neither exists do NOT subscribe:
    // an unremovable handler would stack on every refresh.
    const events = ethereum as typeof ethereum & {
      on?: (event: string, handler: () => void) => void;
      removeListener?: (event: string, handler: () => void) => void;
      off?: (event: string, handler: () => void) => void;
    };
    const off =
      typeof events.removeListener === "function"
        ? events.removeListener.bind(events)
        : typeof events.off === "function"
          ? events.off.bind(events)
          : undefined;
    if (typeof events.on === "function" && off) {
      events.on("accountsChanged", handleChange);
      events.on("chainChanged", handleChange);
    }
    return () => {
      cancelled = true;
      if (off) {
        off("accountsChanged", handleChange);
        off("chainChanged", handleChange);
      }
    };
  }, [refreshKey]);

  // EIP-6963: ask every installed wallet to announce itself and collect the
  // answers. This is how we see multiple injected providers (MetaMask, Rabby…).
  useEffect(() => {
    if (!isDebugEnabled()) return;
    const handleAnnounce = (event: Event) => {
      const { detail } = event as CustomEvent<{ info?: AnnouncedWallet }>;
      const info = detail?.info;
      if (!info?.uuid) return;
      setAnnounced((current) =>
        current.some((wallet) => wallet.uuid === info.uuid)
          ? current
          : [
              ...current,
              {
                uuid: info.uuid,
                name: info.name || "unnamed",
                rdns: info.rdns || "unknown",
              },
            ],
      );
    };
    window.addEventListener("eip6963:announceProvider", handleAnnounce);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    return () => window.removeEventListener("eip6963:announceProvider", handleAnnounce);
  }, []);

  if (!mounted || isConnected || dismissed || !isDebugEnabled()) return null;

  const metaMaskBrowser = isMetaMaskInAppBrowser();
  const connectError = reportedConnectError ?? (error ? toErrorMessage(error) : null);

  const injectableValue = (value: string | null, requestError: string | null) => {
    if (!provider) return "checking…";
    if (!provider.present) return "not detected";
    if (requestError) return `error: ${requestError}`;
    return value ?? "…";
  };

  const testRequestAccounts = async () => {
    const ethereum = getInjectedProvider();
    if (!ethereum) {
      setTestResult("window.ethereum not detected");
      return;
    }
    setTestPending(true);
    setTestResult(null);
    try {
      const result = await probeWithTimeout(
        ethereum.request({ method: "eth_requestAccounts" }),
        12_000,
      );
      setTestResult(`ok: ${formatRaw(result)}`);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setTestResult(`error: ${toErrorMessage(requestError)}`);
    } finally {
      setTestPending(false);
    }
  };

  return (
    <details
      className="fixed left-3 z-50 w-[22rem] max-w-[calc(100vw-1.5rem)] rounded-xl border border-ink-700/80 bg-ink-950/95 text-xs leading-snug text-ink-300 shadow-[0_16px_50px_rgb(0_0_0/0.65)] backdrop-blur"
      style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <summary className="flex min-h-11 cursor-pointer select-none items-center px-3 py-2 text-xs font-semibold text-ink-200 marker:text-emerald-400">
        Wallet diagnostics
      </summary>
      <button
        type="button"
        aria-label="Hide wallet diagnostics"
        title="Hide (stays hidden until ?wcdebug=1 is used again)"
        className="absolute right-1 top-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded text-base text-ink-400 hover:text-ink-100"
        onClick={(event) => {
          event.preventDefault();
          try {
            window.localStorage.setItem("obscura-wc-diag-dismissed", "1");
          } catch {
            // storage unavailable: session-only dismiss still applies
          }
          setDismissed(true);
        }}
      >
        ×
      </button>
      <div className="max-h-[60vh] space-y-3 overflow-y-auto border-t border-ink-800 px-3 py-2.5">
        <section className="space-y-1">
          <div className="flex items-center justify-between">
            <SectionTitle>Injected provider</SectionTitle>
            <button
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              className="flex min-h-10 items-center rounded px-2 text-xs text-ink-400 hover:text-ink-100"
            >
              refresh
            </button>
          </div>
          <Field
            label="isMetaMaskInAppBrowser (UA)"
            value={metaMaskBrowser ? "yes" : "no"}
          />
          <Field
            label="provider availability"
            value={providerTiming ?? "probing…"}
          />
          <Field
            label="window.ethereum"
            value={!provider ? "checking…" : provider.present ? "detected" : "not detected"}
          />
          <Field
            label="isMetaMask"
            value={!provider ? "checking…" : provider.present ? (provider.isMetaMask ? "yes" : "no") : "not detected"}
          />
          <Field
            label="chainId"
            value={
              provider?.chainId
                ? describeChainId(provider.chainId)
                : injectableValue(null, provider?.chainIdError ?? null)
            }
          />
          <Field
            label="accounts"
            value={injectableValue(provider?.accounts ?? null, provider?.accountsError ?? null)}
          />
        </section>

        <section className="space-y-1">
          <SectionTitle>EIP-6963 announced wallets</SectionTitle>
          {announced.length === 0 ? (
            <p className="text-ink-500">none announced</p>
          ) : (
            <ul className="space-y-0.5">
              {announced.map((wallet) => (
                <li key={wallet.uuid} className="break-all">
                  <span className="text-ink-200">{wallet.name}</span>
                  <span className="text-ink-500">
                    {" "}
                    · rdns={wallet.rdns} · uuid={wallet.uuid}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-1">
          <SectionTitle>wagmi connectors (useConnect)</SectionTitle>
          {connectors.length === 0 ? (
            <p className="text-ink-500">none</p>
          ) : (
            <ul className="space-y-1">
              {connectors.map((connector) => {
                // wagmi v2 connectors have no `ready` (v1 leftover); EIP-6963
                // discovery is visible as rdns, so show that instead.
                const rdns =
                  typeof connector.rdns === "string"
                    ? connector.rdns
                    : connector.rdns?.join(",");
                return (
                  <li
                    key={connector.uid}
                    className="break-all rounded border border-ink-800 px-1.5 py-1"
                  >
                    <span className="text-ink-100">{connector.name}</span>
                    <span className="text-ink-500">
                      {" "}
                      · id={connector.id} · type={connector.type} · rdns={rdns ?? "n/a"}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="space-y-1">
          <SectionTitle>Connect</SectionTitle>
          <Field label="last connect error" value={connectError ?? "none"} />
          <button
            type="button"
            onClick={() => {
              void testRequestAccounts();
            }}
            disabled={testPending}
            className="flex min-h-10 items-center rounded border border-emerald-500/40 px-3 py-1 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {testPending ? "Requesting…" : "Test eth_requestAccounts"}
          </button>
          {testResult ? (
            <pre className="whitespace-pre-wrap break-all rounded border border-ink-800 bg-ink-900/60 px-1.5 py-1 text-ink-200">
              {testResult}
            </pre>
          ) : null}
        </section>
      </div>
    </details>
  );
}
