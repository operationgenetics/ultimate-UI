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
  obs: "0x0EBa7906FbEF9cba9B18A25e407A004A7dd9eAc8",
  wots: "0x13C5E242e0dE4edB17Eba6eB466Fb8Cda6440c92",
  loan: "0x1c8E59AE1a511345955Ef1E789d1Ffb726Ef4745",
  bee: "0x8Ba629324dc888F0Ace5767fAE36C87e1F710a93",
  pos: "0x54761ec912927b39b5935d4cda75265c23876e5b",
  corral: "0xfb2822b86707ed4d4d50c9b5507e78f037bd528c",
  grow: "0xD8F809e73c0D65894CE5ca64Cea871dC8E9608e6",
  iskon: "0x065daAC1da822B884B2B96BBD92b6C8e23A0Db3e",
  dac: "0xb5FC8408ff9b2FAFb249D39C4c198d4C906F0DEC",
  forest: "0x705e75701a014e23e43f4349D50497f4d78901df",
  ant: "0x97dc000EBCaE35C840a5B69DDD255286Ced0a7AE",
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
  if (type.startsWith("tuple")) return [];
  if (/^(u?int)\d*$/.test(type)) return 0n;
  return 0n;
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
      inferredPresent: code.includes(selectorHex.slice(2).toLowerCase()),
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
      inferredPresent: code.includes(selectorHex.slice(2).toLowerCase()),
    };
  } catch (error) {
    const text = errorText(error);
    return {
      name: item.name,
      selector: selectorHex,
      mutability: item.stateMutability,
      status: "revert",
      revertReason: text,
      inferredPresent: code.includes(selectorHex.slice(2).toLowerCase()),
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

export { contracts, abi, rpc, selector, encodeArgs, decodeResult };
