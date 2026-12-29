"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { useQuery } from "@tanstack/react-query";
import { createPublicClient, parseAbiItem, type Address, type Log } from "viem";
import { arbitrum } from "viem/chains";
import { Card, Empty, PageHeader, SectionTitle, Stat, Tabs } from "@/components/ui";
import { TokenPair } from "@/components/token-images";
import { CONTRACTS, DAO_KEYS, DAOS, RPC_URL } from "@/lib/contracts";
import { fmt, shortAddr } from "@/lib/format";
import { cspResilientRpcTransport } from "@/lib/rpc-transport";

const client = createPublicClient({
  chain: arbitrum,
  transport: cspResilientRpcTransport(RPC_URL),
});

type EventItem = {
  contract: string;
  name: string;
  txHash: string;
  blockNumber: number;
  logIndex: number;
  address: string;
  args: Record<string, unknown>;
};

type TransferItem = { from: string; to: string; value: bigint; txHash: string; blockNumber: number; logIndex: number };

const TRANSFER = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");
const PROPOSAL_CREATED = parseAbiItem("event ProposalCreated(uint256 indexed proposalId, address indexed proposer, uint256 indexed projectId, uint256 obsAmount, address recipient, string description, uint256 deadline, uint256 costPaid)");
const MEMBER_JOINED = parseAbiItem("event MemberJoined(address indexed member, uint256 timestamp)");
const LP_CLAIMED = parseAbiItem("event MonthlyLPIssued(address indexed member, uint256 indexed epoch, uint256 amount)");

const DAO_ADDRS = DAOS.map((d) => ({ key: d.key, addr: d.address as Address, short: d.short }));

type DaoLog = Log & { __dao: string; args: Record<string, unknown> };

// Scan recent blocks in moderate chunks for public RPCs.
const SCAN_BLOCKS_DEFAULT = 20_000n;
const SCAN_STEP = 2_000n;
const OBS_CREATION_BLOCK = 537_341_451n; // OBS deploy/mint block

async function getLogsChunked<T>(latest: bigint, start: bigint, fn: (from: bigint, to: bigint) => Promise<T[]>): Promise<T[]> {
  const out: T[] = [];
  let ok = 0;
  let failed = 0;
  for (let from = start; from <= latest; from += SCAN_STEP) {
    const to = from + SCAN_STEP - 1n > latest ? latest : from + SCAN_STEP - 1n;
    try {
      out.push(...(await fn(from, to)));
      ok++;
    } catch {
      failed++; // skip chunk (RPC range/rate limit) and continue
    }
  }
  if (ok === 0 && failed > 0) {
    throw new Error("RPC log scan failed (rate-limited or block-range limited). Try Refresh.");
  }
  return out;
}

async function fetchRecent(mode: "recent" | "full") {
  const latest = await client.getBlockNumber();
  const fromBlock = mode === "full" ? OBS_CREATION_BLOCK : (latest > SCAN_BLOCKS_DEFAULT ? latest - SCAN_BLOCKS_DEFAULT : 0n);
  const obs = CONTRACTS.obs.address as Address;
  const daoAddrs = DAO_ADDRS.map((d) => d.addr);
  const daoByAddr = new Map(DAO_ADDRS.map((d) => [d.addr.toLowerCase(), d.key]));

  const [transfers, proposalLogs, joinLogs, claimLogs] = await Promise.all([
    getLogsChunked(latest, fromBlock, (from, to) => client.getLogs({ address: obs, event: TRANSFER, fromBlock: from, toBlock: to })),
    getLogsChunked(latest, fromBlock, (from, to) => client.getLogs({ address: daoAddrs, event: PROPOSAL_CREATED, fromBlock: from, toBlock: to }).then(logs => logs.map(l => ({...l, __dao: daoByAddr.get(l.address.toLowerCase()) ?? l.address})))),
    getLogsChunked(latest, fromBlock, (from, to) => client.getLogs({ address: daoAddrs, event: MEMBER_JOINED, fromBlock: from, toBlock: to }).then(logs => logs.map(l => ({...l, __dao: daoByAddr.get(l.address.toLowerCase()) ?? l.address})))),
    getLogsChunked(latest, fromBlock, (from, to) => client.getLogs({ address: daoAddrs, event: LP_CLAIMED, fromBlock: from, toBlock: to }).then(logs => logs.map(l => ({...l, __dao: daoByAddr.get(l.address.toLowerCase()) ?? l.address})))),
  ]);

  const tItems: TransferItem[] = transfers.slice(-80).reverse().map((l) => ({
    from: l.args.from as string, to: l.args.to as string, value: (l.args.value ?? 0n) as bigint,
    txHash: l.transactionHash, blockNumber: Number(l.blockNumber), logIndex: Number(l.logIndex),
  }));

  const ev: EventItem[] = [];
  for (const l of proposalLogs as DaoLog[]) ev.push({ contract: l.__dao, name: "ProposalCreated", txHash: l.transactionHash!, blockNumber: Number(l.blockNumber), logIndex: Number(l.logIndex), address: l.address, args: { proposalId: String(l.args.proposalId ?? ""), proposer: l.args.proposer, projectId: String(l.args.projectId ?? "") } });
  for (const l of joinLogs as DaoLog[]) ev.push({ contract: l.__dao, name: "MemberJoined", txHash: l.transactionHash!, blockNumber: Number(l.blockNumber), logIndex: Number(l.logIndex), address: l.address, args: { member: l.args.member, timestamp: String(l.args.timestamp ?? "") } });
  for (const l of claimLogs as DaoLog[]) ev.push({ contract: l.__dao, name: "MonthlyLPIssued", txHash: l.transactionHash!, blockNumber: Number(l.blockNumber), logIndex: Number(l.logIndex), address: l.address, args: { member: l.args.member, epoch: String(l.args.epoch ?? ""), amount: String(l.args.amount ?? "") } });
  ev.sort((a,b) => b.blockNumber - a.blockNumber || b.logIndex - a.logIndex);

  // leaderboard
  const board = new Map<string, { inflow: bigint; outflow: bigint }>();
  for (const t of tItems) {
    const o = board.get(t.from.toLowerCase()) ?? { inflow: 0n, outflow: 0n };
    o.outflow += t.value; board.set(t.from.toLowerCase(), o);
    const i = board.get(t.to.toLowerCase()) ?? { inflow: 0n, outflow: 0n };
    i.inflow += t.value; board.set(t.to.toLowerCase(), i);
  }
  const leaders = [...board.entries()].map(([addr,v]) => ({ addr, ...v, net: v.inflow - v.outflow })).sort((a,b)=> (b.net>a.net?1:-1)).slice(0,10);

  return { latest: Number(latest), fromBlock: Number(fromBlock), transfers: tItems, events: ev.slice(0,120), leaders, transferCount: transfers.length, eventCount: ev.length };
}

function EventTable({ events, loading, error }: { events: EventItem[]; loading: boolean; error: Error | null }) {
  if (loading) return <div className="space-y-2"><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /></div>;
  if (error) return <Empty text={`Could not load on-chain activity: ${error.message}`} />;
  if (!events.length) return <Empty text="No recent events found in the scanned block range." />;
  return (
    <div className="overflow-x-auto">
      <table className="table min-w-[760px]">
        <thead><tr><th>Contract</th><th>Event</th><th>Args</th><th>Block</th><th>Tx</th></tr></thead>
        <tbody>
          {events.map((item) => (
            <tr key={`${item.txHash}-${item.logIndex}-${item.name}`}>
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

export default function ActivityPage() {
  const { address } = useAccount();
  const [tab, setTab] = useState<string>("all");
  const [walletFilter, setWalletFilter] = useState("");
  const [mode, setMode] = useState<"recent" | "full">("recent");
  const q = useQuery({ queryKey: ["activity-rpc", mode], queryFn: () => fetchRecent(mode), staleTime: 0, refetchInterval: mode === "recent" ? 30_000 : false, refetchOnWindowFocus: false });

  const data = q.data;
  const filterAddr = (walletFilter || address || "").toLowerCase().trim();
  const matchAddr = (a?: unknown) => !filterAddr || String(a ?? "").toLowerCase() === filterAddr;
  const events = (data?.events ?? []).filter((e) => {
    if (!filterAddr) return true;
    const args = e.args as any;
    return matchAddr(args?.member) || matchAddr(args?.proposer) || matchAddr(args?.recipient) || matchAddr(e.address);
  });
  const transfers = (data?.transfers ?? []).filter((t) => !filterAddr || t.from.toLowerCase() === filterAddr || t.to.toLowerCase() === filterAddr);
  const leaders = data?.leaders ?? [];

  const filtered = tab === "all" ? events
    : tab === "obs" ? events.filter(e => e.contract === "obs")
    : tab === "transfers" ? []
    : events.filter(e => (DAO_KEYS as readonly string[]).includes(e.contract));

  return (
    <div>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-3"><TokenPair size={38} linked />Protocol activity</span>}
        subtitle="Live on-chain activity scanned directly from Arbitrum One RPC (recent blocks). No indexer server required."
        right={<a className="btn btn-ghost btn-sm" href={`https://arbiscan.io/address/${CONTRACTS.obs.address}`} target="_blank" rel="noreferrer">OBS on Arbiscan ↗</a>}
      />
      <div className="mb-5 rounded-xl border border-ink-800 bg-ink-900/40 px-4 py-3 text-xs leading-5 text-ink-400">
        Live on-chain reads active. {mode === "full" ? `Scanning full history from OBS creation block (${OBS_CREATION_BLOCK.toString()}) to latest.` : "Showing recent OBS transfers and DAO events from the last ~20,000 blocks (RPC scan). Auto-refreshes every 30s."}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input className="input max-w-[420px]" value={walletFilter} onChange={(e)=>setWalletFilter(e.target.value.trim())} placeholder={address ?? "Filter by wallet (0x...)"} spellCheck={false} autoCapitalize="none" autoCorrect="off" />
          {address && <button className="btn btn-ghost btn-sm" onClick={()=>setWalletFilter(address)}>{walletFilter.toLowerCase()===address.toLowerCase() ? "Showing my wallet" : "My wallet"}</button>}
          {walletFilter && <button className="btn btn-ghost btn-sm" onClick={()=>setWalletFilter("")}>Clear filter</button>}
          <button className={`btn btn-sm ${mode === "full" ? "btn-primary" : "btn-ghost"}`} onClick={()=>setMode(mode === "full" ? "recent" : "full")} disabled={q.isFetching}>
            {mode === "full" ? "Showing full history" : "Scan from OBS creation"}
          </button>
        </div>
        {filterAddr && <div className="mt-2 text-ink-500">Filtering for <span className="mono text-ink-300">{filterAddr}</span></div>}
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Latest block" value={data ? String(data.latest) : "—"} sub="Arbitrum One" />
        <Stat label="Scanned from" value={data ? String(data.fromBlock) : "—"} sub={mode === "full" ? "from OBS creation" : "last ~20k blocks"} />
        <Stat label="OBS transfers found" value={data ? String(data.transferCount) : "—"} sub="in scan range" />
        <Stat label="DAO events found" value={data ? String(data.eventCount) : "—"} sub="in scan range" />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          tabs={[
            { id: "all", label: "All events" },
            { id: "obs", label: "OBS" },
            { id: "daos", label: "DAO events" },
            { id: "transfers", label: "Transfers" },
          ]}
          active={tab}
          onChange={setTab}
        />
        <div className="flex items-center gap-2">
          <span className="text-xs text-ink-500">{q.isFetching ? "Scanning live RPC…" : q.dataUpdatedAt ? `Updated ${new Date(q.dataUpdatedAt).toLocaleTimeString()}` : "Not loaded yet"}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => q.refetch()} disabled={q.isFetching}>{q.isFetching ? "Refreshing…" : "Refresh"}</button>
        </div>
      </div>
      {q.error && <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">Live RPC scan failed: {(q.error as Error).message} <button className="ml-2 underline" onClick={() => q.refetch()}>Try again</button></div>}

      {tab === "transfers" ? (
        <Card className="mt-4">
          <SectionTitle right={<span className="chip chip-emerald">OBS</span>}>Recent OBS transfers</SectionTitle>
          {(q.isLoading || (q.isFetching && !q.data)) ? <div className="space-y-2"><div className="text-xs text-ink-400 mb-2">Scanning Arbitrum One logs ({mode === "full" ? "from OBS creation — may take a bit" : "last ~20k blocks"})…</div><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /></div> :
           q.error ? <Empty text={`Could not load transfers: ${(q.error as Error).message}`} /> :
           !transfers.length ? <Empty text="No OBS transfers found in the scanned block range." /> : (
            <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
              <div className="overflow-x-auto">
                <table className="table min-w-[640px]">
                  <thead><tr><th>From</th><th>To</th><th>Value (OBS)</th><th>Block</th><th>Tx</th></tr></thead>
                  <tbody>
                    {transfers.map((t) => (
                      <tr key={`${t.txHash}-${t.logIndex}`}>
                        <td className="mono text-xs text-ink-300">{shortAddr(t.from, 5)}</td>
                        <td className="mono text-xs text-ink-300">{shortAddr(t.to, 5)}</td>
                        <td className="mono text-xs text-emerald-300">{fmt(t.value, 18, 4)}</td>
                        <td className="mono text-xs text-ink-400">{t.blockNumber}</td>
                        <td><a href={`https://arbiscan.io/tx/${t.txHash}`} target="_blank" rel="noreferrer" className="mono text-xs text-emerald-300 hover:underline">{shortAddr(t.txHash, 5)}</a></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <div className="label mb-2">Net flow leaders (scanned)</div>
                {leaders.length ? (
                  <div className="space-y-2">
                    {leaders.map((l) => (
                      <div key={l.addr} className="rounded-lg border border-ink-800 bg-ink-900/60 p-2.5">
                        <div className="mono text-[11px] text-ink-200">{shortAddr(l.addr, 6)}</div>
                        <div className="mt-1 text-xs text-ink-400">net <span className={l.net >= 0n ? "text-emerald-300" : "text-red-300"}>{fmt(l.net, 18, 2)}</span></div>
                      </div>
                    ))}
                  </div>
                ) : <Empty text="No leaders yet." />}
              </div>
            </div>
          )}
        </Card>
      ) : (
        <Card className="mt-4">
          <SectionTitle right={<span className="chip">live RPC</span>}>Recent events</SectionTitle>
          {(q.isLoading || (q.isFetching && !q.data)) ? <div className="space-y-2"><div className="text-xs text-ink-400 mb-2">Scanning Arbitrum One logs ({mode === "full" ? "from OBS creation — may take a bit" : "last ~20k blocks"})…</div><div className="skeleton h-12 w-full" /><div className="skeleton h-12 w-full" /></div> : <EventTable events={filtered} loading={false} error={q.error as Error | null} />}
        </Card>
      )}

      <p className="mt-5 text-xs leading-5 text-ink-500">
        This view scans recent Arbitrum One logs directly via RPC (static-host friendly). For deep historical indexing, run the project indexer API and set <span className="mono">NEXT_PUBLIC_API_BASE_URL</span>.
      </p>
    </div>
  );
}
