"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useBlockNumber } from "wagmi";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import { DAO_KEYS, DAOS } from "@/lib/contracts";
import { getSitePointerAddress } from "@/lib/site-pointer";
import { isReadCallError, useRead, useReadMany } from "@/lib/hooks";
import { metricDataKey, useDaoMetrics, type MetricCall } from "@/lib/verified-reads";
import { fmt, shortAddr } from "@/lib/format";
import {
  Card,
  LinkPill,
  PageHeader,
  SectionTitle,
  Stat,
  StatGrid,
} from "@/components/ui";
import { DaoQuickLinks } from "@/components/app-nav";
import { SitePointerCard } from "@/components/site-pointer-card";
import { ObsTokenImage, TokenPair } from "@/components/token-images";

/** Placeholder for "no wallet": never a contract or a real holder. */
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;

/** Human-readable label for a DAO pulse metric. */
const PULSE_LABELS: Record<string, string> = {
  proposalCount: "Proposals",
  getProjectCount: "Projects",
  memberCount: "Members",
  getCurrentEpoch: "Epoch",
};
const callLabel = (key: string) => PULSE_LABELS[key] ?? key.replace(/^_+get/, "").replace(/Count$/, "");

/** One metric's value: only the read that reverted becomes "unavailable". */
const metricValue = (value: unknown) => {
  if (isReadCallError(value)) return "unavailable";
  if (value === undefined || value === null) return "—";
  return typeof value === "bigint" ? value.toString() : String(value);
};

/** Compact alert for failed on-chain reads, with a retry. */
function ReadError({ onRetry, message }: { onRetry: () => void; message?: string }) {
  const gatewayBlocked =
    typeof message === "string" &&
    (message.includes("no injected wallet provider") ||
      message.includes("External RPC blocked by CSP") ||
      message.includes("blocked by CSP") ||
      message.includes("expected Arbitrum One"));
  return (
    <div
      role="alert"
      className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
    >
      <span>
        {gatewayBlocked
          ? "Connect a wallet on Arbitrum One to load live data on this IPFS gateway (external RPC is blocked by CSP)."
          : "Couldn’t read live data from Arbitrum One."}
      </span>
      <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}

function NetworkBanner() {
  // Actual wallet chain (useChainId mirrors the wagmi config chain). When the
  // wallet is connected on the wrong network the global WrongChainBanner in
  // the header already offers the switch — don't duplicate it here.
  const { isConnected } = useAccount();
  if (isConnected) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
      <span>Connect a wallet to trade OBS, join a DAO, vote, lend or operate the POS terminal.</span>
      <span className="chip chip-warn">Target chain · 42161</span>
    </div>
  );
}

function TokenSnapshot() {
  const { address } = useAccount();
  const nameRead = useRead<string>("obs", "name");
  const symbolRead = useRead<string>("obs", "symbol");
  const supplyRead = useRead<bigint>("obs", "totalSupply");
  const priceRead = useRead<bigint>("obs", "currentPrice");
  const reserveRead = useRead<bigint>("obs", "daiReserve");
  const votesRead = useRead<bigint>("obs", "getVotes", [address ?? NO_WALLET], {
    enabled: !!address,
  });
  const remainingRead = useRead<bigint>("obs", "remainingMintable");

  const reads = [nameRead, symbolRead, supplyRead, priceRead, reserveRead, votesRead, remainingRead];
  const hasError = reads.some((read) => read.error);
  const headerLoading = nameRead.isLoading || symbolRead.isLoading;
  // Skeleton while a read is in flight; "—" (via fmt) once it has failed.
  const amount = (read: { data?: unknown; isLoading: boolean }, dp = 2) => {
    if (read.isLoading) {
      return <span className="skeleton inline-block h-6 w-24 align-middle" />;
    }
    if (isReadCallError(read.data)) return "unavailable";
    if (read.data === undefined || read.data === null) return "—";
    return fmt(read.data, 18, dp);
  };

  return (
    <Card className="relative overflow-hidden lg:col-span-2" hover>
      <div className="absolute -right-14 -top-20 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <ObsTokenImage size={48} />
          <div>
            <div className="label">Bonding-curve asset</div>
            <h2 className="mt-1 text-xl font-bold">
              {headerLoading ? (
                <span className="skeleton inline-block h-6 w-40 align-middle" />
              ) : (
                <>
                  {nameRead.data ?? "Obscura"}{" "}
                  <span className="text-emerald-300">{symbolRead.data ?? "OBS"}</span>
                </>
              )}
            </h2>
          </div>
        </div>
        <span className="chip">On-chain reads</span>
      </div>
      <div className="relative mt-7 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        <div className="min-w-0">
          <div className="label">Spot price</div>
          <div className="mono mt-1 break-all text-base text-ink-50 sm:text-lg">
            {amount(priceRead, 8)}
            {!priceRead.isLoading && <span className="text-xs text-ink-400"> DAI</span>}
          </div>
        </div>
        <div className="min-w-0">
          <div className="label">Supply</div>
          <div className="mono mt-1 break-all text-base text-ink-50 sm:text-lg">{amount(supplyRead)}</div>
        </div>
        <div className="min-w-0">
          <div className="label">DAI reserve</div>
          <div className="mono mt-1 break-all text-base text-ink-50 sm:text-lg">{amount(reserveRead)}</div>
        </div>
        <div className="min-w-0">
          <div className="label">Your voting power</div>
          <div className="mono mt-1 break-all text-base text-violet-300 sm:text-lg">{address ? amount(votesRead) : "Connect a wallet"}</div>
        </div>
      </div>
      {hasError && (
        <ReadError
          message={(reads.find((r) => r.error)?.error as Error | undefined)?.message}
          onRetry={() =>
            reads.forEach((read) => {
              if (read.error) void read.refetch();
            })
          }
        />
      )}
      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink-700/70 pt-4">
        <span className="text-xs text-ink-400">
          {remainingRead.isLoading ? (
            <span className="skeleton inline-block h-4 w-32 align-middle" />
          ) : isReadCallError(remainingRead.data)
            ? "unavailable"
            : `${fmt(remainingRead.data, 18, 0)} OBS remaining to mint`}
        </span>
        <div className="flex gap-2">
          <LinkPill href="/token">Trade OBS</LinkPill>
          <LinkPill href="/lp">Vote with LP</LinkPill>
        </div>
      </div>
    </Card>
  );
}

/**
 * Every DAO in the live spec suite exposes the same unified AntarcticICE
 * interface, so the home pulse reads the same three getters from all 14.
 */
const PULSE_CALLS: Record<string, MetricCall[]> = Object.fromEntries(
  DAO_KEYS.map((key) => [
    key,
    [{ fn: "proposalCount" }, { fn: "memberCount" }, { fn: "getCurrentEpoch" }],
  ]),
);
function DaoPulse() {
  return (
    <Card className="lg:col-span-2">
      <SectionTitle right={<LinkPill href="/daos">All DAOs</LinkPill>}>DAO pulse</SectionTitle>
      <div className="grid gap-2 sm:grid-cols-2">
        {DAOS.map((dao) => (
          <DaoPulseCard key={dao.key} dao={dao} calls={PULSE_CALLS[dao.key] ?? []} />
        ))}
      </div>
    </Card>
  );
}

function DaoPulseCard({
  dao,
  calls,
}: {
  dao: (typeof DAOS)[number];
  calls: MetricCall[];
}) {
  // allowFailure keeps a reverting read from rejecting the bundle: it becomes
  // { __error } and its siblings still render.
  const { data, isLoading } = useDaoMetrics(dao.key, calls, { allowFailure: true });
  const [primary, ...secondary] = calls;
  const labelOf = (c: MetricCall) => ("label" in c && c.label ? c.label : callLabel("fn" in c ? c.fn : c.verified));
  const valueOf = (c: MetricCall | undefined) => (c ? data?.[metricDataKey(c)] : undefined);
  return (
    <Link
      href={`/daos/${dao.key}`}
      className="group flex min-w-0 items-center justify-between rounded-xl border border-ink-800 bg-ink-900/60 p-3 transition hover:border-emerald-500/40 hover:bg-ink-800/80"
    >
      <div className="flex min-w-0 items-center gap-3">
        <TokenPair size={34} />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-ink-100">{dao.name}</div>
          <div className="mt-0.5 truncate text-xs text-ink-400">{dao.role}</div>
        </div>
      </div>
      <div className="shrink-0 text-right">
        {isLoading ? (
          <span className="skeleton inline-block h-5 w-12" />
        ) : (
          <>
            <div className={`mono text-sm ${isReadCallError(valueOf(primary)) ? "text-ink-500" : "text-ink-50"}`}>
              {metricValue(valueOf(primary))}
            </div>
            <div className="text-xs text-ink-400">{labelOf(primary)}</div>
            {secondary.length > 0 && (
              <div className="mt-1 space-y-0.5 text-[10px] leading-tight text-ink-500">
                {secondary.map((c, i) => (
                  <div key={i} className="whitespace-nowrap">
                    {labelOf(c)}{" "}
                    <span className={isReadCallError(valueOf(c)) ? "text-ink-500" : "text-ink-400"}>
                      {valueOf(c) !== undefined && !isReadCallError(valueOf(c))
                        ? metricValue(valueOf(c))
                        : "unavailable"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <span className="ml-3 text-ink-600 transition group-hover:translate-x-0.5 group-hover:text-emerald-400">›</span>
    </Link>
  );
}

function ArchitectureCard() {
  return (
    <Card className="overflow-hidden">
      <SectionTitle>One interface, every live contract</SectionTitle>
      <p className="text-sm leading-6 text-ink-300">
        OBSCURA keeps every read and write pointed at the live Arbitrum deployments — core contracts plus {DAOS.length} community DAOs.
        No mock balances, no hidden backend signer: your wallet signs every state change.
      </p>
      <div className="mt-5 space-y-3">
        {[
          ["01", "OBS curve", "Buy / exit / delegate", "text-emerald-300"],
          ["02", "DAC LP", "Monthly voting weight", "text-fuchsia-300"],
          ["03", "PQC layer", "WOTS+ consent proofs", "text-violet-300"],
          ["04", "Index API", "Events, proposals, votes", "text-cyan-300"],
        ].map(([n, title, copy, tone]) => (
          <div key={n} className="flex items-center gap-3 rounded-lg border border-ink-800 bg-ink-900/50 px-3 py-2.5">
            <span className={`mono text-xs ${tone}`}>{n}</span>
            <span className="text-sm font-semibold text-ink-100">{title}</span>
            <span className="ml-auto text-xs text-ink-400">{copy}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <span className="chip chip-ok">Arbitrum One</span>
        <span className="chip chip-violet">Wagmi + Viem</span>
        <span className="chip">SQLite indexer</span>
      </div>
    </Card>
  );
}

function ActivityCard() {
  const { data, isLoading } = useReadMany(
    "obs",
    [
      { fn: "totalMinted" },
      { fn: "totalExited" },
      { fn: "totalBurned" },
      { fn: "exitCount" },
    ],
    // Same failure mode as the DAO pulse: one reverting counter must not hide
    // the three that answered.
    { allowFailure: true },
  );
  return (
    <Card>
      <SectionTitle right={<LinkPill href="/activity">Explore</LinkPill>}>Protocol activity</SectionTitle>
      <div className="space-y-1">
        {([
          ["Total minted", data?.totalMinted, "OBS"],
          ["Total exited", data?.totalExited, "OBS"],
          ["Total burned", data?.totalBurned, "OBS"],
          ["Exit operations", data?.exitCount, "events"],
        ] as [string, unknown, string][]).map(([label, value, unit]) => (
          <div key={label as string} className="flex items-center justify-between border-b border-ink-800/70 py-2.5 last:border-0">
            <span className="text-sm text-ink-400">{label}</span>
            {isLoading ? (
              <span className="skeleton h-4 w-20" />
            ) : isReadCallError(value) ? (
              <span className="text-xs text-ink-500">unavailable</span>
            ) : (
              <span className="mono text-sm text-ink-50">{fmt(value as bigint, unit === "OBS" ? 18 : 0, 2)} <span className="text-xs text-ink-400">{unit}</span></span>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function Home() {
  const { address } = useAccount();
  const { data: block, error: blockError, refetch: refetchBlock } = useBlockNumber({ watch: true });
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useReadMany(
    "obs",
    [{ fn: "totalSupply" }, { fn: "MAX_SUPPLY" }, { fn: "currentPrice" }],
    // Same failure mode as the DAO pulse: one reverting stat must not blank
    // the others.
    { allowFailure: true },
  );
  const sitePointer = getSitePointerAddress();
  const statsUnavailable = stats ? Object.values(stats).some(isReadCallError) : false;

  const capProgress = useMemo(() => {
    const supply = typeof stats?.totalSupply === "bigint" ? stats.totalSupply : undefined;
    const cap = typeof stats?.MAX_SUPPLY === "bigint" ? stats.MAX_SUPPLY : undefined;
    if (!supply || !cap || cap === 0n) return 0;
    return Math.min(100, Number((supply * 10000n) / cap) / 100);
  }, [stats]);

  return (
    <div>
      <NetworkBanner />
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span>Command center</span>
            <span className="chip">Arbitrum One</span>
            <span className="chip chip-emerald">RWA project · robot enforcement</span>
          </span>
        }
        subtitle="A transparent RWA operating layer for OBS, community treasuries, post-quantum payments and robot-enforced DAO decisions."
        right={
          <div className="flex items-center gap-2">
            <span className="chip mono">block {block?.toString() ?? (blockError ? "unavailable" : "—")}</span>
            {address && <span className="chip mono">{shortAddr(address, 5)}</span>}
          </div>
        }
      />

      <div className="mb-5 overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-ink-900/70 to-violet-500/10 p-5 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="label text-emerald-300">OBS ecosystem terminal</div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-50 sm:text-5xl">
              Ship value. <span className="text-emerald-300">Vote monthly.</span> Stay verifiable.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-300 sm:text-base">
              Trade the OBS curve, route capital through DAOs, use expiring monthly LP as the
              voting rail and verify merchant consent with a post-quantum signature.
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
            <TokenPair size={52} linked />
            <div className="flex flex-wrap gap-2">
              <Link href="/token" className="btn btn-primary">Open OBS terminal</Link>
              <Link href="/daos" className="btn btn-ghost">Enter governance</Link>
            </div>
          </div>
        </div>
        <div className="mt-6 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-ink-700/60 bg-ink-950/30 p-3">
            <div className="label">Wallet-aware</div>
            <div className="mt-1 text-sm text-ink-200">Reads live for everyone; writes require your signature.</div>
          </div>
          <div className="rounded-xl border border-ink-700/60 bg-ink-950/30 p-3">
            <div className="label">One chain</div>
            <div className="mt-1 text-sm text-ink-200">Arbitrum One · 42161 · low-cost governance.</div>
          </div>
          <div className="rounded-xl border border-ink-700/60 bg-ink-950/30 p-3">
            <div className="label">Indexed</div>
            <div className="mt-1 text-sm text-ink-200">Events, votes and transfers are queryable through the API.</div>
          </div>
        </div>
      </div>

      <StatGrid>
        <Stat label="OBS supply" value={statsLoading ? "Loading…" : isReadCallError(stats?.totalSupply) ? "unavailable" : fmt(stats?.totalSupply as bigint, 18, 0)} sub={typeof stats?.totalSupply === "bigint" ? `${capProgress.toFixed(2)}% of cap` : undefined} tone="ok" />
        <Stat label="OBS price" value={statsLoading ? "Loading…" : isReadCallError(stats?.currentPrice) ? "unavailable" : `${fmt(stats?.currentPrice as bigint, 18, 7)} DAI`} sub="Bonding curve quote" tone="violet" />
        <Stat label="DAO deployments" value={String(DAOS.length)} sub="Treasuries + governance" />
        <Stat label="Chain" value="42161" sub="Arbitrum One" tone="warn" />
      </StatGrid>
      {(statsUnavailable || blockError) && (
        <ReadError
          message={
            (statsError as Error | undefined)?.message ??
            (blockError as Error | undefined)?.message ??
            (stats
              ? (Object.values(stats).find(isReadCallError) as { __error: string } | undefined)?.__error
              : undefined)
          }
          onRetry={() => {
            if (statsUnavailable) void refetchStats();
            if (blockError) void refetchBlock();
          }}
        />
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-4">
        <TokenSnapshot />
        <ArchitectureCard />
      </div>

      <div className={`mt-5 grid gap-5 ${sitePointer ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        <DaoPulse />
        <ActivityCard />
        {sitePointer && <SitePointerCard />}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink-800 pt-5">
        <div>
          <div className="label">Governance rail</div>
          <p className="mt-1 text-sm text-ink-300">Every DAO issues 100 expiring LP per member each 30-day epoch — 50 LP proposes, 1 LP = 1 vote.</p>
        </div>
        <DaoQuickLinks />
      </div>
    </div>
  );
}
