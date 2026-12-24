#!/usr/bin/env node
/**
 * Live, read-only contract probe.
 *
 * Run:
 *   node --experimental-strip-types scripts/probe.ts
 *
 * This never calls eth_sendTransaction / eth_sendRawTransaction. View functions
 * use eth_call; state-changing functions use eth_estimateGas from a dead EOA.
 */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  decodeAbiParameters,
  encodeAbiParameters,
  keccak256,
  stringToBytes,
  type AbiParameter,
  type Hex,
} from "viem";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RPC = process.env.RPC_URL ?? "https://arb1.arbitrum.io/rpc";
const DUMMY = "0x0000000000000000000000000000000000000001";
const contracts = {
  obs: "0x57f77AeD5605Be539C055A56fB267D38d794Ec4A",
  wots: "0x5158443984BC23AAEdcc920Ee39e3f2fEA1E4588",
  loan: "0x704E66Cd783F0C5892bC649876f470a04331cA9E",
  bee: "0x139628533218Fedfa99e1e8B92a434f4EabBDb05",
  pos: "0xaFeBD23Dc7b908bfB0C6eE411d6A6dBb7BBc364c",
  corral: "0xFc5314058D38E28291b6C97B2cdb6Ba462CCc54A",
  grow: "0x9d7561cC884b26630CBf16aCbba2A70C57C99171",
  iskon: "0xE797761C61250E85bbBe182ce4fC33943bD6886F",
  dac: "0xA47Be0FcEC10a57a1E2E509a5D4d5DB54fa8a566",
  forest: "0x2A9798212be072aC450e548D8520433DEF78aC80",
  ant: "0xd40659072c07496a09A2Ff2FD5338654bcb9B51A",
} as const;

type Key = keyof typeof contracts;
type AbiItem = {
  type: string;
  name: string;
  inputs?: Array<{ name?: string; type: string; components?: unknown[] }>;
  outputs?: Array<{ name?: string; type: string; components?: unknown[] }>;
  stateMutability?: string;
};

const abiCache = new Map<Key, AbiItem[]>();
function abi(key: Key) {
  const cached = abiCache.get(key);
  if (cached) return cached;
  const file = join(ROOT, "reverse-engineering", `${key}-abi.json`);
  const loaded = JSON.parse(readFileSync(file, "utf8")) as AbiItem[];
  abiCache.set(key, loaded);
  return loaded;
}

async function rpc(method: string, params: unknown[]) {
  const response = await fetch(RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const json = (await response.json()) as { result?: unknown; error?: unknown };
  if (json.error) throw new Error(JSON.stringify(json.error));
  return json.result;
}

function canonicalType(input: { type: string; components?: unknown[] }): string {
  if (!input.type.startsWith("tuple")) return input.type;
  const suffix = input.type.slice("tuple".length);
  const components = (input.components ?? []) as Array<{ type: string; components?: unknown[] }>;
  return `(${components.map(canonicalType).join(",")})${suffix}`;
}

function selector(item: AbiItem): Hex {
  if (/^Unresolved_[0-9a-f]{8}$/.test(item.name)) {
    return `0x${item.name.slice(11)}` as Hex;
  }
  const signature = `${item.name}(${(item.inputs ?? []).map(canonicalType).join(",")})`;
  return keccak256(stringToBytes(signature)).slice(0, 10) as Hex;
}

function sampleValue(input: { type: string; components?: unknown[] }): unknown {
  const type = input.type;
  if (type.endsWith("[]")) return [];
  const fixedArray = type.match(/^(.*)\[(\d+)\]$/);
  if (fixedArray) {
    return Array.from({ length: Number(fixedArray[2]) }, () =>
      sampleValue({ type: fixedArray[1], components: input.components }),
    );
  }
  if (type === "address") return DUMMY;
  if (type === "bool") return false;
  if (type === "string") return "";
  if (type === "bytes") return "0x";
  if (/^bytes\d+$/.test(type)) return `0x${"00".repeat(Number(type.slice(5)))}`;
  if (type.startsWith("tuple")) {
    const components = (input.components ?? []) as Array<{ type: string; components?: unknown[] }>;
    return components.map((component) => sampleValue(component));
  }
  if (/^(u?int)\d*$/.test(type)) return 0n;
  return 0n;
}

/**
 * Whether a 4-byte selector appears in runtime bytecode. solc can encode a
 * zero-prefixed selector as a shorter PUSH (e.g. 0x00947a13 -> PUSH3 947a13),
 * so matching only the full 8 hex chars would report a false absence.
 */
function bytecodeHasSelector(bytecode: string, selectorHex: Hex): boolean {
  const hex = bytecode.toLowerCase();
  const sel = selectorHex.toLowerCase().replace(/^0x/, "");
  if (hex.includes(sel)) return true;
  const trimmed = sel.replace(/^0+/, "");
  if (!trimmed || trimmed === sel) return false;
  const pushOpcode = (0x5f + trimmed.length / 2).toString(16).padStart(2, "0");
  return hex.includes(`${pushOpcode}${trimmed}`);
}

function encodeArgs(item: AbiItem): { data: Hex; args: unknown[] } {
  const inputs = item.inputs ?? [];
  const args = inputs.map(sampleValue);
  if (!inputs.length) return { data: selector(item), args };
  // ABI JSON is structurally compatible with viem's AbiParameter for the valid entries.
  const encoded = encodeAbiParameters(inputs as readonly AbiParameter[], args);
  return { data: `${selector(item)}${encoded.slice(2)}` as Hex, args };
}

function decodeResult(item: AbiItem, data: string): unknown {
  const outputs = item.outputs ?? [];
  if (!outputs.length || !data || data === "0x") return data;
  const decoded = decodeAbiParameters(outputs as readonly AbiParameter[], data as Hex);
  return decoded.length === 1 ? decoded[0] : decoded;
}

function safeJson(value: unknown): unknown {
  return JSON.parse(
    JSON.stringify(value, (_, v) => (typeof v === "bigint" ? `${v}n` : v)),
  );
}

function errorText(value: unknown): string {
  const text = value instanceof Error ? value.message : String(value);
  return text.replace(/\s+/g, " ").slice(0, 500);
}

async function probeOne(key: Key, item: AbiItem, code: string) {
  const address = contracts[key];
  const selectorHex = selector(item);
  let encoded: { data: Hex; args: unknown[] };
  try {
    encoded = encodeArgs(item);
  } catch (error) {
    return {
      name: item.name,
      selector: selectorHex,
      mutability: item.stateMutability,
      status: "unsupported",
      inferredPresent: bytecodeHasSelector(code, selectorHex),
      error: `Cannot encode recovered ABI inputs: ${errorText(error)}`,
    };
  }

  const readOnly = item.stateMutability === "view" || item.stateMutability === "pure";
  const method = readOnly ? "eth_call" : "eth_estimateGas";
  try {
    const params = readOnly
      ? [{ from: DUMMY, to: address, data: encoded.data, value: "0x0" }, "latest"]
      : [{ from: DUMMY, to: address, data: encoded.data, value: "0x0" }];
    const raw = await rpc(method, params);
    let decoded: unknown = raw;
    if (readOnly) {
      try {
        decoded = decodeResult(item, String(raw));
      } catch {
        decoded = raw;
      }
    }
    return {
      name: item.name,
      selector: selectorHex,
      mutability: item.stateMutability,
      status: "ok",
      result: safeJson(decoded),
      raw: String(raw),
      inferredPresent: bytecodeHasSelector(code, selectorHex),
    };
  } catch (error) {
    const text = errorText(error);
    return {
      name: item.name,
      selector: selectorHex,
      mutability: item.stateMutability,
      status: "revert",
      revertReason: text,
      inferredPresent: bytecodeHasSelector(code, selectorHex),
    };
  }
}

async function main() {
  const chainId = Number.parseInt(String(await rpc("eth_chainId", [])), 16);
  const blockNumber = Number.parseInt(String(await rpc("eth_blockNumber", [])), 16);
  const report: Record<string, unknown> = {
    generatedAt: new Date().toISOString(),
    rpc: RPC,
    chainId,
    blockNumber,
    contracts: {},
  };
  let ok = 0;
  let reverted = 0;
  let unsupported = 0;
  let absent = 0;

  console.log(`Live probe · chain ${chainId} · block ${blockNumber}`);
  console.log("No transactions are broadcast. View calls + gas simulations only.\n");

  for (const [key, address] of Object.entries(contracts) as [Key, string][]) {
    const code = String(await rpc("eth_getCode", [address, "latest"])).toLowerCase();
    const items = abi(key).filter((item) => item.type === "function");
    const results: unknown[] = [];

    // Keep requests polite to public RPC; sequential calls also produce useful logs.
    for (const item of items) {
      const result = await probeOne(key, item, code);
      results.push(result);
      if (result.status === "ok") ok++;
      else if (result.status === "revert") reverted++;
      else unsupported++;
      if (result.inferredPresent === false) absent++;
    }
    (report.contracts as Record<string, unknown>)[key] = {
      address,
      codeBytes: Math.max(0, (code.length - 2) / 2),
      functions: results,
    };
    const ownOk = results.filter((r) => (r as { status: string }).status === "ok").length;
    const ownRevert = results.filter((r) => (r as { status: string }).status === "revert").length;
    const ownUnsupported = results.length - ownOk - ownRevert;
    console.log(
      `${key.padEnd(7)} ${address} · ${items.length} funcs · ok ${ownOk} · revert ${ownRevert} · unsupported ${ownUnsupported}`,
    );
  }

  const summary = {
    functions: ok + reverted + unsupported,
    ok,
    reverted,
    unsupported,
    selectorNotFoundInBytecode: absent,
    contracts: Object.keys(contracts).length,
  };
  report.summary = summary;
  const outDir = join(ROOT, "reverse-engineering");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "chain-probe-report.json"), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`\n${JSON.stringify(summary, null, 2)}`);
  console.log(`Report: reverse-engineering/chain-probe-report.json`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}

export { contracts, abi, rpc, selector, bytecodeHasSelector, encodeArgs, decodeResult };
