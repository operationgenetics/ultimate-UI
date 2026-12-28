"use client";

import Link from "next/link";
import { DAOS } from "@/lib/contracts";
import { PageHeader, Card, LinkPill } from "@/components/ui";
import { TokenPair } from "@/components/token-images";
import { useRead } from "@/lib/hooks";
import { fmt } from "@/lib/format";

function VaultBalance({ address }: { address: `0x${string}` }) {
  const { data, isLoading } = useRead<bigint>("obs", "balanceOf", [address], { refetchInterval: 15_000 });
  return (
    <div className="mt-3 rounded-lg border border-ink-800 bg-ink-950/40 px-3 py-2">
      <div className="text-[11px] uppercase tracking-wide text-ink-500">Live vault balance (OBS)</div>
      <div className="mono mt-1 text-sm text-emerald-300">{isLoading ? "…" : data !== undefined ? fmt(data, 18, 4) : "unavailable"}</div>
    </div>
  );
}

const THEMES: Record<string, string> = {
  bee: "from-yellow-400/20 to-amber-500/5",
  corral: "from-lime-400/20 to-green-500/5",
  grow: "from-emerald-400/20 to-green-500/5",
  iskon: "from-teal-400/20 to-cyan-500/5",
  dac: "from-fuchsia-400/20 to-violet-500/5",
  forest: "from-green-400/20 to-emerald-500/5",
  ant: "from-cyan-400/20 to-sky-500/5",
  art: "from-rose-400/20 to-orange-500/5",
  water: "from-sky-400/20 to-blue-500/5",
  ecobrick: "from-amber-400/20 to-orange-500/5",
  hemp: "from-lime-400/20 to-emerald-500/5",
  leyline: "from-violet-400/20 to-indigo-500/5",
  mexico: "from-lime-400/25 via-emerald-500/10 to-green-600/5",
  vault: "from-slate-300/20 to-emerald-500/5",
};

export default function DaosPage() {
  return (
    <div>
      <PageHeader
        title="DAO operating room"
        subtitle={`${DAOS.length} live treasuries, each with its own membership, vault, proposal lifecycle and voting rules. Read state without a wallet; sign writes from the DAO console.`}
        right={<span className="chip chip-violet">{DAOS.length} DAOs · LP rail</span>}
      />

      <div className="mb-5 grid gap-4 overflow-hidden rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-500/10 via-ink-900/80 to-violet-500/10 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
        <div className="flex items-center gap-4">
          <TokenPair size={56} linked className="hidden sm:inline-flex" />
          <div>
          <div className="label text-fuchsia-300">Monthly voting layer</div>
          <h2 className="mt-2 text-xl font-bold text-ink-50">Monthly LP is the governance passport.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-300">
            Every DAO runs the same unified spec: join with <span className="mono text-fuchsia-200">joinDAO()</span>,
            claim <span className="mono text-fuchsia-200">100 LP</span> per 30-day epoch, propose with 50 LP, and vote
            1 LP = 1 vote. The LP dashboard surfaces DAC&apos;s membership, epoch claim and voting weight live on-chain.
          </p>
          </div>
        </div>
        <Link href="/lp" className="btn btn-violet">Open LP dashboard →</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DAOS.map((dao) => (
          <Link key={dao.key} href={`/daos/${dao.key}`} className="group">
            <Card className={`h-full overflow-hidden bg-gradient-to-br ${THEMES[dao.key] ?? ""}`} hover>
              <div className="flex items-start justify-between gap-3">
                <TokenPair size={44} />
                <span className="chip">{dao.short}</span>
              </div>
              <h2 className="mt-5 text-lg font-bold text-ink-50 group-hover:text-emerald-300">{dao.name}</h2>
              <div className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-ink-400">{dao.role}</div>
              <p className="mt-4 min-h-20 text-sm leading-6 text-ink-300">{dao.blurb}</p>
              <VaultBalance address={dao.address} />
              <div className="mt-5 flex items-center justify-between border-t border-ink-700/70 pt-4">
                <span className="mono text-xs text-ink-500">{dao.address.slice(0, 10)}…{dao.address.slice(-6)}</span>
                <span className="text-sm font-semibold text-emerald-300 transition group-hover:translate-x-1">Open →</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="label">Developer mode</div>
            <h2 className="mt-1 text-lg font-semibold">Every spec function is callable.</h2>
            <p className="mt-1 text-sm text-ink-400">Use the raw contract console for every function, event and live gas simulation on the new spec ABIs.</p>
          </div>
          <LinkPill href="/console">Open contract console</LinkPill>
        </div>
      </Card>
    </div>
  );
}
