"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, Empty, PageHeader, SectionTitle, Stat, StatGrid, Tabs } from "@/components/ui";
import { TokenPair } from "@/components/token-images";
import { CONTRACTS, DAO_KEYS, apiUrl } from "@/lib/contracts";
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

function useApi<T>(url: string) {
  return useQuery<T>({
    queryKey: ["api", url],
    queryFn: async () => {
      const r = await fetch(apiUrl(url));
      if (!r.ok) throw new Error(await r.text());
      return r.json() as Promise<T>;
    },
    staleTime: 10_000,
  });
}

function EventTable({ contract }: { contract?: string }) {
  const { data, isLoading, error } = useApi<{ total: number; items: EventItem[] }>(
    `/api/events?limit=80${contract ? `&contract=${contract}` : ""}`,
  );
  if (isLoading) return <div className="space-y-2"><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /></div>;
  if (error || !data?.items.length) return <Empty text={error ? "Indexer unavailable — run `pnpm indexer` or press Sync now." : "No events have been indexed yet."} />;
  return (
    <div className="overflow-x-auto">
      <table className="table min-w-[760px]">
        <thead><tr><th>Contract</th><th>Event</th><th>Args</th><th>Block</th><th>Tx</th></tr></thead>
        <tbody>
          {data.items.map((item) => (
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
  if (isLoading) return <div className="space-y-2"><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /></div>;
  if (error) return <Empty text="Indexer unavailable — run `pnpm indexer` or press Sync now." />;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="overflow-x-auto">
        <div className="label mb-2">OBS transfers · {data?.total ?? 0} indexed</div>
        {!data?.items.length ? (
          <Empty text="No OBS transfers have been indexed yet." />
        ) : (
          <table className="table min-w-[640px]">
            <thead><tr><th>From</th><th>To</th><th>Value (OBS)</th><th>Block</th><th>Tx</th></tr></thead>
            <tbody>
              {data.items.map((t) => (
                <tr key={`${t.txHash}-${t.logIndex}`}>
                  <td className="mono text-xs text-ink-300">{shortAddr(t.from, 5)}</td>
                  <td className="mono text-xs text-ink-300">{shortAddr(t.to, 5)}</td>
                  <td className="mono text-xs text-emerald-300">{fmt(BigInt(t.value || "0"), 18, 4)}</td>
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
        {!data?.leaderboard.length ? (
          <Empty text="No holders yet." />
        ) : (
          <div className="space-y-1.5">
            {data.leaderboard.map((h, i) => (
              <div key={h.addr} className="flex items-center justify-between gap-2 rounded-lg border border-ink-800 bg-ink-900/50 px-3 py-2">
                <span className="mono text-xs text-ink-400">#{i + 1}</span>
                <span className="mono flex-1 truncate text-xs text-ink-200" title={h.addr}>{shortAddr(h.addr, 6)}</span>
                <span className="mono text-xs text-emerald-300">{fmt(BigInt(h.net || "0"), 18, 2)}</span>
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

const obsStat = (v?: string) => (v ? fmt(BigInt(v), 18, 4) : "—");

function StatsPanel() {
  const { data, isLoading, error } = useApi<StatsResponse>("/api/stats");
  if (isLoading) return <div className="space-y-2"><div className="skeleton h-20 w-full" /><div className="skeleton h-40 w-full" /></div>;
  if (error || !data) return <Empty text="Stats unavailable — the indexer may still be warming up." />;
  return (
    <div className="space-y-5">
      {!data.liveReadsOk && <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">Some live OBS reads failed — values below may be incomplete.</div>}
      <StatGrid>
        <Stat label="OBS supply" value={obsStat(data.obs.totalSupply)} sub={`block ${data.blockNumber ?? "—"}`} tone="ok" />
        <Stat label="Curve price" value={`${obsStat(data.obs.currentPrice)} DAI`} sub="live read" tone="violet" />
        <Stat label="DAI reserve" value={obsStat(data.obs.daiReserve)} sub="bonding curve" tone="warn" />
        <Stat label="Indexed events" value={String(data.index.totalEvents)} sub={`${data.index.contracts} contracts · ${data.index.votes} votes`} />
      </StatGrid>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="overflow-x-auto">
          <div className="label mb-2">Events by contract</div>
          {!data.index.byContract.length ? <Empty text="Nothing indexed yet." /> : (
            <table className="table">
              <thead><tr><th>Contract</th><th>Events</th><th>Last block</th></tr></thead>
              <tbody>
                {data.index.byContract.map((c) => (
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
          {!data.index.byEvent.length ? <Empty text="Nothing indexed yet." /> : (
            <table className="table">
              <thead><tr><th>Contract</th><th>Event</th><th>Count</th></tr></thead>
              <tbody>
                {data.index.byEvent.slice(0, 15).map((e) => (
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
  const { data, isLoading } = useApi<{ cursor: number | null; lastSyncAt: number | null; counts: { events: number; transfers: number; proposals: number; votes: number }; lastEvent: EventItem | null }>(
    "/api/status?fresh=0",
  );
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-ok">SQLite API</span>}>Indexer status</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Events" value={isLoading ? undefined : String(data?.counts.events ?? 0)} />
        <Stat label="Transfers" value={isLoading ? undefined : String(data?.counts.transfers ?? 0)} />
        <Stat label="Proposals" value={isLoading ? undefined : String(data?.counts.proposals ?? 0)} />
        <Stat label="Votes" value={isLoading ? undefined : String(data?.counts.votes ?? 0)} />
      </div>
      <div className="mt-4 text-xs text-ink-500">Cursor block: {data?.cursor ?? "—"} · API refreshes in the background.</div>
    </Card>
  );
}

export default function ActivityPage() {
  const [tab, setTab] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const queryClient = useQueryClient();

  const contractFilter =
    tab === "all" ? undefined :
      tab === "obs" ? "obs" :
        tab === "daos" ? DAO_KEYS.join(",") : undefined;

  const syncNow = async () => {
    setSyncing(true);
    setSyncMsg("");
    try {
      const r = await fetch(apiUrl("/api/sync"), { method: "POST" });
      const j = (await r.json()) as { ok: boolean; error?: string; scanned?: number; logs?: number };
      setSyncMsg(j.ok ? `Synced ${j.scanned ?? 0} blocks · ${j.logs ?? 0} new events` : (j.error ?? "Sync failed"));
      await queryClient.invalidateQueries({ queryKey: ["api"] });
    } catch (e) {
      setSyncMsg((e as Error).message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div>
      <PageHeader title={<span className="flex flex-wrap items-center gap-3"><TokenPair size={38} linked />Protocol activity</span>} subtitle="Indexed events, transfers, proposals and votes from every live deployment. The API also supports filters for your own analytics stack." right={<a className="btn btn-ghost btn-sm" href={apiUrl("/api/status")} target="_blank" rel="noreferrer">Open API ↗</a>} />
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
          <button className="btn btn-ghost btn-sm" disabled={syncing} onClick={() => void syncNow()}>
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
