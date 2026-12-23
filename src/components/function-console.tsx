"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePublicClient } from "wagmi";
import type { Address, AbiFunction, Hex } from "viem";
import { getContractAbi, decodeResult, encodeCall, functionSelector, isPlaceholderFn } from "@/lib/abi-utils";
import { CONTRACT_LIST, type ContractKey } from "@/lib/contracts";
import { useAction } from "@/lib/hooks";
import { ActionBanner, Card, Field, PageHeader, Row, SectionTitle, Tabs } from "@/components/ui";

const zeroAddress = "0x0000000000000000000000000000000000000001";
function formatValue(value: unknown): string {
  return JSON.stringify(value, (_, v) => (typeof v === "bigint" ? `${v.toString()}n` : v), 2) ?? String(value);
}

function parseValue(type: string, value: string, allowAddressDefault = false): unknown {
  // Arrays: accept a JSON array or a comma-separated list of base values.
  if (type.endsWith("[]")) {
    const base = type.slice(0, -2);
    if (!value.trim()) return [];
    let parts: unknown[];
    try {
      const parsed = JSON.parse(value) as unknown;
      parts = Array.isArray(parsed) ? parsed : value.split(",");
    } catch {
      parts = value.split(",");
    }
    return parts.map((p) => parseValue(base, String(p).trim(), allowAddressDefault));
  }
  if (type.startsWith("tuple")) {
    throw new Error("Tuple arguments are not supported in the console yet — encode calldata manually.");
  }
  if (type.startsWith("uint") || type.startsWith("int")) {
    try {
      return BigInt(value.trim() || "0");
    } catch {
      throw new Error(`Invalid ${type} value: "${value}" (expected an integer).`);
    }
  }
  if (type === "bool") return value === "true";
  if (type === "address") {
    const v = value.trim();
    if (!v) {
      // A blank address on a write must never silently become 0x…01 (a
      // burn-like address): require the operator to type the real target.
      // eth_call keeps the placeholder so read-only probing still works.
      if (!allowAddressDefault) throw new Error("Enter an address");
      return zeroAddress as Address;
    }
    if (!/^0x[0-9a-fA-F]{40}$/.test(v)) throw new Error(`Invalid address: "${value}".`);
    return v as Address;
  }
  if (type.startsWith("bytes")) {
    if (value) {
      if (!/^0x[0-9a-fA-F]*$/.test(value)) throw new Error(`Invalid ${type} value: "${value}".`);
      return value as Hex;
    }
    const size = Number(type.slice(5));
    return (size > 0 && size <= 32 ? `0x${"00".repeat(size)}` : "0x") as Hex;
  }
  return value;
}

function inputHint(type: string) {
  if (type.startsWith("uint") || type.startsWith("int")) return "integer / wei";
  if (type === "address") return "0x address";
  if (type === "bool") return "true or false";
  if (type.startsWith("bytes")) return type;
  return type;
}

function functionLabel(fn: AbiFunction) {
  return `${fn.name}(${fn.inputs.map((i) => i.type).join(",")})`;
}

export function FunctionConsole({ initialContract = "obs" }: { initialContract?: ContractKey }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const requested = searchParams.get("contract");
  const contract = CONTRACT_LIST.some((item) => item.key === requested)
    ? (requested as ContractKey)
    : initialContract;
  return (
    <FunctionConsoleView
      key={contract}
      contract={contract}
      onSelectContract={(next) =>
        router.replace(`/console?contract=${next}`, { scroll: false })
      }
    />
  );
}

function FunctionConsoleView({
  contract,
  onSelectContract,
}: {
  contract: ContractKey;
  onSelectContract: (next: ContractKey) => void;
}) {
  const [selected, setSelected] = useState("");
  const [values, setValues] = useState<string[]>([]);
  const [ethValue, setEthValue] = useState("");
  const [result, setResult] = useState<unknown>();
  const [readError, setReadError] = useState("");
  const [tab, setTab] = useState("call");
  // Raw-calldata mode: call any selector, including the dispatch entries that
  // are present in bytecode but missing from the recovered ABI (their input
  // types are unknown, so the ABI form cannot encode them).
  const [raw, setRaw] = useState(false);
  const [rawSelector, setRawSelector] = useState("0x");
  const [rawPayload, setRawPayload] = useState("");
  const [rawValue, setRawValue] = useState("");
  const client = usePublicClient();
  const action = useAction();
  const abi = getContractAbi(contract).abi;
  const functions = useMemo(
    () => abi.filter((i): i is AbiFunction => i.type === "function"),
    [abi],
  );
  const fn = functions.find((f) => functionLabel(f) === selected) ?? functions[0];
  const selector = fn ? functionSelector(contract, fn.name) : "0x";

  const chooseFunction = (label: string) => {
    setSelected(label);
    const next = functions.find((f) => functionLabel(f) === label);
    setValues(next?.inputs.map(() => "") ?? []);
    setResult(undefined);
    setReadError("");
    action.reset();
  };

  // Parse/encode errors are surfaced and block execution — never send empty
  // calldata silently, and never crash the render on a half-typed integer.
  const isRead = fn?.stateMutability === "view" || fn?.stateMutability === "pure";
  let args: unknown[] = [];
  let data: Hex = "0x";
  let parseError = "";
  try {
    args = fn?.inputs.map((input, i) => parseValue(input.type, values[i] ?? "", isRead)) ?? [];
    data = fn ? encodeCall(contract, fn.name, args) : "0x";
  } catch (e) {
    parseError = (e as Error).message;
    args = [];
    data = "0x";
  }

  const rawHex = (rawSelector.trim() + rawPayload.trim().replace(/^0x/, "")).toLowerCase();
  const rawValid = /^0x[0-9a-f]{8}([0-9a-f]{2})*$/.test(rawHex);
  const rawData = rawHex as Hex;

  const send = () => {
    if (!fn || parseError) return;
    if (
      isPlaceholderFn(fn.name) &&
      !window.confirm(
        `${fn.name} is an UNRESOLVED selector (${selector}). Its parameter semantics were recovered from bytecode, not verified source. Check reverse-engineering/ before sending. Continue?`,
      )
    ) {
      return;
    }
    void action.write({ contract, fn: fn.name, args, value: BigInt(ethValue || "0") });
  };

  const call = async () => {
    if (!fn || !client) return;
    setReadError("");
    setResult(undefined);
    try {
      const response = await client.call({ to: CONTRACT_LIST.find((c) => c.key === contract)!.address, data });
      setResult(response.data ? decodeResult(contract, fn.name, response.data as Hex) : "0x");
    } catch (e) {
      setReadError((e as Error).message);
    }
  };

  const rawCall = async () => {
    if (!client || !rawValid) return;
    setReadError("");
    setResult(undefined);
    try {
      const response = await client.call({ to: CONTRACT_LIST.find((c) => c.key === contract)!.address, data: rawData });
      setResult(response.data ? String(response.data) : "0x");
    } catch (e) {
      setReadError((e as Error).message);
    }
  };

  const rawSend = () => {
    if (!rawValid) return;
    const value = BigInt(rawValue || "0");
    const target = CONTRACT_LIST.find((c) => c.key === contract)!.address;
    // Raw mode can reach selectors whose meaning is unknown; name the exact
    // selector, target and value so nothing is sent on muscle memory alone.
    if (
      !window.confirm(
        `Send raw calldata?\n\nTarget: ${target}\nSelector: ${rawHex.slice(0, 10)}\nNative value: ${value.toString()} wei\n\nThis selector is not in the recovered ABI. Its semantics were recovered from bytecode, not verified source. Continue?`,
      )
    ) {
      return;
    }
    void action.write({ contract, fn: "raw", data: rawData, value });
  };

  return (
    <div>
      <PageHeader
        title="Contract console"
        subtitle="A transparent escape hatch for every function recovered from the live bytecode. Resolved names and unresolved 4-byte selectors use the same exact ABI encoder."
        right={<span className="chip chip-warn">Advanced mode</span>}
      />
      <div className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-amber-100/80">
        Reads are safe and run through <span className="mono">eth_call</span>. Writes simulate
        gas first, then open your wallet. Unknown selectors are intentionally not renamed:
        verify their parameter semantics in the reverse-engineering files before sending.
      </div>
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit min-w-0">
          <SectionTitle>Contracts</SectionTitle>
          <div className="space-y-1">
            {CONTRACT_LIST.map((item) => (
              <button
                key={item.key}
                onClick={() => onSelectContract(item.key)}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${contract === item.key ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30" : "text-ink-300 hover:bg-ink-800"}`}
              >
                <div className="font-semibold">{item.short}</div>
                <div className="mt-0.5 truncate text-xs text-ink-500">{item.role}</div>
              </button>
            ))}
          </div>
          <div className="mt-4 border-t border-ink-800 pt-3 text-xs leading-5 text-ink-500">
            {functions.length} functions · {abi.filter((i) => i.type === "event").length} events
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">Call mode</span>
            <button type="button" className="chip" onClick={() => setRaw((r) => !r)}>
              {raw ? "← ABI form" : "Raw calldata →"}
            </button>
          </div>
          {raw ? (
            <div className="space-y-3">
              <p className="text-xs leading-5 text-ink-400">
                Send any 4-byte selector with a hand-built payload. This reaches dispatch
                entries that exist in the bytecode but are missing from the recovered ABI
                (their input types are unknown). Reads are safe; writes simulate first.
              </p>
              <Field label="Selector" hint="0x + 8 hex chars">
                <input className="input mono" value={rawSelector} onChange={(e) => setRawSelector(e.target.value.trim())} placeholder="0x" spellCheck={false} autoCapitalize="none" autoCorrect="off" />
              </Field>
              <Field label="Payload" hint="hex-encoded arguments (optional)">
                <textarea className="input mono min-h-24" value={rawPayload} onChange={(e) => setRawPayload(e.target.value.replace(/\s/g, ""))} placeholder="0x…" spellCheck={false} autoCapitalize="none" autoCorrect="off" />
              </Field>
              <Field label="Native value (msg.value)" hint="optional · wei">
                <input className="input" value={rawValue} onChange={(e) => setRawValue(e.target.value.replace(/\D/g, ""))} placeholder="0" inputMode="numeric" autoCapitalize="none" autoCorrect="off" />
              </Field>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-primary" onClick={() => void rawCall()} disabled={!client || !rawValid}>Run eth_call</button>
                <button className="btn btn-ghost" onClick={rawSend} disabled={!rawValid || action.isPending}>Simulate + send</button>
              </div>
              {!rawValid && rawHex.length > 2 && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  Calldata must be 0x + 8 hex selector chars, then whole bytes.
                </div>
              )}
              {readError && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">{readError}</div>}
              {result !== undefined && (
                <pre className="max-h-80 overflow-auto rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 font-mono text-xs leading-5 text-emerald-100">{String(result)}</pre>
              )}
              <ActionBanner {...action} onReset={action.reset} />
            </div>
          ) : (
          <>
          <div className="grid gap-4 md:grid-cols-[1fr_auto]">
            <Field label="Function">
              <select
                className="input font-mono"
                value={fn ? functionLabel(fn) : ""}
                onChange={(e) => chooseFunction(e.target.value)}
              >
                {functions.map((item) => (
                  <option key={functionLabel(item)} value={functionLabel(item)}>
                    {functionLabel(item)} · {item.stateMutability}
                  </option>
                ))}
              </select>
            </Field>
            <div className="flex items-end">
              <span className={isRead ? "chip chip-ok" : "chip chip-warn"}>{isRead ? "eth_call" : "wallet write"}</span>
            </div>
          </div>
          {fn && (
            <div className="mt-4 rounded-xl border border-ink-800 bg-ink-950/50 p-3">
              <Row k="Selector" v={<span className="mono text-emerald-300">{selector}</span>} />
              <Row k="Function" v={<span className="mono text-xs">{fn.name}</span>} />
              <Row k="Mutability" v={fn.stateMutability} />
              <Row k="Target" v={<span className="mono text-xs">{CONTRACT_LIST.find((c) => c.key === contract)!.address}</span>} />
            </div>
          )}

          {fn && fn.inputs.length > 0 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {fn.inputs.map((input, i) => (
                <Field key={`${input.name}-${i}`} label={`arg${i}${input.name ? ` · ${input.name}` : ""}`} hint={inputHint(input.type)}>
                  {input.type === "bool" ? (
                    <select className="input" value={values[i] ?? ""} onChange={(e) => setValues((v) => v.map((x, j) => j === i ? e.target.value : x))}>
                      <option value="">false</option>
                      <option value="true">true</option>
                    </select>
                  ) : (
                    <input className="input" value={values[i] ?? ""} onChange={(e) => setValues((v) => v.map((x, j) => j === i ? e.target.value : x))} placeholder={input.type.startsWith("bytes") ? "0x…" : input.type === "address" ? "0x… address" : "0"} spellCheck={false} autoCapitalize="none" autoCorrect="off" inputMode={input.type.startsWith("uint") || input.type.startsWith("int") ? "decimal" : undefined} />
                  )}
                </Field>
              ))}
            </div>
          )}

          {!isRead && fn && (
            <div className="mt-4 max-w-sm">
              <Field label="Native value (msg.value)" hint="optional · wei · ETH is Arbitrum One's gas token; all OBS/DAC/loan amounts use the OBS contracts">
                <input className="input" value={ethValue} onChange={(e) => setEthValue(e.target.value.replace(/\D/g, ""))} placeholder="0" inputMode="numeric" autoCapitalize="none" autoCorrect="off" />
              </Field>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            {isRead ? (
              <button className="btn btn-primary" onClick={() => void call()} disabled={!client || !!parseError}>Run eth_call</button>
            ) : (
              <button className="btn btn-primary" onClick={send} disabled={action.isPending || !!parseError}>
                {action.isPending ? "Simulating / sending…" : "Simulate + send"}
              </button>
            )}
            <button className="btn btn-ghost" onClick={() => { setValues(fn?.inputs.map(() => "") ?? []); setResult(undefined); setReadError(""); }}>Clear</button>
          </div>
          {parseError && <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">{parseError}</div>}
          {readError && <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">{readError}</div>}
          {result !== undefined && (
            <pre className="mt-4 max-h-80 overflow-auto rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 font-mono text-xs leading-5 text-emerald-100">{formatValue(result)}</pre>
          )}
          <ActionBanner {...action} onReset={action.reset} />
          </>
          )}
        </Card>
      </div>
      <div className="mt-5">
        <Tabs tabs={[{ id: "call", label: "Function call" }, { id: "notes", label: "Safety notes" }]} active={tab} onChange={setTab} />
        {tab === "notes" && (
          <Card className="mt-4">
            <h2 className="text-sm font-semibold">Before sending a recovered selector</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink-400">
              <li>Confirm the input ordering from the ABI file in <span className="mono">reverse-engineering/</span>.</li>
              <li>Use the simulation error as the precondition check; no backend signer bypasses contract rules.</li>
              <li>For token deposits, approve the DAO or loan contract first from the token UI.</li>
              <li>For WOTS/PQC calls, use correctly shaped proof material; zero-filled examples are expected to fail verification.</li>
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
