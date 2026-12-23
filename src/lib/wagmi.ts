import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import type { WalletDetailsParams } from "@rainbow-me/rainbowkit";
import {
  metaMaskWallet,
  rainbowWallet,
  walletConnectWallet,
} from "@rainbow-me/rainbowkit/wallets";
import { cookieStorage, createConnector, createStorage, http, injected } from "wagmi";
import { arbitrum } from "wagmi/chains";
import type { EIP1193Provider } from "viem";
import { CHAIN_ID, OBS_IMAGE_IPFS_URL, OBS_IMAGE_URL, RPC_URL } from "./contracts";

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

/** Stable connector id for the mobile-safe injected wallet below. app-nav looks
 *  the connector up by this id instead of passing a CreateConnectorFn to
 *  connectAsync, which would register a fresh connector (new uid) every time. */
export const MOBILE_SAFE_WALLET_ID = "injectedMobileSafe";

/** RainbowKit wallet entry wrapping the mobile-safe injected connector. Living
 *  in the `wallets` list means wagmi sets it up ONCE at config creation, so its
 *  uid is stable and it shows up in useConnectors() like any other wallet. */
function mobileSafeInjectedWallet() {
  return {
    id: MOBILE_SAFE_WALLET_ID,
    name: "Browser Wallet",
    iconUrl: OBS_IMAGE_URL,
    iconBackground: "#04120c",
    createConnector: (walletDetails: WalletDetailsParams) =>
      injectedWalletMobileSafe(walletDetails),
  };
}

/** Canonical public URL shown to wallets during WalletConnect pairing.
 *  Optional NEXT_PUBLIC_SITE_URL; RainbowKit falls back to window.location.origin. */
const appUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || undefined;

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
  appIcon: OBS_IMAGE_IPFS_URL,
  chains: [arbitrum],
  // EIP-6963 discovery: keep every announced injected wallet (MetaMask mobile's
  // in-app browser included) available as a connector. This is wagmi's default;
  // it is spelled out so a future edit cannot silently turn it off.
  multiInjectedProviderDiscovery: true,
  // Browser wallet first: inside MetaMask's (or any wallet's) in-app browser the
  // provider is already injected, and the MetaMask entry tries a deep link that
  // silently no-ops there. Without WalletConnect the MetaMask row is only kept
  // on mobile (deep link); on desktop it would be a WalletConnect-backed row
  // that can never pair.
  wallets: [
    {
      groupName: "Popular",
      wallets: hasWalletConnect
        ? [mobileSafeInjectedWallet, metaMaskWallet, walletConnectWallet, rainbowWallet]
        : isMobileBrowser
          ? [mobileSafeInjectedWallet, metaMaskWallet]
          : [mobileSafeInjectedWallet],
    },
  ],
  transports: {
    [arbitrum.id]: http(RPC_URL),
  },
  // Cookie-backed persistence: the connection survives reloads (and is readable
  // server-side via cookieToInitialState if SSR state is ever wired in) instead
  // of depending on localStorage-only reconnect. `ssr: true` stays so the static
  // shell prerenders; without initialState wagmi hydrates from the cookie on
  // mount (reconnectOnMount), so at most one frame can show "Connect wallet".
  storage: createStorage({ storage: cookieStorage }),
  ssr: true,
});

export const appChain = arbitrum;
export const isSupportedChain = (id: number) => id === CHAIN_ID;

/** EIP-1193 provider injected by the wallet's in-app browser. */
export type InjectedProvider = EIP1193Provider & { isMetaMask?: boolean };

export function getInjectedProvider(): InjectedProvider | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as Window & { ethereum?: InjectedProvider }).ethereum;
}

/** MetaMask mobile's in-app browser identifies itself in the user agent. */
export function isMetaMaskInAppBrowser(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    /MetaMaskMobile/i.test(navigator.userAgent)
  );
}

/**
 * Resolve the injected provider, waiting briefly for late injection.
 * MetaMask mobile fires `ethereum#initialized` when it injects after load.
 */
export function waitForInjectedProvider(
  timeoutMs = 10_000,
): Promise<InjectedProvider | undefined> {
  const existing = getInjectedProvider();
  if (existing) return Promise.resolve(existing);
  if (typeof window === "undefined") return Promise.resolve(undefined);
  return new Promise((resolve) => {
    let settled = false;
    // Ignore the event if the provider still isn't readable yet; keep waiting
    // until the timeout instead of resolving undefined too early.
    const onInitialized = () => {
      const provider = getInjectedProvider();
      if (provider) finish(provider);
    };
    const timer = window.setTimeout(() => finish(undefined), timeoutMs);
    function finish(provider?: InjectedProvider) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener("ethereum#initialized", onInitialized);
      window.removeEventListener("eip6963:announceProvider", onInitialized);
      resolve(provider);
    }
    window.addEventListener("ethereum#initialized", onInitialized);
    // Some wallets only announce via EIP-6963; ask for it and re-check on each
    // announcement (the provider may land slightly after the event).
    window.addEventListener("eip6963:announceProvider", onInitialized);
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
        name: "Browser Wallet",
        // Read window.ethereum through wagmi's own Window type (it re-checks
        // the provider each call, so late injection still works).
        provider: (window) => window?.ethereum,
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
