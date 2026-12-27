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
 * from a failure count on normal origins. Public RPCs rate-limit, return
 * JSON-RPC errors, and transiently fail; misclassifying those as CSP would
 * permanently poison the transport. On IPFS gateways (where strict CSP like
 * Filebase's `default-src 'self'` is expected) an external fetch failure is
 * treated as blocked so we stop retrying the doomed path and use the injected
 * wallet provider immediately.
 */
let externalConnectBlocked = false;
let cspMonitorInstalled = false;

/** True when served from an IPFS gateway path/host (Filebase, ipfs.io, dweb, etc.). */
export function isIpfsGatewayHost(): boolean {
  if (typeof window === "undefined") return false;
  const { hostname, pathname } = window.location;
  if (pathname.startsWith("/ipfs/") || pathname.startsWith("/ipns/")) return true;
  return (
    hostname === "ipfs.io" ||
    hostname.endsWith(".ipfs.io") ||
    hostname.endsWith(".ipfs.dweb.link") ||
    hostname.endsWith(".filebase.io") ||
    hostname.includes("ipfs.")
  );
}

/** Generic browser network failure (CSP block often surfaces as this). */
function isNetworkFetchError(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current != null; depth++) {
    if (current instanceof TypeError) {
      const msg = current.message.toLowerCase();
      if (msg.includes("failed to fetch") || msg.includes("networkerror") || msg.includes("load failed")) return true;
    }
    const text = current instanceof Error ? current.message : String(current);
    if (/failed to fetch|networkerror|load failed/i.test(text)) return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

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

/** True for gateways known to enforce strict CSP (Filebase). */
export function isStrictCspGateway(): boolean {
  if (typeof window === "undefined") return false;
  const { hostname } = window.location;
  return hostname.endsWith(".filebase.io") || hostname === "ipfs.filebase.io";
}

/** Exposed for UI hints: reads need a wallet-injected provider on strict-CSP gateways. */
export function shouldPreferInjectedProvider(): boolean {
  installCspMonitor();
  return externalConnectBlocked || isIpfsGatewayHost();
}

/** Match only explicit CSP wording. Generic "Failed to fetch"/NetworkError are
 *  intentionally excluded on normal origins: they happen for rate limits,
 *  outages and CORS-less faults and must NOT flip the global latch there. */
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

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (err) => { clearTimeout(timer); reject(err); },
    );
  });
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
 * Wait for late-injected wallets only once per page load. After the first
 * wait, subsequent calls fail fast when no provider exists so reads don't hang
 * in a perpetual loading state on strict-CSP gateways without a wallet.
 */
let initialProviderWait: Promise<InjectedProvider | undefined> | null = null;

function getOrWaitForProvider(waitMs: number): Promise<InjectedProvider | undefined> {
  const existing = getInjectedProvider();
  if (existing) return Promise.resolve(existing);
  if (initialProviderWait) return initialProviderWait;
  initialProviderWait = waitForInjectedProvider(waitMs).then((p) => {
    // If nothing appeared, keep the resolved null so later calls fail fast.
    // A provider that appears after the window is still picked up by the
    // direct getInjectedProvider() check above on future calls.
    return p;
  });
  return initialProviderWait;
}

/**
 * Lazy EIP-1193 provider usable directly as a viem `custom()` transport.
 * Resolution happens per request so late-injected wallets work, and the chain
 * is verified once per provider so a wallet on another chain never answers
 * Arbitrum contract reads with wrong-chain data.
 */
const lazyInjectedProvider = {
  async request(args: { method: string; params?: unknown }) {
    // When CSP is known-blocked (or Filebase strict gateway), wait briefly for
    // late-injected wallets because the injected provider is the only viable path.
    // On permissive IPFS gateways (dweb.link) don't wait — fall back to HTTP fast
    // when no wallet is present.
    const mustWaitForInjected = externalConnectBlocked || isStrictCspGateway();
    const provider = mustWaitForInjected
      ? await getOrWaitForProvider(2_000)
      : getInjectedProvider();
    if (!provider) {
      throw new Error(
        "External RPC blocked by CSP and no injected wallet provider found. Install/unlock a wallet (e.g. MetaMask) on Arbitrum One to load live data on this gateway.",
      );
    }
    watchChainChanges(provider);
    if (verifiedChains.get(provider) !== CHAIN_ID) {
      // eth_call does not need account connection, but we must confirm chain.
      const raw = await withTimeout(
        provider.request({ method: "eth_chainId" }),
        8_000,
        "Wallet eth_chainId",
      );
      const id = typeof raw === "string" ? Number.parseInt(raw, 16) : NaN;
      verifiedChains.set(provider, id);
      if (id !== CHAIN_ID) {
        throw new Error(
          `Injected wallet is on chain ${Number.isNaN(id) ? "unknown" : id}, expected Arbitrum One (${CHAIN_ID}). Switch wallet network to load live data.`,
        );
      }
    }
    return withTimeout(provider.request(args as never), 20_000, `Wallet ${args.method}`);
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
  // A bounded timeout prevents hung requests from leaving the UI in a perpetual
  // loading state when a gateway or RPC silently stalls.
  const base = http(url, { timeout: 10_000, ...config, retryCount: 0 });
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
        // Definitive CSP wording is always safe. On IPFS gateways, a generic
        // external fetch failure is also treated as blocked (Filebase-style
        // strict CSP surfaces as "Failed to fetch") so we stop retrying the
        // doomed HTTP path and use the injected wallet provider.
        if (
          !externalConnectBlocked &&
          (isCspErrorMessage(error) || (isIpfsGatewayHost() && isNetworkFetchError(error)))
        ) {
          externalConnectBlocked = true;
        }
        throw error;
      }
    };
    return instance;
  };
}

/**
 * CSP-resilient RPC transport for any viem/wagmi client.
 *
 * - Normal origins: HTTP first (unchanged), injected wallet provider when
 *   CSP/network blocks external fetch.
 * - IPFS gateways: prefer injected wallet provider first (works under strict
 *   Filebase-style CSP even when external fetch is blocked), then fall back to
 *   HTTP for permissive gateways (dweb.link/ipfs.io) when no wallet is present.
 */
export function cspResilientRpcTransport(...urls: string[]): Transport {
  const httpFallback = fallback(urls.map((url) => cspAwareHttp(url)));
  const injected = injectedRpcTransport();
  const preferInjectedFirst = typeof window !== "undefined" && isIpfsGatewayHost();
  return (options) => {
    const http = httpFallback(options);
    const inj = injected(options);
    return {
      ...http,
      async request(args: any) {
        if (preferInjectedFirst || shouldPreferInjectedProvider()) {
          try {
            return await inj.request(args);
          } catch (e) {
            // On a confirmed CSP-blocked gateway with no usable wallet, HTTP
            // is also blocked — surface the wallet/CSP error.
            if (isExternalConnectBlocked() && !getInjectedProvider()) throw e;
            // Otherwise let HTTP try (permissive IPFS gateway, or transient
            // injected-provider failure on normal origin).
            try {
              return await http.request(args);
            } catch {
              throw e;
            }
          }
        }
        try {
          return await http.request(args);
        } catch (e) {
          return await inj.request(args);
        }
      },
    } as any;
  };
}
