import {
  custom,
  fallback,
  http,
  type EIP1193Provider,
  type HttpTransportConfig,
  type Transport,
} from "viem";
import { CHAIN_ID } from "./contracts";

/**
 * EIP-1193 provider injected by the wallet's extension or in-app browser.
 * Under strict-CSP IPFS gateways (Filebase's `default-src 'self'`) direct
 * `fetch()` to an external RPC is blocked, but the wallet's injected provider
 * is a JavaScript API and is NOT subject to the page's connect-src CSP — so it
 * can still forward `eth_call` / `eth_chainId` / `eth_getLogs` to its own RPC.
 */
export type InjectedProvider = EIP1193Provider & {
  isMetaMask?: true;
  providers?: InjectedProvider[];
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
};

/** EIP-6963 aggregators expose multiple providers under `providers[]`; prefer MetaMask. */
export function getInjectedProvider(): InjectedProvider | undefined {
  if (typeof window === "undefined") return undefined;
  const ethereum = (window as unknown as { ethereum?: InjectedProvider }).ethereum;
  return ethereum?.providers?.find((p) => p.isMetaMask) ?? ethereum;
}

/**
 * Resolve the injected provider, waiting briefly for late injection.
 * MetaMask mobile fires `ethereum#initialized` when it injects after load,
 * and EIP-6963 announcements carry the provider directly in event.detail.
 */
export function waitForInjectedProvider(
  timeoutMs = 10_000,
): Promise<InjectedProvider | undefined> {
  const existing = getInjectedProvider();
  if (existing) return Promise.resolve(existing);
  if (typeof window === "undefined") return Promise.resolve(undefined);
  return new Promise((resolve) => {
    let settled = false;
    const onInitialized = () => {
      const provider = getInjectedProvider();
      if (provider) finish(provider);
    };
    const onAnnounceProvider = (event: Event) => {
      const { provider: announced } = (
        event as CustomEvent<{ provider?: InjectedProvider }>
      ).detail;
      if (announced) finish(announced);
      else onInitialized();
    };
    const timer = window.setTimeout(() => finish(undefined), timeoutMs);
    function finish(provider?: InjectedProvider) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener("ethereum#initialized", onInitialized);
      window.removeEventListener("eip6963:announceProvider", onAnnounceProvider);
      resolve(provider);
    }
    window.addEventListener("ethereum#initialized", onInitialized);
    window.addEventListener("eip6963:announceProvider", onAnnounceProvider);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    onInitialized();
  });
}

/**
 * Runtime CSP state. HTTP headers cannot be read by JS, so we detect blocked
 * external connections from the browser's `securitypolicyviolation` events.
 * Once detected, every viem client using these transports skips the doomed
 * fetch and goes straight to the injected wallet provider — no repeated CSP
 * console errors and no stuck loading.
 *
 * IMPORTANT: never infer "CSP blocked" from generic fetch/network errors or
 * from a failure count. Public RPCs rate-limit, return JSON-RPC errors, and
 * transiently fail; misclassifying those as CSP would permanently poison the
 * transport and strand every read (the observed "some parts of page not
 * loading" symptom). The only definitive signal is a CSP violation event; when
 * one is not available, the per-request fallback (http -> injected provider)
 * still handles a real CSP block without any global state.
 */
let externalConnectBlocked = false;
let cspMonitorInstalled = false;

function installCspMonitor() {
  if (cspMonitorInstalled || typeof document === "undefined") return;
  cspMonitorInstalled = true;
  document.addEventListener("securitypolicyviolation", (event) => {
    const { effectiveDirective, blockedURI } = event as SecurityPolicyViolationEvent;
    // connect-src is the effective directive even when inherited from default-src.
    if (effectiveDirective !== "connect-src" && effectiveDirective !== "default-src") return;
    if (!/^https?:\/\//i.test(blockedURI)) return;
    try {
      if (new URL(blockedURI).origin === window.location.origin) return;
    } catch {
      return;
    }
    externalConnectBlocked = true;
  });
}

export function isExternalConnectBlocked(): boolean {
  installCspMonitor();
  return externalConnectBlocked;
}

/** Match only explicit CSP wording. Generic "Failed to fetch"/NetworkError are
 *  intentionally excluded: they happen for rate limits, outages and CORS-less
 *  network faults and must NOT flip the global "CSP blocked" latch. */
function isCspErrorMessage(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current != null; depth++) {
    const text = current instanceof Error ? current.message : String(current);
    if (/content security policy|violates the following|blocked by your content security policy/i.test(text)) {
      return true;
    }
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

/** Cache of verified chain IDs per injected provider, invalidated on chainChanged. */
const verifiedChains = new WeakMap<InjectedProvider, number>();
const chainListeners = new WeakSet<InjectedProvider>();

function watchChainChanges(provider: InjectedProvider) {
  if (chainListeners.has(provider) || typeof provider.on !== "function") return;
  chainListeners.add(provider);
  try {
    provider.on("chainChanged", () => verifiedChains.delete(provider));
  } catch {
    // Optional EIP-1193 event; ignore wallets that do not support it.
  }
}

/**
 * Lazy EIP-1193 provider usable directly as a viem `custom()` transport.
 * Resolution happens per request so late-injected wallets work, and the chain
 * is verified once per provider so a wallet on another chain never answers
 * Arbitrum contract reads with wrong-chain data.
 */
const lazyInjectedProvider = {
  async request(args: { method: string; params?: unknown }) {
    // When CSP is not known-blocked, only use an already-present provider;
    // waiting 2s when there is no wallet would stall every read on normal
    // (non-CSP) RPC failures. When CSP IS blocked, the injected provider is
    // the only path, so wait briefly for late injection.
    const provider = externalConnectBlocked
      ? await waitForInjectedProvider(2_000)
      : getInjectedProvider();
    if (!provider) {
      throw new Error("External RPC blocked by CSP and no injected wallet provider found.");
    }
    watchChainChanges(provider);
    if (verifiedChains.get(provider) !== CHAIN_ID) {
      const raw = await provider.request({ method: "eth_chainId" });
      const id = typeof raw === "string" ? Number.parseInt(raw, 16) : NaN;
      verifiedChains.set(provider, id);
      if (id !== CHAIN_ID) {
        throw new Error(
          `Injected wallet is on chain ${Number.isNaN(id) ? "unknown" : id}, expected Arbitrum One (${CHAIN_ID}).`,
        );
      }
    }
    return provider.request(args as never);
  },
};

/** viem transport using `window.ethereum.request` for RPC calls. */
export function injectedRpcTransport(): Transport {
  return custom(lazyInjectedProvider, {
    key: "injectedRpc",
    name: "Injected Wallet RPC (CSP fallback)",
  });
}

/**
 * `http()` wrapper that stays inert once a CSP violation has been observed.
 * Before that it behaves exactly like `http()` (Cloudflare/production path).
 * On error it rethrows so viem's `fallback` can try the injected provider for
 * this request — the per-request fallback is what makes strict-CSP IPFS
 * gateways work even when the violation event is not observed in time.
 */
export function cspAwareHttp(url: string, config: HttpTransportConfig = {}): Transport {
  const base = http(url, { ...config, retryCount: 0 });
  const blocked = custom(
    {
      async request() {
        throw new Error(`External RPC ${url} is blocked by CSP; using injected wallet provider.`);
      },
    },
    { key: "cspBlockedHttp", name: "External RPC blocked by CSP" },
  );
  return (options) => {
    if (isExternalConnectBlocked()) return blocked(options);
    const instance = base(options);
    // viem's EIP1193RequestFn is generic over the RPC schema; the wrapper keeps
    // the original signature at runtime and only intercepts thrown errors.
    const mutable = instance as { request: (...args: unknown[]) => Promise<unknown> };
    const request = mutable.request;
    mutable.request = async (...args) => {
      // Re-check: a violation event may have fired since transport creation.
      if (isExternalConnectBlocked()) {
        throw new Error(`External RPC ${url} is blocked by CSP; using injected wallet provider.`);
      }
      try {
        return await request(...args);
      } catch (error) {
        // A definitive CSP wording in the error is a safe extra signal (some
        // environments surface it without a violation event). Generic network
        // failures are NOT treated as CSP — see module comment above.
        if (!externalConnectBlocked && isCspErrorMessage(error)) {
          externalConnectBlocked = true;
        }
        throw error;
      }
    };
    return instance;
  };
}

/**
 * CSP-resilient RPC transport for any viem/wagmi client:
 * public HTTP RPC first (unchanged when allowed), injected EIP-1193 wallet
 * provider when CSP blocks external fetches.
 */
export function cspResilientRpcTransport(...urls: string[]): Transport {
  return fallback([
    ...urls.map((url) => cspAwareHttp(url)),
    injectedRpcTransport(),
  ]);
}
