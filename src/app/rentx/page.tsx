"use client";

import { useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { parseUnits, type Address } from "viem";
import { ActionBanner, Card, Field, SectionTitle } from "@/components/ui";
import { PqcConsent } from "@/components/pqc-consent";
import { PqcToggle } from "@/components/pqc-toggle";
import { usePqcMode } from "@/lib/use-pqc-mode";
import { useAction, useRead, useReadMany } from "@/lib/hooks";
import { CONTRACTS, EXPLORER, IPFS_GATEWAY } from "@/lib/contracts";
import { fmt, shortAddr } from "@/lib/format";

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];
const STATUS = ["None","Listed","Active","Completed","Disputed","Resolved","Cancelled"];
function n(v: unknown) { return typeof v === "bigint" ? v : undefined; }
function parseObs(v: string) { try { if (!v.trim()) return 0n; return parseUnits(v.trim(), 18); } catch { return 0n; } }
function ipfsToHttp(v: string) { if (!v) return ""; if (v.startsWith("ipfs://")) return `${IPFS_GATEWAY}${v.slice(7)}`; if (v.startsWith("bafy") || v.startsWith("Qm")) return `${IPFS_GATEWAY}${v}`; if (v.startsWith("http")) return v; return ""; }
function Pill({ children, tone="slate" }: { children: React.ReactNode; tone?: "slate"|"green"|"amber"|"red"|"blue" }) { const tones: any = { slate:"bg-ink-800 text-ink-200 border-ink-700", green:"bg-emerald-500/15 text-emerald-300 border-emerald-500/30", amber:"bg-amber-500/15 text-amber-200 border-amber-500/30", red:"bg-red-500/15 text-red-200 border-red-500/30", blue:"bg-sky-500/15 text-sky-200 border-sky-500/30" }; return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tones[tone]}`}>{children}</span>; }

export default function RentXPage() {
  const { address } = useAccount();
  const [selected, setSelected] = useState<bigint>(1n);
  const [q, setQ] = useState(""); const [stateFilter, setStateFilter] = useState("");
  const stats = useReadMany("rentx", [{ fn: "listingCount" }, { fn: "rentalCount" }, { fn: "totalStaked" }, { fn: "jurorRewardPool" }, { fn: "totalFeesCollected" }, { fn: "MIN_JUROR_STAKE" }, { fn: "FEE_BPS" }], { refetchInterval: 15000 });
  const myScore = useRead<bigint>("loan", "creditScore", [address ?? "0x0000000000000000000000000000000000000000"], { enabled: !!address });
  const myStake = useRead<bigint>("rentx", "stakedBalance", [address ?? "0x0000000000000000000000000000000000000000"], { enabled: !!address });
  const myJuror = useRead<boolean>("rentx", "jurorActive", [address ?? "0x0000000000000000000000000000000000000000"], { enabled: !!address });
  const listingCount = Number(stats.data?.listingCount ?? 0n);
  const ids = useMemo(() => { const max = Math.min(listingCount, 24); return Array.from({ length: max }, (_, i) => BigInt(listingCount - i)); }, [listingCount]);

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-[28px] border border-ink-800 bg-[radial-gradient(900px_400px_at_10%_-10%,rgba(79,124,255,.22),transparent),radial-gradient(700px_300px_at_90%_0%,rgba(45,212,163,.16),transparent),linear-gradient(180deg,#121a2f,#0c1324)] p-6 md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 flex flex-wrap gap-2"><Pill tone="blue">Arbitrum One</Pill><Pill tone="green">OBS-powered</Pill><Pill tone="amber">USA listings on-chain</Pill></div>
            <h1 className="text-3xl font-bold tracking-tight text-ink-50 md:text-5xl">Find your next stay. <span className="text-ink-400">Rent it on-chain.</span></h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-300 md:text-base">RentX is a decentralized month-to-month rental escrow on Obscura. Landlords list USA properties, tenants are screened by live AI credit score, deposits are escrowed in OBS, and disputes are resolved by 100 OBS staker-jurors.</p>
            <div className="mt-5 flex flex-wrap gap-3 items-center"><a className="btn btn-primary" href="#browse">Browse stays</a><a className="btn btn-secondary" href="#list-property">List your property</a><a className="btn btn-ghost" href={`${EXPLORER}/address/${CONTRACTS.rentx.address}`} target="_blank" rel="noreferrer">Contract ↗</a><div className="ml-2"><PqcToggle /></div></div>
          </div>
          <div className="grid grid-cols-2 gap-3 min-w-[280px]">
            <div className="rounded-2xl border border-ink-700/70 bg-ink-950/40 p-4"><div className="text-xs text-ink-400">Listings</div><div className="mt-1 text-2xl font-bold text-ink-50">{String(stats.data?.listingCount ?? "—")}</div></div>
            <div className="rounded-2xl border border-ink-700/70 bg-ink-950/40 p-4"><div className="text-xs text-ink-400">Juror pot</div><div className="mt-1 text-2xl font-bold text-emerald-glow">{n(stats.data?.jurorRewardPool)!==undefined ? fmt(n(stats.data?.jurorRewardPool)!,18,2) : "—"}</div><div className="text-[11px] text-ink-500">OBS</div></div>
            <div className="rounded-2xl border border-ink-700/70 bg-ink-950/40 p-4"><div className="text-xs text-ink-400">Total staked</div><div className="mt-1 text-lg font-bold text-ink-50">{n(stats.data?.totalStaked)!==undefined ? fmt(n(stats.data?.totalStaked)!,18,2) : "—"} OBS</div></div>
            <div className="rounded-2xl border border-ink-700/70 bg-ink-950/40 p-4"><div className="text-xs text-ink-400">Platform fee</div><div className="mt-1 text-lg font-bold text-ink-50">2%</div><div className="text-[11px] text-ink-500">to juror pot</div></div>
          </div>
        </div>
        <div className="mt-6 grid gap-3 rounded-2xl border border-ink-700/70 bg-ink-950/50 p-3 md:grid-cols-4">
          <div className="md:col-span-2"><label className="mb-1 block text-[11px] uppercase tracking-wide text-ink-500">Search city / metadata</label><input className="input" placeholder="Try Austin, Miami, Los Angeles..." value={q} onChange={e=>setQ(e.target.value)} /></div>
          <div><label className="mb-1 block text-[11px] uppercase tracking-wide text-ink-500">State</label><select className="input" value={stateFilter} onChange={e=>setStateFilter(e.target.value)}><option value="">All states</option>{US_STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
          <div><label className="mb-1 block text-[11px] uppercase tracking-wide text-ink-500">My AI credit score</label><div className="input flex items-center justify-between"><span className="text-ink-400">OBS Loan</span><span className="font-semibold text-emerald-glow">{myScore.data !== undefined ? String(myScore.data) : "Connect wallet"}</span></div></div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_.9fr]" id="browse">
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-4"><div><h2 className="text-xl font-semibold text-ink-50">Live listings</h2><p className="text-sm text-ink-400">USA month-to-month rentals, stored on-chain. Click a listing to manage it.</p></div><Pill tone="green">{listingCount} on-chain</Pill></div>
          {ids.length === 0 ? (<Card><div className="py-12 text-center"><div className="text-lg font-semibold text-ink-100">No listings yet</div><p className="mt-2 text-sm text-ink-400">Be the first landlord to list a property on RentX.</p></div></Card>) : (<div className="grid gap-4 md:grid-cols-2">{ids.map(id => <ListingCard key={String(id)} id={id} selected={selected} onSelect={setSelected} q={q} stateFilter={stateFilter} />)}</div>)}
        </div>
        <div className="space-y-4">
          <Card>
            <SectionTitle>My renter / juror profile</SectionTitle>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-ink-400">Wallet</span><span className="font-mono text-ink-200">{address ? shortAddr(address) : "Not connected"}</span></div>
              <div className="flex justify-between"><span className="text-ink-400">AI credit score</span><span className="font-semibold text-emerald-glow">{myScore.data !== undefined ? String(myScore.data) : "—"}</span></div>
              <div className="flex justify-between"><span className="text-ink-400">Staked OBS</span><span>{n(myStake.data)!==undefined ? `${fmt(n(myStake.data)!,18,4)} OBS` : "—"}</span></div>
              <div className="flex justify-between"><span className="text-ink-400">Juror status</span>{myJuror.data ? <Pill tone="green">Active juror</Pill> : <Pill>Not active</Pill>}</div>
            </div>
            <p className="mt-4 text-xs leading-5 text-ink-500">Landlords can screen by on-chain credit score. Stake 100+ OBS to join juror pool and earn from dispute fees.</p>
          </Card>
          <LookupCard selected={selected} setSelected={setSelected} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2"><StakeCard /><RentActionsCard listingId={selected} /></div>
      <div className="grid gap-6 lg:grid-cols-2" id="list-property"><CreateListingCard onCreated={(id)=>setSelected(id)} /><LandlordActionsCard listingId={selected} /></div>
      <div className="grid gap-6 lg:grid-cols-2"><DepositActionsCard rentalId={selected} /><DisputeActionsCard rentalId={selected} setRentalId={setSelected} /></div>
      <LiveDisputes onSelect={setSelected} />
    </div>
  );
}

function ListingCard({ id, selected, onSelect, q, stateFilter }: { id: bigint; selected: bigint; onSelect: (v: bigint)=>void; q: string; stateFilter: string }) {
  const listing = useRead<any>("rentx", "listings", [id]);
  const photos = useRead<any>("rentx", "getListingPhoto", [id, 0n]);
  const L = listing.data as any;
  if (!L) return <div className="h-72 animate-pulse rounded-3xl border border-ink-800 bg-ink-900/40" />;
  const landlord = L[0] as Address;
  if (landlord === "0x0000000000000000000000000000000000000000") return null;
  const obj = { landlord, rentPerPeriod: L[1] as bigint, deposit: L[2] as bigint, minCreditScore: L[4] as bigint, active: Boolean(L[5]), metadataURI: String(L[6] ?? ""), country: String(L[7] ?? ""), stateCode: String(L[8] ?? ""), city: String(L[9] ?? "") };
  const hay = `${obj.city} ${obj.stateCode} ${obj.metadataURI}`.toLowerCase();
  if (q && !hay.includes(q.toLowerCase())) return null;
  if (stateFilter && obj.stateCode !== stateFilter) return null;
  const photo = ipfsToHttp(String((photos.data as any) ?? ""));
  const active = selected === id;
  return (
    <button onClick={()=>onSelect(id)} className={`group overflow-hidden rounded-3xl border text-left transition ${active ? "border-emerald-500/50 shadow-[0_0_0_1px_rgba(45,212,163,.3)]" : "border-ink-800 hover:border-ink-600"} bg-ink-900/50`}>
      <div className="relative h-44 bg-[linear-gradient(135deg,#223055,#121a2f)]">
        {photo ? <img src={photo} alt="Listing" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center"><div className="text-center"><div className="text-3xl">🏡</div><div className="mt-2 text-xs text-ink-400">IPFS photo on-chain</div></div></div>}
        <div className="absolute left-3 top-3 flex gap-2"><Pill tone={obj.active ? "green" : "slate"}>{obj.active ? "Active" : "Inactive"}</Pill><Pill tone="blue">USA</Pill></div>
        <div className="absolute bottom-3 right-3 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">#{String(id)}</div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div><div className="font-semibold text-ink-50">{obj.city || "US City"}, {obj.stateCode || "US"}</div><div className="mt-1 text-xs text-ink-400">Month-to-month · Min score {String(obj.minCreditScore)}</div></div>
          <div className="text-right"><div className="font-semibold text-emerald-glow">{fmt(obj.rentPerPeriod,18,2)} OBS</div><div className="text-[11px] text-ink-500">/ month</div></div>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-ink-400"><span>Deposit {fmt(obj.deposit,18,2)} OBS</span><span className="font-mono">{shortAddr(obj.landlord)}</span></div>
      </div>
    </button>
  );
}

function LookupCard({ selected, setSelected }: { selected: bigint; setSelected: (v: bigint)=>void }) {
  const listing = useRead<any>("rentx", "listings", [selected]);
  const rental = useRead<any>("rentx", "rentals", [selected]);
  const L = listing.data as any; const R = rental.data as any;
  const listingObj = L ? { landlord: L[0] as Address, rentPerPeriod: L[1] as bigint, deposit: L[2] as bigint, minCreditScore: L[4] as bigint, active: Boolean(L[5]), metadataURI: String(L[6] ?? ""), country: String(L[7] ?? ""), stateCode: String(L[8] ?? ""), city: String(L[9] ?? "") } : null;
  const rentalObj = R ? { landlord: R[1] as Address, tenant: R[2] as Address, rentPerPeriod: R[3] as bigint, deposit: R[4] as bigint, periodsPaid: R[7] as bigint, status: Number(R[8]), disputeOpened: Boolean(R[11]) } : null;
  return (
    <Card>
      <SectionTitle>Selected listing / rental</SectionTitle>
      <div className="flex gap-2 mb-4"><input className="input" value={String(selected)} onChange={e=>{ try{ setSelected(BigInt(e.target.value||"0")); } catch{} }} /></div>
      {listingObj && listingObj.landlord !== "0x0000000000000000000000000000000000000000" ? (
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between"><div className="font-semibold text-ink-100">Listing #{String(selected)}</div><Pill tone={listingObj.active?"green":"slate"}>{listingObj.active?"Active":"Inactive"}</Pill></div>
          <div className="rounded-xl bg-ink-950/40 p-3 space-y-2 border border-ink-800">
            <div className="flex justify-between"><span className="text-ink-400">Location</span><span>{listingObj.city}, {listingObj.stateCode}, {listingObj.country}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Monthly rent</span><span className="text-emerald-glow font-semibold">{fmt(listingObj.rentPerPeriod,18,4)} OBS</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Deposit</span><span>{fmt(listingObj.deposit,18,4)} OBS</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Min credit score</span><span>{String(listingObj.minCreditScore)}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Landlord</span><span className="font-mono">{shortAddr(listingObj.landlord)}</span></div>
          </div>
        </div>
      ) : <p className="text-sm text-ink-500">No listing found for this ID.</p>}
      <div className="mt-4 border-t border-ink-800 pt-4">
        <div className="font-semibold text-ink-100 mb-2">Rental #{String(selected)}</div>
        {rentalObj && rentalObj.tenant !== "0x0000000000000000000000000000000000000000" ? (
          <div className="rounded-xl bg-ink-950/40 p-3 space-y-2 border border-ink-800 text-sm">
            <div className="flex justify-between"><span className="text-ink-400">Tenant</span><span className="font-mono">{shortAddr(rentalObj.tenant)}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Status</span><Pill tone={rentalObj.status===2?"green":rentalObj.status===4?"amber":rentalObj.status===5?"blue":"slate"}>{STATUS[rentalObj.status] ?? rentalObj.status}</Pill></div>
            <div className="flex justify-between"><span className="text-ink-400">Periods paid</span><span>{String(rentalObj.periodsPaid)}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Deposit</span><span>{fmt(rentalObj.deposit,18,4)} OBS</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Dispute</span><span>{rentalObj.disputeOpened ? "Open" : "None"}</span></div>
          </div>
        ) : <p className="text-sm text-ink-500">No rental found for this ID.</p>}
      </div>
    </Card>
  );
}

function StakeCard() {
  const a = useAction(); const approve = useAction(); const [amt, setAmt] = useState("100");
  return (<Card><SectionTitle>Stake OBS (become a juror)</SectionTitle><p className="text-xs text-ink-500 mb-3">Stake 100+ OBS to join the juror pool. The 2% rent fee goes to the juror pot for staker-jurors.</p><Field label="Amount (OBS)"><input className="input" value={amt} onChange={e=>setAmt(e.target.value)} /></Field><div className="mt-4 flex flex-wrap gap-2"><button className="btn btn-secondary" disabled={approve.isPending} onClick={()=>approve.write({ contract:"obs", fn:"approve", args:[CONTRACTS.rentx.address, parseObs(amt)] })}>{approve.isPending?"Approving...":"Approve OBS"}</button><button className="btn btn-primary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"stakeOBS", args:[parseObs(amt)] })}>{a.isPending?"Staking...":"Stake OBS"}</button><button className="btn btn-ghost" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"unstakeOBS", args:[parseObs(amt)] })}>Unstake</button></div><ActionBanner {...approve} onReset={approve.reset} successText="OBS approved for RentX" /><ActionBanner {...a} onReset={a.reset} successText="Stake action complete" /></Card>);
}

function RentActionsCard({ listingId }: { listingId: bigint }) {
  const a = useAction(); const approve = useAction(); const pqcMode = usePqcMode(); const [pqcSigned, setPqcSigned] = useState(false);
  const listing = useRead<any>("rentx", "listings", [listingId]);
  const L = listing.data as any; const rent = (L?.[1] as bigint) ?? 0n; const dep = (L?.[2] as bigint) ?? 0n;
  const [periods, setPeriods] = useState("1"); const p = BigInt((periods||"1").replace(/[^0-9]/g,"") || "1");
  const total = rent * p + dep + ((rent * p * 200n) / 10000n);
  const pqcBlocked = pqcMode && !pqcSigned;
  return (<Card><SectionTitle>Rent / Pay</SectionTitle><p className="text-xs text-ink-500 mb-3">Approve OBS first. Start rental pulls rent + deposit + 2% fee. Pay rent pulls rent + 2% fee.</p><Field label="Periods (months)"><input className="input" value={periods} onChange={e=>{setPeriods(e.target.value); setPqcSigned(false);}} /></Field><div className="mt-2 text-xs text-ink-400">Estimated start total: {fmt(total,18,4)} OBS</div><div className="mt-4 flex flex-wrap gap-2"><button className="btn btn-secondary" disabled={approve.isPending} onClick={()=>approve.write({ contract:"obs", fn:"approve", args:[CONTRACTS.rentx.address, total] })}>{approve.isPending?"Approving...":"Approve OBS"}</button><button className="btn btn-primary" disabled={a.isPending || pqcBlocked} onClick={()=>a.write({ contract:"rentx", fn:"startRental", args:[listingId, p, "0x"] })}>{a.isPending?"Starting...":"Start Rental"}</button><button className="btn btn-ghost" disabled={a.isPending || pqcBlocked} onClick={()=>a.write({ contract:"rentx", fn:"payRent", args:[listingId, p, "0x"] })}>Pay Rent</button></div><PqcConsent contract="rentx" action="startRental" arg1={listingId} arg2={p} label="Sign PQC consent" onSigned={(proof)=>setPqcSigned(!!proof)} />{pqcBlocked && <p className="mt-2 text-xs text-amber-300">PQC mode is ON — sign PQC consent before rental actions.</p>}<ActionBanner {...approve} onReset={approve.reset} successText="OBS approved" /><ActionBanner {...a} onReset={a.reset} successText="Rental action complete" /></Card>);
}

function CreateListingCard({ onCreated }: { onCreated: (id: bigint) => void }) {
  const a = useAction(); const [rent, setRent] = useState("100"); const [deposit, setDeposit] = useState("200"); const [minScore, setMinScore] = useState("0"); const [meta, setMeta] = useState(""); const [photos, setPhotos] = useState(""); const [stateCode, setStateCode] = useState("CA"); const [city, setCity] = useState(""); const [lockbox, setLockbox] = useState("");
  return (<Card><SectionTitle>List your property (USA)</SectionTitle><div className="grid gap-3 sm:grid-cols-2"><Field label="Monthly rent (OBS)"><input className="input" value={rent} onChange={e=>setRent(e.target.value)} /></Field><Field label="Deposit (OBS)"><input className="input" value={deposit} onChange={e=>setDeposit(e.target.value)} /></Field><Field label="Min AI credit score"><input className="input" value={minScore} onChange={e=>setMinScore(e.target.value)} /></Field><Field label="State"><select className="input" value={stateCode} onChange={e=>setStateCode(e.target.value)}>{US_STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></Field><Field label="City"><input className="input" value={city} onChange={e=>setCity(e.target.value)} placeholder="Austin" /></Field><Field label="Metadata URI (IPFS/https)"><input className="input" value={meta} onChange={e=>setMeta(e.target.value)} placeholder="ipfs://..." /></Field><Field label="Photo IPFS CIDs (comma separated)"><input className="input" value={photos} onChange={e=>setPhotos(e.target.value)} placeholder="bafy..., bafy..." /></Field><Field label="Lockbox code (optional, public on-chain)"><input className="input" value={lockbox} onChange={e=>setLockbox(e.target.value)} placeholder="1234" /></Field></div><div className="mt-4 flex gap-2"><button className="btn btn-primary" disabled={a.isPending} onClick={async ()=>{ const photoArr = photos.split(",").map(s=>s.trim()).filter(Boolean); await a.write({ contract:"rentx", fn:"createListing", args:[parseObs(rent), parseObs(deposit), BigInt(minScore||"0"), meta, photoArr, stateCode.toUpperCase(), city, !!lockbox.trim(), lockbox] }); }}>{a.isPending?"Creating...":"Create Listing"}</button></div><ActionBanner {...a} onReset={a.reset} successText="Listing created. Refresh/browse by ID." /></Card>);
}

function LandlordActionsCard({ listingId }: { listingId: bigint }) {
  const a = useAction(); const [rent, setRent] = useState(""); const [stateCode, setStateCode] = useState("CA"); const [city, setCity] = useState(""); const [photo, setPhoto] = useState(""); const [lockbox, setLockbox] = useState("");
  return (<Card><SectionTitle>Landlord actions</SectionTitle><div className="grid gap-3 sm:grid-cols-2"><Field label="Set monthly rent (OBS)"><input className="input" value={rent} onChange={e=>setRent(e.target.value)} /></Field><div className="flex items-end"><button className="btn btn-secondary w-full" disabled={a.isPending||!rent} onClick={()=>a.write({ contract:"rentx", fn:"setMonthlyRentOBS", args:[listingId, parseObs(rent)] })}>Set Rent</button></div><Field label="State"><select className="input" value={stateCode} onChange={e=>setStateCode(e.target.value)}>{US_STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></Field><Field label="City"><input className="input" value={city} onChange={e=>setCity(e.target.value)} /></Field></div><div className="mt-3 flex flex-wrap gap-2"><button className="btn btn-secondary" disabled={a.isPending||!city} onClick={()=>a.write({ contract:"rentx", fn:"setListingLocation", args:[listingId, stateCode, city] })}>Set Location</button></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><Field label="Add photo IPFS CID"><input className="input" value={photo} onChange={e=>setPhoto(e.target.value)} placeholder="bafy..." /></Field><div className="flex items-end"><button className="btn btn-secondary w-full" disabled={a.isPending||!photo} onClick={()=>a.write({ contract:"rentx", fn:"addListingPhoto", args:[listingId, photo] })}>Add Photo</button></div><Field label="Lockbox code (public)"><input className="input" value={lockbox} onChange={e=>setLockbox(e.target.value)} /></Field><div className="flex items-end"><button className="btn btn-secondary w-full" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"setLockboxCode", args:[listingId, !!lockbox.trim(), lockbox] })}>Set Lockbox</button></div></div><ActionBanner {...a} onReset={a.reset} successText="Landlord action complete" /></Card>);
}

function DepositActionsCard({ rentalId }: { rentalId: bigint }) {
  const a = useAction(); const pqcMode = usePqcMode(); const [pqcSigned, setPqcSigned] = useState(false); const pqcBlocked = pqcMode && !pqcSigned;
  return (<Card><SectionTitle>Deposit release (no dispute)</SectionTitle><p className="text-xs text-ink-500 mb-3">Both parties can approve release. Landlord can release directly. Tenant can claim after dispute window if no dispute opened.</p><div className="flex flex-wrap gap-2"><button className="btn btn-primary" disabled={a.isPending || pqcBlocked} onClick={()=>a.write({ contract:"rentx", fn:"approveDepositRelease", args:[rentalId, "0x"] })}>Approve Release</button><button className="btn btn-secondary" disabled={a.isPending || pqcBlocked} onClick={()=>a.write({ contract:"rentx", fn:"landlordReleaseDeposit", args:[rentalId, "0x"] })}>Landlord Release</button><button className="btn btn-ghost" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"claimDepositAfterTimeout", args:[rentalId] })}>Tenant Claim (after timeout)</button></div><PqcConsent contract="rentx" action="approveDepositRelease" arg1={rentalId} arg2={0n} label="Sign PQC consent" onSigned={(proof)=>setPqcSigned(!!proof)} />{pqcBlocked && <p className="mt-2 text-xs text-amber-300">PQC mode is ON — sign PQC consent before release actions.</p>}<ActionBanner {...a} onReset={a.reset} successText="Deposit action complete" /></Card>);
}

function DisputeActionsCard({ rentalId, setRentalId }: { rentalId: bigint; setRentalId: (v: bigint)=>void }) {
  const a = useAction(); const pqcMode = usePqcMode(); const [pqcSigned, setPqcSigned] = useState(false); const pqcBlocked = pqcMode && !pqcSigned; const [evidence, setEvidence] = useState("");
  return (<Card><SectionTitle>Disputes & jurors</SectionTitle><p className="text-xs text-ink-500 mb-3">Choose a rental/dispute ID, then join/vote/resolve. You can also vote directly from the Live Open Disputes panel above.</p><Field label="Rental / Dispute ID"><input className="input" value={String(rentalId)} onChange={e=>{ try{ setRentalId(BigInt(e.target.value||"0")); } catch{} }} /></Field><div className="flex flex-wrap gap-2 mb-4 mt-3"><button className="btn btn-secondary" disabled={a.isPending || pqcBlocked} onClick={()=>a.write({ contract:"rentx", fn:"openDispute", args:[rentalId, "0x"] })}>Open Dispute</button><button className="btn btn-secondary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"joinDisputeAsJuror", args:[rentalId] })}>Join as Juror</button><button className="btn btn-primary" disabled={a.isPending || pqcBlocked} onClick={()=>a.write({ contract:"rentx", fn:"voteOnDispute", args:[rentalId, true, "0x"] })}>Vote Tenant Wins</button><button className="btn btn-ghost" disabled={a.isPending || pqcBlocked} onClick={()=>a.write({ contract:"rentx", fn:"voteOnDispute", args:[rentalId, false, "0x"] })}>Vote Landlord Wins</button><button className="btn btn-secondary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"resolveDispute", args:[rentalId] })}>Resolve Dispute</button></div><PqcConsent contract="rentx" action="voteOnDispute" arg1={rentalId} arg2={0n} label="Sign PQC consent" onSigned={(proof)=>setPqcSigned(!!proof)} />{pqcBlocked && <p className="mt-2 text-xs text-amber-300">PQC mode is ON — sign PQC consent before dispute/vote actions.</p>}<Field label="Evidence IPFS CID"><input className="input" value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="bafy..." /></Field><div className="mt-3"><button className="btn btn-secondary" disabled={a.isPending||!evidence} onClick={()=>a.write({ contract:"rentx", fn:"submitEvidence", args:[rentalId, evidence] })}>Submit Evidence</button></div><ActionBanner {...a} onReset={a.reset} successText="Dispute action complete" /></Card>);
}

function LiveDisputes({ onSelect }: { onSelect: (v: bigint)=>void }) {
  const count = useRead<bigint>("rentx", "rentalCount", [], { refetchInterval: 15000 });
  const total = Number(count.data ?? 0n);
  const ids = Array.from({ length: Math.min(total, 20) }, (_, i) => BigInt(total - i));
  return (
    <Card>
      <SectionTitle right={<Pill tone="blue">Live RPC</Pill>}>Open disputes (for jurors)</SectionTitle>
      <p className="text-xs text-ink-500 mb-4">Live on-chain disputes from RentX. Jurors (100+ OBS staked) can review evidence and vote.</p>
      {ids.length === 0 ? <p className="text-sm text-ink-500">No rentals/disputes yet.</p> : (
        <div className="space-y-3">{ids.map(id => <DisputeRow key={String(id)} id={id} onSelect={onSelect} />)}</div>
      )}
    </Card>
  );
}

function DisputeRow({ id, onSelect }: { id: bigint; onSelect: (v: bigint)=>void }) {
  const a = useAction(); const pqcMode = usePqcMode(); const [pqcSigned, setPqcSigned] = useState(false); const pqcBlocked = pqcMode && !pqcSigned;
  const rental = useRead<any>("rentx", "rentals", [id], { refetchInterval: 15000 });
  const dispute = useRead<any>("rentx", "disputes", [id], { refetchInterval: 15000 });
  const evCount = useRead<bigint>("rentx", "evidenceCount", [id], { refetchInterval: 15000 });
  const R = rental.data as any;
  const D = dispute.data as any;
  if (!R) return null;
  const status = Number(R[8]);
  if (status !== 4) return null; // only disputed
  const tenant = R[2] as Address;
  const landlord = R[1] as Address;
  const deposit = R[4] as bigint;
  const votesForTenant = (D?.[4] as bigint) ?? 0n;
  const votesForLandlord = (D?.[5] as bigint) ?? 0n;
  const voteDeadline = Number((D?.[3] as bigint) ?? 0n);
  const openedBy = (D?.[1] as Address) ?? "0x0000000000000000000000000000000000000000";
  const count = Number(evCount.data ?? 0n);
  return (
    <div className="rounded-2xl border border-amber-500/20 bg-ink-950/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2"><span className="font-semibold text-ink-100">Rental / Dispute #{String(id)}</span><Pill tone="amber">Disputed</Pill></div>
          <div className="mt-2 grid gap-1 text-xs text-ink-400">
            <div>Landlord: <span className="font-mono text-ink-200">{shortAddr(landlord)}</span> · Tenant: <span className="font-mono text-ink-200">{shortAddr(tenant)}</span></div>
            <div>Opened by: <span className="font-mono text-ink-200">{shortAddr(openedBy)}</span> · Deposit: <span className="text-ink-200">{fmt(deposit,18,4)} OBS</span></div>
            <div>Votes tenant: <span className="text-emerald-glow">{String(votesForTenant)}</span> · Votes landlord: <span className="text-amber-200">{String(votesForLandlord)}</span></div>
            <div>Vote deadline: <span className="text-ink-200">{voteDeadline ? new Date(voteDeadline * 1000).toLocaleString() : "—"}</span></div>
          </div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={()=>onSelect(id)}>Load in controls</button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-secondary btn-sm" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"joinDisputeAsJuror", args:[id] })}>Join as Juror</button>
        <button className="btn btn-primary btn-sm" disabled={a.isPending || pqcBlocked} onClick={()=>a.write({ contract:"rentx", fn:"voteOnDispute", args:[id, true, "0x"] })}>Vote Tenant Wins</button>
        <button className="btn btn-ghost btn-sm" disabled={a.isPending || pqcBlocked} onClick={()=>a.write({ contract:"rentx", fn:"voteOnDispute", args:[id, false, "0x"] })}>Vote Landlord Wins</button>
        <button className="btn btn-secondary btn-sm" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"resolveDispute", args:[id] })}>Resolve</button>
      </div>
      <div className="mt-3"><PqcConsent contract="rentx" action="voteOnDispute" arg1={id} arg2={0n} label="Sign PQC consent" onSigned={(proof)=>setPqcSigned(!!proof)} />{pqcBlocked && <p className="mt-2 text-xs text-amber-300">PQC mode is ON — sign consent before voting.</p>}</div>
      <ActionBanner {...a} onReset={a.reset} successText="Dispute action complete" />
      <div className="mt-3 border-t border-ink-800 pt-3">
        <div className="text-xs font-semibold text-ink-300 mb-2">Evidence ({count})</div>
        {count === 0 ? <div className="text-xs text-ink-500">No evidence submitted yet.</div> : (
          <div className="space-y-2">{Array.from({length: Math.min(count, 8)}, (_,i)=>BigInt(i)).map(i => <EvidenceRow key={String(i)} rentalId={id} index={i} />)}</div>
        )}
      </div>
    </div>
  );
}

function EvidenceRow({ rentalId, index }: { rentalId: bigint; index: bigint }) {
  const ev = useRead<any>("rentx", "getEvidence", [rentalId, index], { refetchInterval: 30000 });
  const E = ev.data as any;
  if (!E) return <div className="text-xs text-ink-500">Loading evidence...</div>;
  const submitter = E[0] as Address;
  const cid = String(E[1] ?? "");
  const ts = Number(E[2] ?? 0n);
  const url = ipfsToHttp(cid);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink-800 bg-ink-900/40 px-3 py-2 text-xs">
      <div className="min-w-0">
        <div className="text-ink-300">From <span className="font-mono text-ink-200">{shortAddr(submitter)}</span> · {ts ? new Date(ts*1000).toLocaleString() : ""}</div>
        <div className="truncate text-ink-500">{cid}</div>
      </div>
      {url ? <a className="btn btn-ghost btn-sm" href={url} target="_blank" rel="noreferrer">Open evidence ↗</a> : null}
    </div>
  );
}
