"use client";

import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { CHAIN_ID, DAOS, OBS_IMAGE_URL } from "@/lib/contracts";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/token", label: "OBS Token" },
  { href: "/send", label: "Send" },
  { href: "/daos", label: "DAOs" },
  { href: "/lp", label: "LP Voting" },
  { href: "/loans", label: "Lending" },
  { href: "/pos", label: "Point of Sale" },
  { href: "/pqc", label: "PQC Lab" },
  { href: "/activity", label: "Activity" },
  { href: "/console", label: "Console" },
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
      <nav className="hidden flex-1 items-center gap-1 lg:flex">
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
    <div className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
      {LINKS.map((l) => {
        const active = isActive(pathname, l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${
              active ? "bg-ink-800 text-emerald-glow" : "text-ink-400"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </div>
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
    <div className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium text-ink-400">
          {l.label}
        </Link>
      ))}
    </div>
  );
}

/** Live network state: never claim Arbitrum One when the wallet is elsewhere. */
function NetworkChip() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  if (!isConnected) {
    return <span className="chip hidden md:inline-flex">○ Not connected</span>;
  }
  if (chainId !== CHAIN_ID) {
    return (
      <button
        type="button"
        className="chip chip-warn hidden md:inline-flex"
        onClick={() => switchChain({ chainId: CHAIN_ID })}
      >
        Switch to Arbitrum One
      </button>
    );
  }
  return <span className="chip chip-ok hidden md:inline-flex">● Arbitrum One</span>;
}

export function AppNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/70 bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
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
            <span className="text-[11px] text-ink-400">OBS · DAO · Lending · PoS</span>
          </span>
        </Link>

        <Suspense fallback={<NavLinksFallback variant="desktop" />}>
          <NavLinks variant="desktop" />
        </Suspense>

        <div className="ml-auto flex items-center gap-3">
          <NetworkChip />
          <ConnectButton showBalance={{ smallScreen: false, largeScreen: true }} />
        </div>
      </div>

      {/* mobile scrollable nav */}
      <Suspense fallback={<NavLinksFallback variant="mobile" />}>
        <NavLinks variant="mobile" />
      </Suspense>
    </header>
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
