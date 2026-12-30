"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ConnectButton, useConnectModal } from "@rainbow-me/rainbowkit";
import { useAccount, useConnect, useSwitchChain } from "wagmi";
import { CHAIN_ID, DAOS, OBS_IMAGE_URL } from "@/lib/contracts";
import {
  getInjectedProvider,
  hasWalletConnect,
  MOBILE_SAFE_WALLET_ID,
  waitForInjectedProvider,
  isMetaMaskInAppBrowser,
} from "@/lib/wagmi";
import {
  reportConnectError,
  toErrorMessage,
  WalletDiagnostics,
} from "@/components/wallet-diagnostics";
import { PqcToggle } from "@/components/pqc-toggle";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/token", label: "OBS Token" },
  { href: "/send", label: "Send" },
  { href: "/daos", label: "DAOs" },
  { href: "/loans", label: "Lending" },
  { href: "/rentx", label: "RentX" },
  { href: "/pos", label: "Point of Sale" },
  { href: "/activity", label: "Activity" },
  { href: "/console", label: "Console" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/**
 * Pathname-dependent links. usePathname() is URL data: under cacheComponents
 * it must sit inside <Suspense> or every prerendered route bails out at
 * request time (NEXT_STATIC_GEN_BAILOUT), so AppNav wraps this.
 */
function NavLinks({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();
  if (variant === "desktop") {
    return (
      <nav aria-label="Primary" className="hidden flex-1 items-center gap-1 lg:flex">
        {LINKS.map((l) => {
          const active = isActive(pathname, l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-ink-800 text-emerald-glow shadow-[inset_0_0_0_1px_rgb(52_211_153/0.35)]"
                  : "text-ink-300 hover:bg-ink-850 hover:text-ink-50"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    );
  }
  return (
    <nav
      aria-label="Primary"
      className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-2 [mask-image:linear-gradient(to_right,black_94%,transparent)] lg:hidden"
    >
      {LINKS.map((l) => {
        const active = isActive(pathname, l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            ref={
              active
                ? (el) => {
                    el?.scrollIntoView({ block: "nearest", inline: "center" });
                  }
                : undefined
            }
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${
              active ? "bg-ink-800 text-emerald-glow" : "text-ink-400"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Static fallback (no active state) while the pathname resolves. */
function NavLinksFallback({ variant }: { variant: "desktop" | "mobile" }) {
  if (variant === "desktop") {
    return (
      <nav className="hidden flex-1 items-center gap-1 lg:flex">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-ink-300">
            {l.label}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav
      aria-label="Primary"
      className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-2 [mask-image:linear-gradient(to_right,black_94%,transparent)] lg:hidden"
    >
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className="flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium text-ink-400">
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

/** True for an explicit user rejection (EIP-1193 4001 / viem UserRejectedRequestError). */
function isUserRejection(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; name?: unknown };
  return candidate.code === 4001 || candidate.name === "UserRejectedRequestError";
}

/** True when the wallet already has a pending prompt for this site (EIP-1193
 *  -32002 / viem ResourceUnavailableRpcError). A second connect would just be
 *  swallowed by the first prompt, so this must be reported, not retried. */
function isPendingRequest(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; name?: unknown; cause?: { code?: unknown } };
  return (
    candidate.code === -32002 ||
    candidate.cause?.code === -32002 ||
    candidate.name === "ResourceUnavailableRpcError"
  );
}

/** True when no injected provider exists for the connector (extension absent). */
function isProviderNotFound(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { name?: unknown };
  return candidate.name === "ProviderNotFoundError";
}

/** True only after hydration. wagmi reconnects from the injected provider
 *  (eth_accounts/eth_chainId) before hydration finishes, so any markup that
 *  depends on wallet state must keep rendering the server's disconnected
 *  markup until then or React reports hydration error #418 (#418 observed
 *  for every returning MetaMask user). */
function useMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/** Live network state: never claim Arbitrum One when the wallet is elsewhere.
 *  Reads the wallet's ACTUAL chain from useAccount — useChainId() mirrors the
 *  wagmi config chain and would report 42161 for a mainnet wallet. */
function NetworkChip() {
  const mounted = useMounted();
  const { isConnected, chainId } = useAccount();
  const { switchChainAsync, isPending } = useSwitchChain();
  const [switchFailed, setSwitchFailed] = useState(false);
  if (!mounted || !isConnected) {
    return <span className="chip hidden md:inline-flex">○ Not connected</span>;
  }
  if (chainId !== CHAIN_ID) {
    return (
      <button
        type="button"
        className="chip chip-warn hidden min-h-11 md:inline-flex"
        disabled={isPending}
        onClick={() => {
          setSwitchFailed(false);
          void switchChainAsync({ chainId: CHAIN_ID }).catch(() => setSwitchFailed(true));
        }}
      >
        {isPending ? "Switching…" : switchFailed ? "Switch failed — retry" : "Switch to Arbitrum One"}
      </button>
    );
  }
  return <span className="chip chip-ok hidden md:inline-flex">● Arbitrum One</span>;
}

/** Wrong-network banner shown on every page (the header chip is hidden on
 *  phones, where wrong-chain WalletConnect sessions are most common). */
function WrongChainBanner() {
  const mounted = useMounted();
  const { isConnected, chainId } = useAccount();
  const { switchChainAsync, isPending } = useSwitchChain();
  const [switchFailed, setSwitchFailed] = useState(false);
  if (!mounted || !isConnected || chainId === CHAIN_ID) return null;
  return (
    <div
      role="alert"
      className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-100"
      style={{ paddingLeft: "max(1rem, env(safe-area-inset-left))", paddingRight: "max(1rem, env(safe-area-inset-right))" }}
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
        <span>
          Your wallet is on the wrong network{chainId ? ` (chain ${chainId})` : ""}. Switch to
          Arbitrum One (42161) to transact.
        </span>
        <button
          type="button"
          className="btn btn-sm min-h-11 shrink-0"
          disabled={isPending}
          onClick={() => {
            setSwitchFailed(false);
            void switchChainAsync({ chainId: CHAIN_ID }).catch(() => setSwitchFailed(true));
          }}
        >
          {isPending ? "Switching…" : switchFailed ? "Switch failed — retry" : "Switch to Arbitrum One"}
        </button>
      </div>
    </div>
  );
}

/** How long a connect attempt may stay silent before the label changes to
 *  "Check your wallet…" (a hanging wallet prompt must not look like a no-op). */
const SLOW_CONNECT_MS = 4000;

/** Hard cap per connectAsync call so the fallback chain always runs even when
 *  a wallet (notably MetaMask iOS) never settles its prompt. */
const CONNECT_TIMEOUT_MS = 12_000;

class ConnectTimeoutError extends Error {
  constructor() {
    super("connect timed out");
    this.name = "ConnectTimeoutError";
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new ConnectTimeoutError()), timeoutMs);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Explicit header CTA: in a wallet's in-app browser connect the injected
 *  provider directly; otherwise open the wallet modal (MetaMask, WalletConnect, …).
 *  Every failure path is surfaced inline and ends in the modal as a last resort. */
function ConnectWalletButton() {
  const { openConnectModal } = useConnectModal();
  const { isConnected } = useAccount();
  const { connectAsync, connectors, error, isPending, reset } = useConnect();
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [fallbackError, setFallbackError] = useState<string | null>(null);
  const pending = busy || isPending;
  // The connector registered once by the RainbowKit wallets list. Looking it
  // up (instead of handing a CreateConnectorFn to connectAsync) keeps the uid
  // stable: wagmi sets up a NEW connector for every factory call it receives.
  const mobileSafeConnector = connectors.find((c) => c.id === MOBILE_SAFE_WALLET_ID);
  // True only after hydration (client-only checks like the MetaMask UA must
  // not change the first client render vs the server HTML).
  const mounted = useMounted();

  // Elapsed feedback: a wallet prompt that hangs must not look like nothing
  // happened. The timer only runs while pending; handleClick's finally resets
  // `slow` when the attempt ends, so a stale "Check your wallet…" tooltip
  // cannot outlive the connect it described.
  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => setSlow(true), SLOW_CONNECT_MS);
    return () => window.clearTimeout(timer);
  }, [pending]);

  // Keep the server's "Connect wallet" markup for the first client render:
  // a returning user's wallet is already connected during hydration.
  if (mounted && isConnected) return null;

  // Prefer an EIP-6963-discovered injected connector (wagmi v2 has no
  // connector.ready; discovery is signalled by rdns). The generic "Browser
  // Wallet" entry may have been captured before any extension announced
  // itself, and connecting it blind fails slowly and hides the modal path.
  const readyConnector = connectors.find((c) => c.type === "injected" && Boolean(c.rdns));
  // UA check is client-only; `mounted` keeps the first client render identical
  // to the server HTML (no hydration mismatch in MetaMask's webview).
  const inMetaMaskBrowserNow = mounted && isMetaMaskInAppBrowser();
  const displayError = fallbackError ?? (error ? toErrorMessage(error) : null);
  const dismissError = () => {
    setFallbackError(null);
    reportConnectError(null);
    reset();
  };
  const showFailure = (message: string) => {
    setFallbackError(message);
    reportConnectError(message);
  };
  const handleClick = async () => {
    if (pending) return;
    setBusy(true);
    setSlow(false);
    setFallbackError(null);
    reportConnectError(null);
    reset();

    const ethereum = getInjectedProvider();
    const inMetaMaskBrowser = isMetaMaskInAppBrowser();
    // Inside MetaMask mobile only ever drive the plain injected provider: the
    // MetaMask entries in the modal are deep links that silently no-op there.
    // The mobile-safe connector skips wallet_requestPermissions (hangs on iOS)
    // and waits for a late-injected provider before prompting.
    const connector = inMetaMaskBrowser
      ? mobileSafeConnector
      : readyConnector ?? (ethereum ? mobileSafeConnector : undefined);
    let lastError: unknown = null;
    let timedOut = false;
    const rememberError = (connectError: unknown) => {
      lastError = connectError;
      if (connectError instanceof ConnectTimeoutError) timedOut = true;
    };

    try {
      if (!connector) {
        // No injected wallet anywhere (desktop without an extension, mobile
        // browser): the modal IS the connect path — WalletConnect QR on
        // desktop, wallet deep links on mobile. Open it immediately instead
        // of attempting a doomed injected connect first.
        if (openConnectModal) {
          openConnectModal();
          if (!hasWalletConnect) {
            showFailure(
              "WalletConnect is not configured in this build (NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID missing at build time). Install a browser wallet or rebuild with a project ID.",
            );
          }
        } else {
          showFailure("No wallet detected and the wallet modal is unavailable");
        }
        return;
      }
      // Inside MetaMask iOS, pre-connect discovery calls (eth_accounts,
      // eth_chainId) can hang forever, so wagmi's connectAsync may never reach
      // eth_requestAccounts. Fire the account request FIRST, synchronously in
      // the click handler, then let wagmi pick up the authorized state.
      if (inMetaMaskBrowser) {
        // The provider can be injected well after page load: wait for
        // ethereum#initialized / EIP-6963 instead of assuming it is there.
        const provider = ethereum ?? (await waitForInjectedProvider(10_000));
        if (!provider) {
          showFailure("No wallet provider was injected. Reopen this page inside MetaMask, then retry.");
          return;
        }
        const partialProvider = typeof (provider as { on?: unknown }).on !== "function";
        if (partialProvider) {
          showFailure("Your wallet exposes a limited provider (request only), so the app cannot subscribe to account changes. Refresh MetaMask and retry.");
          return;
        }
        // Start the request before any further await: iOS drops user
        // activation after an await for gesture-gated flows.
        const accountsRequest = withTimeout(
          provider.request({ method: "eth_requestAccounts" }) as Promise<unknown>,
          CONNECT_TIMEOUT_MS,
        );
        try {
          await accountsRequest;
        } catch (requestError) {
          const code = (requestError as { code?: number })?.code;
          if (code === 4001) {
            showFailure("You rejected the connection request in MetaMask.");
            return;
          }
          if (code === -32002) {
            showFailure("MetaMask already has a pending request for this site. Open MetaMask, approve or dismiss it, then retry.");
            return;
          }
          if (requestError instanceof ConnectTimeoutError) {
            showFailure("MetaMask didn't respond within 12 seconds. The prompt may still be open — check MetaMask, approve or dismiss it, then tap Retry.");
            return;
          }
          rememberError(requestError);
        }
      }
      try {
        await withTimeout(
          connectAsync({ connector, chainId: CHAIN_ID }),
          CONNECT_TIMEOUT_MS,
        );
        return;
      } catch (firstError) {
        rememberError(firstError);
      }
      // Explicit rejection: never re-prompt (raw retry or modal) — the user
      // already answered. Just say so and stop.
      if (isUserRejection(lastError)) {
        showFailure("You rejected the connection request.");
        return;
      }
      // The wallet already has a prompt open (-32002): a retry or the modal
      // would just stack another request behind it and both would look dead.
      if (isPendingRequest(lastError)) {
        showFailure(
          "Your wallet already has a pending request for this site. Open the wallet, approve or dismiss it, then retry.",
        );
        return;
      }
      // Timeout: the wallet prompt may still be pending. Do NOT stack a second
      // prompt or the modal on top of it (that races -32002); tell the user to
      // check the wallet, then Retry. finally{} clears the stuck mutation.
      if (timedOut) {
        showFailure(
          "Your wallet didn't respond within 12 seconds — the prompt may still be open in your wallet. Check it there, approve or dismiss it, then tap Retry.",
        );
        return;
      }
      // No provider behind this connector: the modal (WalletConnect QR /
      // deep links / other wallets) is the correct next step, not an error.
      if (isProviderNotFound(lastError)) {
        if (openConnectModal && !inMetaMaskBrowser) {
          openConnectModal();
          if (!hasWalletConnect) {
            showFailure(
              "WalletConnect is not configured in this build (NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID missing at build time). Install a browser wallet or rebuild with a project ID.",
            );
          }
        } else {
          showFailure("No browser wallet found. Install one, or open this page inside a wallet app.");
        }
        return;
      }
      // Injected connector failed (common inside MetaMask mobile); retry
      // through the raw provider below before giving up. Re-read it: the
      // provider may have been injected after the click.
      const rawProvider = getInjectedProvider();
      if (rawProvider) {
        try {
          // Also bounded: a never-settling prompt must not re-enter the hang.
          await withTimeout(
            rawProvider.request({ method: "eth_requestAccounts" }) as Promise<unknown>,
            CONNECT_TIMEOUT_MS,
          );
          // The provider is authorized now; retry through wagmi so its
          // connection state (and the rest of the app) updates too.
          await withTimeout(
            connectAsync({ connector, chainId: CHAIN_ID }),
            CONNECT_TIMEOUT_MS,
          );
          return;
        } catch (retryError) {
          rememberError(retryError);
          if (isUserRejection(lastError)) {
            showFailure("You rejected the connection request.");
            return;
          }
          if (timedOut) {
            showFailure(
              "Your wallet didn't respond within 12 seconds — check your wallet for a pending prompt, then tap Retry.",
            );
            return;
          }
          if (isPendingRequest(lastError)) {
            showFailure(
              "Your wallet already has a pending request for this site. Open the wallet, approve or dismiss it, then retry.",
            );
            return;
          }
        }
      }
      const baseMessage = toErrorMessage(lastError);
      const friendlyMessage = /\.on is not a function/.test(baseMessage)
        ? "Your wallet exposes a limited provider (request only). Refresh MetaMask and retry."
        : baseMessage;
      const message = friendlyMessage;
      showFailure(message);
      // Inside MetaMask the modal's MetaMask entry is a swallowed deep link,
      // so it would just look like another dead click: keep the inline error.
      if (openConnectModal && !inMetaMaskBrowser) {
        openConnectModal();
      } else if (!openConnectModal && !inMetaMaskBrowser) {
        showFailure(`${message} (wallet modal unavailable)`);
      }
    } finally {
      setBusy(false);
      // The attempt is over (or its timeout fired): drop the slow hint so the
      // next render cannot show a stale "Check your wallet…" tooltip.
      setSlow(false);
      // A timed-out connectAsync never settles, so the mutation would keep
      // `isPending` true and leave the button stuck. Clear it; the underlying
      // request may still complete and update the global connection state.
      if (timedOut) reset();
    }
  };
  return (
    <div className="relative flex items-center gap-2">
      <button
        type="button"
        className={`btn btn-primary btn-sm${pending ? " opacity-60" : ""}`}
        onClick={() => {
          void handleClick();
        }}
        aria-disabled={pending || undefined}
        aria-busy={pending}
        title={slow ? "The wallet prompt is still open — check your wallet app" : undefined}
      >
        {pending ? (slow ? "Check your wallet…" : "Connecting…") : "Connect wallet"}
      </button>
      {/* Secondary entry to the wallet modal: with an injected wallet present
          the primary CTA connects it directly, so WalletConnect / other
          wallets would otherwise be unreachable from the header. Hidden
          inside MetaMask's webview, where modal deep links silently no-op. */}
      {mounted && !inMetaMaskBrowserNow ? (
        <button
          type="button"
          // While a connect is in flight a second modal connect would race the
          // first prompt (-32002) and leave both looking stuck.
          disabled={pending}
          className="btn btn-ghost btn-sm hidden sm:inline-flex disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => {
            if (openConnectModal) {
              openConnectModal();
              if (!hasWalletConnect) {
                showFailure(
                  "WalletConnect is not configured in this build (NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID missing at build time).",
                );
              }
            } else {
              showFailure("The wallet modal is unavailable");
            }
          }}
        >
          Other wallets
        </button>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {pending ? (slow ? "Still connecting. Check your wallet app for a pending prompt." : "Connecting to wallet") : ""}
      </span>
      {displayError ? (
        <div
          role="alert"
          className="absolute right-0 top-full z-50 mt-1.5 flex w-[min(85vw,20rem)] items-start gap-1 rounded-lg border border-red-500/40 bg-ink-900 px-2.5 py-1.5 text-xs text-red-300 shadow-[0_10px_30px_rgb(0_0_0/0.6)]"
        >
          <span className="min-w-0 flex-1 whitespace-normal break-words pt-2">
            {displayError}
          </span>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded px-2 text-xs underline decoration-dotted text-red-200/90 hover:text-red-100"
            onClick={() => {
              dismissError();
              void handleClick();
            }}
          >
            retry
          </button>
          <button
            type="button"
            aria-label="Dismiss connection error"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded text-base leading-none text-red-300/80 hover:text-red-100"
            onClick={dismissError}
          >
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** RainbowKit's account button, shown only once connected — while
 *  disconnected our own CTA is the single connect entry in the header. */
function ConnectedAccountButton() {
  const mounted = useMounted();
  const { isConnected } = useAccount();
  if (!mounted || !isConnected) return null;
  return <ConnectButton showBalance={{ smallScreen: false, largeScreen: true }} />;
}

export function AppNav() {
  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-ink-700/70 bg-ink-950/80 backdrop-blur-xl"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-4 sm:px-6">
          <Link href="/" className="group flex min-h-10 min-w-10 shrink-0 items-center gap-2.5">
            <Image
              src={OBS_IMAGE_URL}
              alt="OBS token"
              width={36}
              height={36}
              unoptimized
              className="h-9 w-9 rounded-xl border border-emerald-400/40 object-cover shadow-[0_0_18px_rgb(0_255_136/0.45)]"
            />
            <span className="hidden flex-col leading-none sm:flex">
              <span className="text-sm font-bold tracking-tight">OBSCURA</span>
              <span className="text-xs text-ink-400">OBS · DAO · Lending · PoS</span>
            </span>
          </Link>

          <Suspense fallback={<NavLinksFallback variant="desktop" />}>
            <NavLinks variant="desktop" />
          </Suspense>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:block"><PqcToggle compact /></div>
            <NetworkChip />
            <ConnectWalletButton />
            <ConnectedAccountButton />
          </div>
        </div>

        {/* mobile scrollable nav */}
        <Suspense fallback={<NavLinksFallback variant="mobile" />}>
          <NavLinks variant="mobile" />
        </Suspense>
      </header>
      <WrongChainBanner />
      {/* Fixed bottom-left panel, only while disconnected. Kept outside the
          header because its backdrop-blur creates a containing block for
          fixed-position descendants. */}
      <WalletDiagnostics />
    </>
  );
}

export function DaoQuickLinks() {
  return (
    <div className="flex flex-wrap gap-2">
      {DAOS.map((d) => (
        <Link key={d.key} href={`/daos/${d.key}`} className="chip hover:border-emerald-500/50">
          {d.short}
        </Link>
      ))}
    </div>
  );
}
