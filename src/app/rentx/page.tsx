"use client";

import { useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { parseUnits, type Address } from "viem";
import { PageHeader, Card, Stat, StatGrid, SectionTitle, Field, ActionBanner } from "@/components/ui";
import { useAction, useRead, useReadMany } from "@/lib/hooks";
import { CONTRACTS, EXPLORER } from "@/lib/contracts";
import { fmt, shortAddr } from "@/lib/format";

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];

function n(v: unknown) { return typeof v === "bigint" ? v : undefined; }
function parseObs(v: string) { try { if (!v.trim()) return 0n; return parseUnits(v.trim(), 18); } catch { return 0n; } }
function isAddr(v: string) { return /^0x[a-fA-F0-9]{40}$/.test(v.trim()); }

export default function RentXPage() {
  const { address } = useAccount();
  const [selected, setSelected] = useState<bigint>(1n);

  const stats = useReadMany("rentx", [
    { fn: "listingCount" },
    { fn: "rentalCount" },
    { fn: "totalStaked" },
    { fn: "jurorRewardPool" },
    { fn: "totalFeesCollected" },
  ], { refetchInterval: 15000 });

  const myScore = useRead<bigint>("loan", "creditScore", [address ?? "0x0000000000000000000000000000000000000000"], { enabled: !!address });
  const myStake = useRead<bigint>("rentx", "stakedBalance", [address ?? "0x0000000000000000000000000000000000000000"], { enabled: !!address });
  const myJuror = useRead<boolean>("rentx", "jurorActive", [address ?? "0x0000000000000000000000000000000000000000"], { enabled: !!address });

  const listing = useRead<any>("rentx", "listings", [selected]);
  const rental = useRead<any>("rentx", "rentals", [selected]);

  const listingObj = useMemo(() => {
    const L = listing.data as any;
    if (!L) return null;
    return { landlord: L[0] as Address, rentPerPeriod: L[1] as bigint, deposit: L[2] as bigint, periodSeconds: L[3] as bigint, minCreditScore: L[4] as bigint, active: Boolean(L[5]), metadataURI: String(L[6] ?? ""), country: String(L[7] ?? ""), stateCode: String(L[8] ?? ""), city: String(L[9] ?? "") };
  }, [listing.data]);

  const rentalObj = useMemo(() => {
    const R = rental.data as any;
    if (!R) return null;
    return { listingId: R[0] as bigint, landlord: R[1] as Address, tenant: R[2] as Address, rentPerPeriod: R[3] as bigint, deposit: R[4] as bigint, startTime: R[5] as bigint, endTime: R[6] as bigint, periodsPaid: R[7] as bigint, status: Number(R[8]), landlordRelease: Boolean(R[9]), tenantRelease: Boolean(R[10]), disputeOpened: Boolean(R[11]), disputeDeadline: R[12] as bigint };
  }, [rental.data]);

  const statusNames = ["None","Listed","Active","Completed","Disputed","Resolved","Cancelled"];

  return (
    <div className="space-y-6">
      <PageHeader
        title={<span>RentX <span className="text-ink-400 font-normal">/ Decentralized Rentals</span></span>}
        subtitle="OBS-denominated month-to-month rental escrow on Arbitrum One. Live on-chain AI credit screening (OBS Loan), 100 OBS staker-jurors, 2% fee to juror pot, IPFS evidence, and USA-only on-chain listings."
        right={<a className="btn btn-secondary" href={`${EXPLORER}/address/${CONTRACTS.rentx.address}`} target="_blank" rel="noreferrer">Contract ↗</a>}
      />

      <StatGrid>
        <Stat label="Listings" value={String(stats.data?.listingCount ?? "—")} sub="Live on-chain" tone="ok" />
        <Stat label="Rentals" value={String(stats.data?.rentalCount ?? "—")} sub="Total created" />
        <Stat label="Total staked" value={n(stats.data?.totalStaked) !== undefined ? `${fmt(n(stats.data?.totalStaked)!,18,2)} OBS` : "—"} sub="Juror staking" tone="violet" />
        <Stat label="Juror pot" value={n(stats.data?.jurorRewardPool) !== undefined ? `${fmt(n(stats.data?.jurorRewardPool)!,18,4)} OBS` : "—"} sub="2% rent fees fund jurors" tone="warn" />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>My account</SectionTitle>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink-400">Wallet</span><span className="font-mono text-ink-200">{address ? shortAddr(address) : "Not connected"}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">AI credit score (OBS Loan)</span><span className="text-emerald-glow font-semibold">{myScore.data !== undefined ? String(myScore.data) : "—"}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">My staked OBS</span><span className="text-ink-100">{n(myStake.data) !== undefined ? `${fmt(n(myStake.data)!,18,4)} OBS` : "—"}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Juror active</span><span className={myJuror.data ? "text-emerald-glow" : "text-ink-400"}>{myJuror.data ? "Yes (>=100 OBS staked)" : "No"}</span></div>
          </div>
          <p className="mt-4 text-xs text-ink-500">Stake 100+ OBS to become a decentralized juror. Jurors who vote on disputes earn from the 2% rent-fee juror pot.</p>
        </Card>
        <CreateListingCard onCreated={(id)=>setSelected(id)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <StakeCard />
        <LookupCard selected={selected} setSelected={setSelected} listing={listingObj} rental={rentalObj} statusNames={statusNames} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RentActionsCard listingId={selected} listing={listingObj} />
        <LandlordActionsCard listingId={selected} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DepositActionsCard rentalId={selected} />
        <DisputeActionsCard rentalId={selected} />
      </div>

      <Card>
        <SectionTitle>How RentX works</SectionTitle>
        <div className="grid gap-4 md:grid-cols-3 text-sm text-ink-300">
          <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-4"><div className="font-semibold text-ink-100 mb-1">1. List & Screen</div>Landlords list USA properties on-chain (state/city + IPFS photos), set monthly OBS rent/deposit, and screen tenants by live on-chain AI credit score. No KYC.</div>
          <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-4"><div className="font-semibold text-ink-100 mb-1">2. Rent & Escrow</div>Tenant pays monthly rent + deposit + 2% fee in OBS. Rent goes to landlord; deposit stays in escrow. Lockbox code can be set on-chain (public — use disposable codes).</div>
          <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-4"><div className="font-semibold text-ink-100 mb-1">3. Release or Dispute</div>No dispute: release deposit to tenant. Dispute: submit IPFS evidence, 100-OBS stakers vote as jurors, majority wins. 2% fees fund juror pot.</div>
        </div>
      </Card>
    </div>
  );
}

function CreateListingCard({ onCreated }: { onCreated: (id: bigint) => void }) {
  const a = useAction();
  const [rent, setRent] = useState("100");
  const [deposit, setDeposit] = useState("200");
  const [minScore, setMinScore] = useState("0");
  const [meta, setMeta] = useState("");
  const [photos, setPhotos] = useState("");
  const [stateCode, setStateCode] = useState("CA");
  const [city, setCity] = useState("");
  const [lockbox, setLockbox] = useState("");
  return (
    <Card>
      <SectionTitle>Create listing (USA)</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Monthly rent (OBS)"><input className="input" value={rent} onChange={e=>setRent(e.target.value)} /></Field>
        <Field label="Deposit (OBS)"><input className="input" value={deposit} onChange={e=>setDeposit(e.target.value)} /></Field>
        <Field label="Min AI credit score"><input className="input" value={minScore} onChange={e=>setMinScore(e.target.value)} /></Field>
        <Field label="State">
          <select className="input" value={stateCode} onChange={e=>setStateCode(e.target.value)}>{US_STATES.map(s=><option key={s} value={s}>{s}</option>)}</select>
        </Field>
        <Field label="City"><input className="input" value={city} onChange={e=>setCity(e.target.value)} placeholder="Austin" /></Field>
        <Field label="Metadata URI (IPFS/https)"><input className="input" value={meta} onChange={e=>setMeta(e.target.value)} placeholder="ipfs://..." /></Field>
        <Field label="Photo IPFS CIDs (comma separated)"><input className="input" value={photos} onChange={e=>setPhotos(e.target.value)} placeholder="bafy..., bafy..." /></Field>
        <Field label="Lockbox code (optional, public on-chain)"><input className="input" value={lockbox} onChange={e=>setLockbox(e.target.value)} placeholder="1234" /></Field>
      </div>
      <div className="mt-4 flex gap-2">
        <button className="btn btn-primary" disabled={a.isPending} onClick={async ()=>{
          const photoArr = photos.split(",").map(s=>s.trim()).filter(Boolean);
          await a.write({ contract:"rentx", fn:"createListing", args:[parseObs(rent), parseObs(deposit), BigInt(minScore||"0"), meta, photoArr, stateCode.toUpperCase(), city, !!lockbox.trim(), lockbox] });
        }}>{a.isPending?"Creating...":"Create Listing"}</button>
      </div>
      <ActionBanner {...a} onReset={a.reset} successText="Listing created (refresh and browse by ID)" />
    </Card>
  );
}

function StakeCard() {
  const a = useAction();
  const approve = useAction();
  const [amt, setAmt] = useState("100");
  return (
    <Card>
      <SectionTitle>Stake OBS (jurors)</SectionTitle>
      <p className="text-xs text-ink-500 mb-3">Minimum 100 OBS to be a juror. 2% rent fees go to the juror pot for stakers/jurors.</p>
      <Field label="Amount (OBS)"><input className="input" value={amt} onChange={e=>setAmt(e.target.value)} /></Field>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-secondary" disabled={approve.isPending} onClick={()=>approve.write({ contract:"obs", fn:"approve", args:[CONTRACTS.rentx.address, parseObs(amt)] })}>{approve.isPending?"Approving...":"Approve OBS"}</button>
        <button className="btn btn-primary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"stakeOBS", args:[parseObs(amt)] })}>{a.isPending?"Staking...":"Stake OBS"}</button>
        <button className="btn btn-ghost" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"unstakeOBS", args:[parseObs(amt)] })}>Unstake</button>
      </div>
      <ActionBanner {...approve} onReset={approve.reset} successText="OBS approved for RentX" />
      <ActionBanner {...a} onReset={a.reset} successText="Stake action complete" />
    </Card>
  );
}

function LookupCard({ selected, setSelected, listing, rental, statusNames }: any) {
  return (
    <Card>
      <SectionTitle>Browse listing / rental</SectionTitle>
      <div className="flex gap-2 mb-4">
        <input className="input" value={String(selected)} onChange={e=>{ try{ setSelected(BigInt(e.target.value||"0")); } catch{} }} />
        <button className="btn btn-secondary" onClick={()=>{ /* read hooks auto refresh */ }}>Load</button>
      </div>
      {listing && listing.landlord !== "0x0000000000000000000000000000000000000000" ? (
        <div className="space-y-2 text-sm">
          <div className="font-semibold text-ink-100">Listing #{String(selected)}</div>
          <div className="flex justify-between"><span className="text-ink-400">Landlord</span><span className="font-mono">{shortAddr(listing.landlord)}</span></div>
          <div className="flex justify-between"><span className="text-ink-400">Location</span><span>{listing.city}, {listing.stateCode}, {listing.country}</span></div>
          <div className="flex justify-between"><span className="text-ink-400">Monthly rent</span><span className="text-emerald-glow">{fmt(listing.rentPerPeriod,18,4)} OBS</span></div>
          <div className="flex justify-between"><span className="text-ink-400">Deposit</span><span>{fmt(listing.deposit,18,4)} OBS</span></div>
          <div className="flex justify-between"><span className="text-ink-400">Min credit score</span><span>{String(listing.minCreditScore)}</span></div>
          <div className="flex justify-between"><span className="text-ink-400">Active</span><span>{listing.active ? "Yes" : "No"}</span></div>
          <div className="flex justify-between"><span className="text-ink-400">Metadata</span><span className="truncate max-w-[220px]">{listing.metadataURI || "—"}</span></div>
        </div>
      ) : <p className="text-sm text-ink-500">No listing found for this ID.</p>}
      <div className="mt-4 border-t border-ink-800 pt-4">
        <div className="font-semibold text-ink-100 mb-2">Rental #{String(selected)}</div>
        {rental && rental.tenant !== "0x0000000000000000000000000000000000000000" ? (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink-400">Tenant</span><span className="font-mono">{shortAddr(rental.tenant)}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Status</span><span>{statusNames[rental.status] ?? rental.status}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Periods paid</span><span>{String(rental.periodsPaid)}</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Deposit</span><span>{fmt(rental.deposit,18,4)} OBS</span></div>
            <div className="flex justify-between"><span className="text-ink-400">Dispute opened</span><span>{rental.disputeOpened ? "Yes" : "No"}</span></div>
          </div>
        ) : <p className="text-sm text-ink-500">No rental found for this ID.</p>}
      </div>
    </Card>
  );
}

function RentActionsCard({ listingId, listing }: any) {
  const a = useAction();
  const approve = useAction();
  const [periods, setPeriods] = useState("1");
  const rent = listing?.rentPerPeriod ?? 0n;
  const dep = listing?.deposit ?? 0n;
  const fee = (rent * BigInt(periods||"1") * 200n) / 10000n;
  const total = rent * BigInt(periods||"1") + dep + fee;
  return (
    <Card>
      <SectionTitle>Rent / Pay</SectionTitle>
      <p className="text-xs text-ink-500 mb-3">Approve OBS to RentX first. Start rental pulls rent + deposit + 2% fee.</p>
      <Field label="Periods (months)"><input className="input" value={periods} onChange={e=>setPeriods(e.target.value)} /></Field>
      <div className="mt-2 text-xs text-ink-400">Estimated total for start: {fmt(total,18,4)} OBS (rent + deposit + 2% fee)</div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-secondary" disabled={approve.isPending} onClick={()=>approve.write({ contract:"obs", fn:"approve", args:[CONTRACTS.rentx.address, total] })}>{approve.isPending?"Approving...":"Approve OBS"}</button>
        <button className="btn btn-primary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"startRental", args:[listingId, BigInt(periods||"1"), "0x"] })}>{a.isPending?"Starting...":"Start Rental"}</button>
        <button className="btn btn-ghost" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"payRent", args:[listingId, BigInt(periods||"1"), "0x"] })}>Pay Rent</button>
      </div>
      <ActionBanner {...approve} onReset={approve.reset} successText="OBS approved" />
      <ActionBanner {...a} onReset={a.reset} successText="Rental action complete" />
    </Card>
  );
}

function LandlordActionsCard({ listingId }: any) {
  const a = useAction();
  const [rent, setRent] = useState("");
  const [stateCode, setStateCode] = useState("CA");
  const [city, setCity] = useState("");
  const [photo, setPhoto] = useState("");
  const [lockbox, setLockbox] = useState("");
  return (
    <Card>
      <SectionTitle>Landlord actions</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Set monthly rent (OBS)"><input className="input" value={rent} onChange={e=>setRent(e.target.value)} /></Field>
        <div className="flex items-end"><button className="btn btn-secondary w-full" disabled={a.isPending||!rent} onClick={()=>a.write({ contract:"rentx", fn:"setMonthlyRentOBS", args:[listingId, parseObs(rent)] })}>Set Rent</button></div>
        <Field label="State"><select className="input" value={stateCode} onChange={e=>setStateCode(e.target.value)}>{US_STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></Field>
        <Field label="City"><input className="input" value={city} onChange={e=>setCity(e.target.value)} /></Field>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn btn-secondary" disabled={a.isPending||!city} onClick={()=>a.write({ contract:"rentx", fn:"setListingLocation", args:[listingId, stateCode, city] })}>Set Location</button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Add photo IPFS CID"><input className="input" value={photo} onChange={e=>setPhoto(e.target.value)} placeholder="bafy..." /></Field>
        <div className="flex items-end"><button className="btn btn-secondary w-full" disabled={a.isPending||!photo} onClick={()=>a.write({ contract:"rentx", fn:"addListingPhoto", args:[listingId, photo] })}>Add Photo</button></div>
        <Field label="Lockbox code (public)"><input className="input" value={lockbox} onChange={e=>setLockbox(e.target.value)} /></Field>
        <div className="flex items-end"><button className="btn btn-secondary w-full" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"setLockboxCode", args:[listingId, !!lockbox.trim(), lockbox] })}>Set Lockbox</button></div>
      </div>
      <ActionBanner {...a} onReset={a.reset} successText="Landlord action complete" />
    </Card>
  );
}

function DepositActionsCard({ rentalId }: any) {
  const a = useAction();
  return (
    <Card>
      <SectionTitle>Deposit release (no dispute)</SectionTitle>
      <p className="text-xs text-ink-500 mb-3">Both parties can approve release. Landlord can release directly. Tenant can claim after dispute window if no dispute opened.</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"approveDepositRelease", args:[rentalId, "0x"] })}>Approve Release</button>
        <button className="btn btn-secondary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"landlordReleaseDeposit", args:[rentalId, "0x"] })}>Landlord Release</button>
        <button className="btn btn-ghost" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"claimDepositAfterTimeout", args:[rentalId] })}>Tenant Claim (after timeout)</button>
      </div>
      <ActionBanner {...a} onReset={a.reset} successText="Deposit action complete" />
    </Card>
  );
}

function DisputeActionsCard({ rentalId }: any) {
  const a = useAction();
  const [evidence, setEvidence] = useState("");
  return (
    <Card>
      <SectionTitle>Disputes & Jurors</SectionTitle>
      <p className="text-xs text-ink-500 mb-3">Open dispute (landlord/tenant), submit IPFS evidence, jurors (100 OBS stakers) join & vote, then resolve after vote window.</p>
      <div className="flex flex-wrap gap-2 mb-4">
        <button className="btn btn-secondary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"openDispute", args:[rentalId, "0x"] })}>Open Dispute</button>
        <button className="btn btn-secondary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"joinDisputeAsJuror", args:[rentalId] })}>Join as Juror</button>
        <button className="btn btn-primary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"voteOnDispute", args:[rentalId, true, "0x"] })}>Vote Tenant Wins</button>
        <button className="btn btn-ghost" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"voteOnDispute", args:[rentalId, false, "0x"] })}>Vote Landlord Wins</button>
        <button className="btn btn-secondary" disabled={a.isPending} onClick={()=>a.write({ contract:"rentx", fn:"resolveDispute", args:[rentalId] })}>Resolve Dispute</button>
      </div>
      <Field label="Evidence IPFS CID"><input className="input" value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="bafy..." /></Field>
      <div className="mt-3"><button className="btn btn-secondary" disabled={a.isPending||!evidence} onClick={()=>a.write({ contract:"rentx", fn:"submitEvidence", args:[rentalId, evidence] })}>Submit Evidence</button></div>
      <ActionBanner {...a} onReset={a.reset} successText="Dispute action complete" />
    </Card>
  );
}
