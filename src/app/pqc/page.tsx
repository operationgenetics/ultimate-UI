"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";
import { Card, Field, PageHeader, Row, SectionTitle, Stat, StatGrid, LinkPill, Tabs } from "@/components/ui";
import { CONTRACTS } from "@/lib/contracts";
import { useReadMany } from "@/lib/hooks";
import { fmt, shortAddr } from "@/lib/format";

const zeroKey = `0x${"00".repeat(32)}`;

function KeyTester() {
  const [values, setValues] = useState(["", "", ""]);
  const router = useRouter();
  return (
    <Card>
      <SectionTitle right={<span className="chip chip-violet">Simulation only</span>}>WOTS+ verification</SectionTitle>
      <p className="text-sm leading-6 text-ink-400">
        The recovered verifier exposes proof entry points as unresolved selectors because the
        original function names were not present in the bytecode metadata. Use the console
        for full proof arrays; this panel keeps the verifier workflow explicit.
      </p>
      <div className="mt-4 space-y-3">
        <Field label="Message hash" hint="bytes32">
          <input className="input" value={values[0]} onChange={(e) => setValues((v) => [e.target.value, v[1], v[2]])} placeholder={zeroKey} />
        </Field>
        <Field label="Public key / root" hint="bytes32">
          <input className="input" value={values[1]} onChange={(e) => setValues((v) => [v[0], e.target.value, v[2]])} placeholder={zeroKey} />
        </Field>
        <Field label="Proof payload" hint="bytes">
          <input className="input" value={values[2]} onChange={(e) => setValues((v) => [v[0], v[1], e.target.value])} placeholder="0x…" />
        </Field>
        <button className="btn btn-violet w-full" onClick={() => router.push("/console?contract=wots")}>Open full WOTS console</button>
      </div>
      <div className="mt-4 rounded-lg border border-ink-800 bg-ink-950/40 p-3 text-xs leading-5 text-ink-500">
        No transaction is sent by this preview. A valid WOTS proof is one-time material and
        must be generated off-chain with the matching key commitment.
      </div>
    </Card>
  );
}

export default function PqcPage() {
  const { address } = useAccount();
  const { data: wots } = useReadMany("wots", [
    { fn: "OK" },
    { fn: "ERR_MERKLE" },
    { fn: "Unresolved_ba9276b9" },
  ]);
  const { data: obs } = useReadMany("obs", [
    { fn: "pqVerifier" },
    { fn: "pqcNonces", args: [address ?? CONTRACTS.obs.address] },
  ]);
  const { data: pos } = useReadMany("pos", [
    { fn: "pqcVerifier" },
    { fn: "MAX_CONSENT_WINDOW" },
  ]);
  const [tab, setTab] = useState("overview");
  return (
    <div>
      <PageHeader
        title="PQC lab"
        subtitle="Inspect the post-quantum surface used by OBS, the POS contract, loan identities and Corral authorization. This is application-layer verification, not post-quantum consensus."
        right={<LinkPill href="/console?contract=wots">WOTS raw console</LinkPill>}
      />
      <StatGrid>
        <Stat label="WOTS OK" value={String(wots?.OK ?? "—")} sub="Verifier success code" tone="ok" />
        <Stat label="Merkle error" value={String(wots?.ERR_MERKLE ?? "—")} sub="Verifier failure code" tone="warn" />
        <Stat label="OBS PQ verifier" value={shortAddr(String(obs?.pqVerifier ?? ""), 5)} sub="Linked contract" tone="violet" />
        <Stat label="POS verifier" value={shortAddr(String(pos?.pqcVerifier ?? ""), 5)} sub="Consent path" />
      </StatGrid>
      <div className="mt-5 flex flex-wrap justify-between gap-3">
        <Tabs tabs={[{ id: "overview", label: "Overview" }, { id: "test", label: "Test a proof" }, { id: "architecture", label: "Architecture" }]} active={tab} onChange={setTab} />
        <span className="chip chip-ok">On-chain reads live</span>
      </div>
      {tab === "overview" && (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <Card>
            <SectionTitle>Verifier constants</SectionTitle>
            <Row k="OK()" v={String(wots?.OK ?? "—")} />
            <Row k="ERR_MERKLE()" v={String(wots?.ERR_MERKLE ?? "—")} />
            <Row k="Unresolved helper" v={String(wots?.Unresolved_ba9276b9 ?? "—")} />
            <Row k="POS consent window" v={`${String(pos?.MAX_CONSENT_WINDOW ?? "—")} seconds`} />
            <Row k="Your OBS PQ nonce" v={fmt(obs?.pqcNonces as bigint, 0, 0)} />
          </Card>
          <KeyTester />
        </div>
      )}
      {tab === "test" && (
        <div className="mt-5 max-w-2xl"><KeyTester /></div>
      )}
      {tab === "architecture" && (
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[
            ["OBS", "Token purchases / exits expose the PQ verifier link and nonce state."],
            ["Loan app", "Borrowers register a bytes32 PQC key before protected lending actions."],
            ["Point of Sale", "Merchant consent is replay-protected by leaves, nonces and proof hashes."],
          ].map(([title, copy]) => (
            <Card key={title}><div className="label text-violet-300">{title}</div><p className="mt-3 text-sm leading-6 text-ink-300">{copy}</p></Card>
          ))}
        </div>
      )}
      <div className="mt-6 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 text-xs leading-5 text-violet-100/80">
        Security boundary: on-chain WOTS verification protects application calls. It does not
        change Arbitrum validator consensus or make ordinary EOA signatures post-quantum.
      </div>
    </div>
  );
}
