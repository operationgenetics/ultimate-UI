"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, Empty, PageHeader, SectionTitle, Stat, StatGrid, Tabs } from "@/components/ui";
import { TokenPair } from "@/components/token-images";
import { API_BASE, CONTRACTS, DAO_KEYS, apiUrl } from "@/lib/contracts";
import { fmt, shortAddr } from "@/lib/format";

type EventItem = {
  contract: string;
  name: string;
  topic0: string;
  txHash: string;
  blockNumber: number;
  logIndex: number;
  address: string;
  args: Record<string, unknown>;
};

/** A partial 200 response must never crash rendering: coerce to an array. */
function asArray<T>(v: T[] | undefined): T[] {
  return Array.isArray(v) ? v : [];
}

const numOrDash = (v?: number) => (typeof v === "number" ? String(v) : "—");

/** BigInt() throws on malformed values from the indexer; fall back to zero. */
const bigOrZero = (v: unknown): bigint => {
  try {
    return BigInt((v as string | number | bigint | undefined) ?? 0);
  } catch {
    return 0n;
  }
};

function useApi<T>(url: string, enabled = true) {
  return useQuery<T>({
    queryKey: ["api", url],
    queryFn: async () => {
      const r = await fetch(apiUrl(url));
      const ct = r.headers.get("content-type") ?? "";
      if (!r.ok) {
        // Static IPFS/ENS exports have no /api routes; gateways often return HTML 404 pages.
        const text = ct.includes("text/html") ? "" : await r.text().catch(() => "");
        const clean = text.replace(/\s+/g, " ").trim().slice(0, 160);
        throw new Error(clean || `Indexer API unavailable (HTTP ${r.status}).`);
      }
      if (!ct.includes("application/json")) {
        // Some gateways return 200 index.html for unknown paths.
        throw new Error("Indexer API unavailable (static hosting has no /api routes). Set NEXT_PUBLIC_API_BASE_URL to an external indexer.");
      }
      return r.json() as Promise<T>;
    },
    staleTime: 10_000,
    enabled,
    retry: enabled ? 1 : false,
  });
}

function EventTable({ contract }: { contract?: string }) {
  const { data, isLoading, error } = useApi<{ total: number; items: EventItem[] }>(
    `/api/events?limit=80${contract ? `&contract=${contract}` : ""}`,
  );
  const items = asArray(data?.items);
  if (isLoading) return <div className="space-y-2"><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /></div>;
  if (error) return <Empty text={`Indexer unavailable: ${error.message}`} />;
  if (!items.length) return <Empty text="No events have been indexed yet." />;
  return (
    <div className="overflow-x-auto">
      <table className="table min-w-[760px]">
        <thead><tr><th>Contract</th><th>Event</th><th>Args</th><th>Block</th><th>Tx</th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={`${item.txHash}-${item.logIndex}`}>
              <td><span className="chip">{CONTRACTS[item.contract as keyof typeof CONTRACTS]?.short ?? item.contract}</span></td>
              <td className="font-medium text-ink-100">{item.name}</td>
              <td><code className="block max-w-[330px] truncate text-xs text-ink-400" title={JSON.stringify(item.args)}>{JSON.stringify(item.args)}</code></td>
              <td className="mono text-xs text-ink-400">{item.blockNumber}</td>
              <td><a href={`https://arbiscan.io/tx/${item.txHash}`} target="_blank" rel="noreferrer" className="mono text-xs text-emerald-300 hover:underline">{shortAddr(item.txHash, 5)}</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type TransferItem = { token: string; from: string; to: string; value: string; txHash: string; blockNumber: number; logIndex: number };
type LeaderRow = { addr: string; inflow: string; outflow: string; net: string };

function TransfersPanel() {
  const { data, isLoading, error } = useApi<{ total: number; items: TransferItem[]; leaderboard: LeaderRow[] }>(
    "/api/transfers?limit=80",
  );
  const items = asArray(data?.items);
  const leaderboard = asArray(data?.leaderboard);
  if (isLoading) return <div className="space-y-2"><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /></div>;
  if (error) return <Empty text={`Indexer unavailable: ${error.message}`} />;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="overflow-x-auto">
        <div className="label mb-2">OBS transfers · {data?.total ?? items.length} indexed</div>
        {!items.length ? (
          <Empty text="No OBS transfers have been indexed yet." />
        ) : (
          <table className="table min-w-[640px]">
            <thead><tr><th>From</th><th>To</th><th>Value (OBS)</th><th>Block</th><th>Tx</th></tr></thead>
            <tbody>
              {items.map((t) => (
                <tr key={`${t.txHash}-${t.logIndex}`}>
                  <td className="mono text-xs text-ink-300">{shortAddr(t.from, 5)}</td>
                  <td className="mono text-xs text-ink-300">{shortAddr(t.to, 5)}</td>
                  <td className="mono text-xs text-emerald-300">{fmt(bigOrZero(t.value), 18, 4)}</td>
                  <td className="mono text-xs text-ink-400">{t.blockNumber}</td>
                  <td><a href={`https://arbiscan.io/tx/${t.txHash}`} target="_blank" rel="noreferrer" className="mono text-xs text-emerald-300 hover:underline">{shortAddr(t.txHash, 5)}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div>
        <div className="label mb-2">Net holders (top 25)</div>
        {!leaderboard.length ? (
          <Empty text="No holders yet." />
        ) : (
          <div className="space-y-1.5">
            {leaderboard.map((h, i) => (
              <div key={h.addr} className="flex items-center justify-between gap-2 rounded-lg border border-ink-800 bg-ink-900/50 px-3 py-2">
                <span className="mono text-xs text-ink-400">#{i + 1}</span>
                <span className="mono flex-1 truncate text-xs text-ink-200" title={h.addr}>{shortAddr(h.addr, 6)}</span>
                <span className="mono text-xs text-emerald-300">{fmt(bigOrZero(h.net), 18, 2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

type StatsResponse = {
  ok: boolean;
  liveReadsOk: boolean;
  blockNumber: number | null;
  obs: Record<string, string>;
  index: {
    contracts: number;
    totalEvents: number;
    votes: number;
    uniqueVoters: number;
    uniqueAddresses: number;
    byContract: Array<{ contract: string; n: number; lastBlock: number }>;
    byEvent: Array<{ contract: string; name: string; n: number }>;
    daoSummaries: Array<{ contract: string; name: string; proposals: number; open: number }>;
  };
};

const obsStat = (v?: string) => {
  if (!v) return "—";
  try {
    return fmt(BigInt(v), 18, 4);
  } catch {
    return "—";
  }
};

function StatsPanel() {
  const { data, isLoading, error } = useApi<StatsResponse>("/api/stats");
  if (isLoading) return <div className="space-y-2"><div className="skeleton h-20 w-full" /><div className="skeleton h-40 w-full" /></div>;
  if (error || !data) return <Empty text="Stats unavailable — the indexer may still be warming up." />;
  const obs = data.obs ?? {};
  const index = data.index;
  const byContract = asArray(index?.byContract);
  const byEvent = asArray(index?.byEvent);
  return (
    <div className="space-y-5">
      {data.liveReadsOk === false && <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">Some live OBS reads failed — values below may be incomplete.</div>}
      <StatGrid>
        <Stat label="OBS supply" value={obsStat(obs.totalSupply)} sub={`block ${data.blockNumber ?? "—"}`} tone="ok" />
        <Stat label="Curve price" value={`${obsStat(obs.currentPrice)} DAI`} sub="live read" tone="violet" />
        <Stat label="DAI reserve" value={obsStat(obs.daiReserve)} sub="bonding curve" tone="warn" />
        <Stat label="Indexed events" value={numOrDash(index?.totalEvents)} sub={`${numOrDash(index?.contracts)} contracts · ${numOrDash(index?.votes)} votes`} />
      </StatGrid>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="overflow-x-auto">
          <div className="label mb-2">Events by contract</div>
          {!byContract.length ? <Empty text="Nothing indexed yet." /> : (
            <table className="table">
              <thead><tr><th>Contract</th><th>Events</th><th>Last block</th></tr></thead>
              <tbody>
                {byContract.map((c) => (
                  <tr key={c.contract}>
                    <td><span className="chip">{CONTRACTS[c.contract as keyof typeof CONTRACTS]?.short ?? c.contract}</span></td>
                    <td className="mono text-xs text-ink-200">{c.n}</td>
                    <td className="mono text-xs text-ink-400">{c.lastBlock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="overflow-x-auto">
          <div className="label mb-2">Most frequent events</div>
          {!byEvent.length ? <Empty text="Nothing indexed yet." /> : (
            <table className="table">
              <thead><tr><th>Contract</th><th>Event</th><th>Count</th></tr></thead>
              <tbody>
                {byEvent.slice(0, 15).map((e) => (
                  <tr key={`${e.contract}-${e.name}`}>
                    <td><span className="chip">{CONTRACTS[e.contract as keyof typeof CONTRACTS]?.short ?? e.contract}</span></td>
                    <td className="text-xs text-ink-200">{e.name}</td>
                    <td className="mono text-xs text-ink-400">{e.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function IndexerCard() {
  const { data, isLoading, error, refetch, isFetching } = useApi<{ cursor: number | null; lastSyncAt: number | null; counts: { events: number; transfers: number; proposals: number; votes: number }; lastEvent: EventItem | null }>(
    "/api/status?fresh=0",
  );
  return (
    <Card>
      <SectionTitle right={<span className={error ? "chip chip-warn" : "chip chip-ok"}>SQLite API</span>}>Indexer status</SectionTitle>
      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs leading-5 text-red-200">
          <div className="font-semibold">Indexer status unavailable</div>
          <div className="mono mt-1 break-words">{error.message}</div>
          <button className="btn btn-ghost btn-sm mt-2" disabled={isFetching} onClick={() => void refetch()}>
            {isFetching ? "Retrying…" : "Retry"}
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <Stat label="Events" value={isLoading ? undefined : numOrDash(data?.counts?.events)} />
            <Stat label="Transfers" value={isLoading ? undefined : numOrDash(data?.counts?.transfers)} />
            <Stat label="Proposals" value={isLoading ? undefined : numOrDash(data?.counts?.proposals)} />
            <Stat label="Votes" value={isLoading ? undefined : numOrDash(data?.counts?.votes)} />
          </div>
          <div className="mt-4 text-xs text-ink-500">Cursor block: {data?.cursor ?? "—"} · API refreshes in the background.</div>
        </>
      )}
    </Card>
  );
}

export default function ActivityPage() {
  const [tab, setTab] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [syncDisabled, setSyncDisabled] = useState(false);
  const queryClient = useQueryClient();
  // Shares the ["api", "/api/status?fresh=0"] cache entry with IndexerCard.
  // An empty API_BASE is valid only when a same-origin /api exists; if the
  // probe fails there is no API to talk to (e.g. an IPFS static export).
  const statusProbe = useApi<{ ok?: boolean }>("/api/status?fresh=0");
  const apiUnavailable = !API_BASE && statusProbe.isError;

  const contractFilter =
    tab === "all" ? undefined :
      tab === "obs" ? "obs" :
        tab === "daos" ? DAO_KEYS.join(",") : undefined;

  const syncNow = async () => {
    if (apiUnavailable) return;
    setSyncing(true);
    setSyncMsg("");
    try {
      const r = await fetch(apiUrl("/api/sync"), { method: "POST" });
      const j = (await r.json()) as { ok: boolean; error?: string; scanned?: number; logs?: number };
      if (!j.ok && r.status === 401) {
        // Production deploys gate manual sync behind INDEXER_SYNC_SECRET
        // (header-only, server-to-server) — the browser button must degrade
        // to an explanation instead of an always-failing click.
        setSyncDisabled(true);
        setSyncMsg(
          "Manual sync is disabled on this deployment — the indexer syncs automatically and backfill runs server-side.",
        );
        return;
      }
      setSyncMsg(
        j.ok
          ? `Synced ${j.scanned ?? 0} blocks · ${j.logs ?? 0} new events`
          : r.status === 503
            // A 503 is usually a transient RPC/gateway hiccup: keep the
            // button enabled so the user can retry instead of losing it
            // for the rest of the session.
            ? `Sync temporarily unavailable (HTTP 503)${j.error ? `: ${j.error}` : ""} — try again.`
            : (j.error ?? "Sync failed"),
      );
      await queryClient.invalidateQueries({ queryKey: ["api"] });
    } catch (e) {
      setSyncMsg((e as Error).message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-3"><TokenPair size={38} linked />Protocol activity</span>}
        subtitle="Indexed events, transfers, proposals and votes from every live deployment. The API also supports filters for your own analytics stack."
        right={apiUnavailable || (!API_BASE && !statusProbe.isSuccess) ? (
          // No API base and the probe hasn't succeeded (yet): in a static
          // export it never will, so the link must not point at a 404 path.
          <span className="btn btn-ghost btn-sm cursor-not-allowed opacity-50" aria-disabled="true" title="No indexer API is reachable">
            Open API ↗
          </span>
        ) : (
          <a className="btn btn-ghost btn-sm" href={apiUrl("/api/status")} target="_blank" rel="noreferrer">Open API ↗</a>
        )}
      />
      {apiUnavailable && (
        <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-5 text-amber-100">
          <span className="font-semibold">Indexer API not configured.</span>{" "}
          This build uses same-origin <span className="mono">/api</span> because{" "}
          <span className="mono">NEXT_PUBLIC_API_BASE_URL</span> is unset, and no same-origin indexer responded.
          Static exports hosted on IPFS/ENS must set <span className="mono">NEXT_PUBLIC_API_BASE_URL</span> to an
          external indexer at build time. Activity data, <span className="mono">Sync now</span> and{" "}
          <span className="mono">Open API</span> stay disabled until it responds.
        </div>
      )}
      <IndexerCard />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          tabs={[
            { id: "all", label: "All contracts" },
            { id: "obs", label: "OBS" },
            { id: "daos", label: "DAO events" },
            { id: "transfers", label: "Transfers" },
            { id: "stats", label: "Stats" },
          ]}
          active={tab}
          onChange={setTab}
        />
        <div className="flex items-center gap-2">
          {syncMsg && <span className="text-xs text-ink-400">{syncMsg}</span>}
          <button className="btn btn-ghost btn-sm" disabled={syncing || apiUnavailable || syncDisabled} onClick={() => void syncNow()}>
            {syncing ? "Syncing…" : "Sync now"}
          </button>
        </div>
      </div>
      <Card className="mt-4">
        {tab === "transfers" ? (
          <>
            <SectionTitle>OBS transfer history</SectionTitle>
            <TransfersPanel />
          </>
        ) : tab === "stats" ? (
          <>
            <SectionTitle>Live stats & index aggregates</SectionTitle>
            <StatsPanel />
          </>
        ) : (
          <>
            <SectionTitle>Latest decoded events</SectionTitle>
            <EventTable contract={contractFilter} />
          </>
        )}
      </Card>
    </div>
  );
}
