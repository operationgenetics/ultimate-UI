import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import type { WalletDetailsParams } from "@rainbow-me/rainbowkit";
import {
  metaMaskWallet,
  rainbowWallet,
  walletConnectWallet,
} from "@rainbow-me/rainbowkit/wallets";
import { createConnector, createStorage, fallback, http, injected } from "wagmi";
import { arbitrum } from "wagmi/chains";
import type { EIP1193Provider } from "viem";
import { CHAIN_ID, OBS_IMAGE_URL, RPC_URL } from "./contracts";

// WalletConnect Cloud requires a real project ID for mobile/QR wallets.
// A malformed ID is worse than none: the relay rejects init and QR pairing
// hangs silently, so validate the exact shape (32 hex chars) instead of only
// checking for a non-empty string. Warn loudly at build/runtime otherwise.
const wcProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim();
/** True only with a well-formed project ID inlined at build time. */
export const hasWalletConnect = Boolean(wcProjectId && /^[0-9a-f]{32}$/i.test(wcProjectId));
if (!hasWalletConnect) {
  console.warn(
    "[wagmi] NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is missing or not a 32-hex project ID — WalletConnect (mobile/QR) wallets are DISABLED in this build; injected/browser wallets still work. Set a 32-hex ID at https://cloud.walletconnect.com (build-time env, inlined — rebuild after changing) and allowlist the deployment origin(s) there.",
  );
}

/** Mobile browsers get MetaMask's deep link; on desktop RainbowKit's MetaMask
 *  entry falls back to WalletConnect when the extension is absent, which can
 *  only hang without a project ID. */
const isMobileBrowser =
  typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

/** MetaMask mobile's in-app browser identifies itself in the user agent. */
export function isMetaMaskInAppBrowser(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    /MetaMaskMobile/i.test(navigator.userAgent)
  );
}

/** Canonical public URL shown to wallets during WalletConnect pairing.
 *  Optional NEXT_PUBLIC_SITE_URL; RainbowKit falls back to window.location.origin. */
const appUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || undefined;

/** Absolute same-origin icon for WalletConnect v2 metadata (iOS wallets reject
 *  relative or unreachable icons). Follows the gateway origin at runtime unless
 *  NEXT_PUBLIC_SITE_URL is set; SSR returns a root-relative path for the shell. */
function walletConnectAppIcon(): string {
  const origin = appUrl ?? (typeof window !== "undefined" ? window.location.origin : "");
  return `${origin.replace(/\/+$/, "")}/icons/icon-192.png`;
}

/** Public Arbitrum RPC used as a fallback when the primary endpoint fails. */
const FALLBACK_RPC_URL = "https://arb1.arbitrum.io/rpc";

/** Stable connector id for the mobile-safe injected wallet below. app-nav looks
 *  the connector up by this id instead of passing a CreateConnectorFn to
 *  connectAsync, which would register a fresh connector (new uid) every time. */
export const MOBILE_SAFE_WALLET_ID = "injectedMobileSafe";

/** RainbowKit wallet entry wrapping the mobile-safe injected connector. Living
 *  in the `wallets` list means wagmi sets it up ONCE at config creation, so its
 *  uid is stable and it shows up in useConnectors() like any other wallet. */
function mobileSafeInjectedWallet() {
  const inMetaMaskBrowser = isMetaMaskInAppBrowser();
  return {
    id: MOBILE_SAFE_WALLET_ID,
    name: inMetaMaskBrowser ? "MetaMask" : "Browser Wallet",
    iconUrl: inMetaMaskBrowser ? "/icons/icon-192.png" : OBS_IMAGE_URL,
    iconBackground: "#04120c",
    createConnector: (walletDetails: WalletDetailsParams) =>
      injectedWalletMobileSafe(walletDetails),
  };
}

/**
 * In-memory mirror used when the browser refuses localStorage. Kept at module
 * scope so a blocked write still reads back for the lifetime of the page.
 */
const memoryStorage = new Map<string, string>();

/**
 * localStorage wrapper that never throws. Reading `window.localStorage` itself
 * can throw a SecurityError (Safari "Block all cookies", sandboxed/partitioned
 * webviews), so every access is guarded and falls back to memory. SSR-safe:
 * during prerender there is no window and the memory store is simply empty.
 */
const safeStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof window !== "undefined") return window.localStorage.getItem(key);
    } catch {
      // Blocked storage: use the memory fallback below.
    }
    return memoryStorage.get(key) ?? null;
  },
  setItem(key: string, value: string): void {
    // No writes during prerender: module state must not leak between pages.
    if (typeof window === "undefined") return;
    memoryStorage.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Blocked storage: the memory copy above is the fallback.
    }
  },
  removeItem(key: string): void {
    if (typeof window === "undefined") return;
    memoryStorage.delete(key);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Blocked storage: the memory copy above is the fallback.
    }
  },
};

/** Single wallet/chain config for the whole app. */
export const config = getDefaultConfig({
  appName: "OBSCURA — OBS / DAO / Lending / PoS",
  appDescription:
    "OBS token, DAO governance, lending, point-of-sale and post-quantum verification on Arbitrum",
  // NO fake fallback ID: with an invalid ID the WalletConnect relay rejects
  // init and QR pairing hangs silently. Without a real ID the WalletConnect-
  // backed wallet rows are omitted entirely and the header tells the user.
  // (RainbowKit throws at module init on an EMPTY projectId during prerender,
  // so the disabled case passes a sentinel that no offered wallet will use:
  // the WC-backed rows are excluded from the wallets list below.)
  projectId: hasWalletConnect ? wcProjectId! : "not-configured",
  appUrl,
  appIcon: walletConnectAppIcon(),
  chains: [arbitrum],
  // EIP-6963 discovery: keep every announced injected wallet (MetaMask mobile's
  // in-app browser included) available as a connector. This is wagmi's default;
  // it is spelled out so a future edit cannot silently turn it off.
  multiInjectedProviderDiscovery: true,
  // Browser wallet first: inside MetaMask's (or any wallet's) in-app browser the
  // provider is already injected. Omit metaMaskWallet there: its headless SDK
  // deep-link connector no-ops in the webview, while mobileSafeInjectedWallet
  // talks to the injected provider directly. Without WalletConnect the MetaMask
  // row is only kept on mobile (deep link); on desktop it would be a
  // WalletConnect-backed row that can never pair.
  wallets: [
    {
      groupName: "Popular",
      wallets: hasWalletConnect
        ? [
            mobileSafeInjectedWallet,
            ...(isMetaMaskInAppBrowser() ? [] : [metaMaskWallet]),
            walletConnectWallet,
            rainbowWallet,
          ]
        : isMobileBrowser && !isMetaMaskInAppBrowser()
          ? [mobileSafeInjectedWallet, metaMaskWallet]
          : [mobileSafeInjectedWallet],
    },
  ],
  transports: {
    // Dedupe when NEXT_PUBLIC_RPC_URL is already the public Arbitrum endpoint.
    [arbitrum.id]: fallback([
      http(RPC_URL),
      ...(RPC_URL === FALLBACK_RPC_URL ? [] : [http(FALLBACK_RPC_URL)]),
    ]),
  },
  // Persistence: localStorage, so the connection survives reloads. It used to
  // be wagmi's cookieStorage (survives reloads, readable server-side via
  // cookieToInitialState if SSR state is ever wired in), but browsers/webviews
  // that block storage make even reading document.cookie throw, which killed
  // hydration on mount. safeStorage never throws and degrades to memory.
  // `ssr: true` stays so the static shell prerenders; without initialState
  // wagmi hydrates from storage on mount (reconnectOnMount), so at most one
  // frame can show "Connect wallet".
  storage: createStorage({ storage: safeStorage }),
  ssr: true,
});

export const appChain = arbitrum;
export const isSupportedChain = (id: number) => id === CHAIN_ID;

/** EIP-1193 provider injected by the wallet's in-app browser. */
export type InjectedProvider = EIP1193Provider & {
  isMetaMask?: true;
  providers?: InjectedProvider[];
};

export function getInjectedProvider(): InjectedProvider | undefined {
  if (typeof window === "undefined") return undefined;
  const ethereum = (window as unknown as { ethereum?: InjectedProvider }).ethereum;
  // EIP-6963 aggregators expose multiple providers under `providers[]`;
  // prefer MetaMask when it is one of them, otherwise keep window.ethereum.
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
    // Ignore the event if no provider can be resolved yet; keep waiting until
    // the timeout instead of resolving undefined too early.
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
    // Some wallets only announce via EIP-6963; prefer the announced provider
    // itself rather than re-reading window.ethereum, which can be an empty
    // aggregator at this point.
    window.addEventListener("eip6963:announceProvider", onAnnounceProvider);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    onInitialized();
  });
}

/**
 * Injected connector tuned for wallet in-app browsers:
 * - `shimDisconnect: false` skips wagmi's `wallet_requestPermissions` call,
 *   which is known to hang on MetaMask iOS (elsewhere the shim stays on so an
 *   explicit disconnect survives a reload).
 * - `connect()` waits for a late-injected provider before prompting.
 * - `walletDetails` are RainbowKit's rkDetails, spread onto the connector so
 *   the wallet still renders and connects from the wallet modal.
 */
export function injectedWalletMobileSafe(walletDetails?: WalletDetailsParams) {
  return createConnector((config) => {
    const connector = injected({
      shimDisconnect: !isMetaMaskInAppBrowser(),
      target: {
        id: MOBILE_SAFE_WALLET_ID,
        name: isMetaMaskInAppBrowser() ? "MetaMask" : "Browser Wallet",
        // Re-check on every call so late injection and window.ethereum.providers[]
        // both resolve to the MetaMask provider.
        provider: () => getInjectedProvider(),
      },
    })(config);
    return {
      ...connector,
      ...walletDetails,
      async connect<withCapabilities extends boolean = false>(
        parameters?: {
          chainId?: number;
          isReconnecting?: boolean;
          withCapabilities?: withCapabilities | boolean;
        },
      ) {
        await waitForInjectedProvider();
        return connector.connect<withCapabilities>(parameters);
      },
    };
  });
}
