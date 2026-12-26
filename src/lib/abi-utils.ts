import {
  decodeAbiParameters,
  decodeErrorResult,
  encodeAbiParameters,
  keccak256,
  stringToBytes,
  slice,
  type Abi,
  type AbiEvent,
  type AbiFunction,
  type AbiParameter,
  type Hex,
  type Log,
} from "viem";
import {
  antAbi,
  antSelectors,
  antTopics,
  artAbi,
  artSelectors,
  artTopics,
  beeAbi,
  beeSelectors,
  beeTopics,
  corralAbi,
  corralSelectors,
  corralTopics,
  dacAbi,
  dacSelectors,
  dacTopics,
  ecobrickAbi,
  ecobrickSelectors,
  ecobrickTopics,
  forestAbi,
  forestSelectors,
  forestTopics,
  growAbi,
  growSelectors,
  growTopics,
  hempAbi,
  hempSelectors,
  hempTopics,
  iskonAbi,
  iskonSelectors,
  iskonTopics,
  leylineAbi,
  leylineSelectors,
  leylineTopics,
  loanAbi,
  loanSelectors,
  loanTopics,
  mexicoAbi,
  mexicoSelectors,
  mexicoTopics,
  obsAbi,
  obsSelectors,
  obsTopics,
  posAbi,
  posSelectors,
  posTopics,
  vaultAbi,
  vaultSelectors,
  vaultTopics,
  waterAbi,
  waterSelectors,
  waterTopics,
  wotsAbi,
  wotsSelectors,
  wotsTopics,
} from "./abis";
import { CONTRACT_LIST, type ContractKey } from "./contracts";

/**
 * ABI glue for contracts recovered from bytecode.
 *
 * Heimdall leaves two kinds of placeholder names behind:
 *   functions  Unresolved_<selector>   (the name is NOT the real name, so the
 *                                      selector cannot be recomputed from it)
 *   events     Event_<topic0>
 *
 * Everything below routes around that: calls are encoded with the recorded
 * selector, results decoded with the recorded outputs, and logs decoded by
 * matching topic0 against the recorded topic map.
 */

interface ContractAbi {
  abi: Abi;
  selectors: Record<string, Hex>;
  topics: Record<string, Hex>;
}

const REGISTRY: Record<ContractKey, ContractAbi> = {
  obs: { abi: obsAbi as unknown as Abi, selectors: obsSelectors, topics: obsTopics },
  wots: { abi: wotsAbi as unknown as Abi, selectors: wotsSelectors, topics: wotsTopics },
  loan: { abi: loanAbi as unknown as Abi, selectors: loanSelectors, topics: loanTopics },
  bee: { abi: beeAbi as unknown as Abi, selectors: beeSelectors, topics: beeTopics },
  pos: { abi: posAbi as unknown as Abi, selectors: posSelectors, topics: posTopics },
  corral: { abi: corralAbi as unknown as Abi, selectors: corralSelectors, topics: corralTopics },
  grow: { abi: growAbi as unknown as Abi, selectors: growSelectors, topics: growTopics },
  iskon: { abi: iskonAbi as unknown as Abi, selectors: iskonSelectors, topics: iskonTopics },
  dac: { abi: dacAbi as unknown as Abi, selectors: dacSelectors, topics: dacTopics },
  forest: { abi: forestAbi as unknown as Abi, selectors: forestSelectors, topics: forestTopics },
  ant: { abi: antAbi as unknown as Abi, selectors: antSelectors, topics: antTopics },
  art: { abi: artAbi as unknown as Abi, selectors: artSelectors, topics: artTopics },
  water: { abi: waterAbi as unknown as Abi, selectors: waterSelectors, topics: waterTopics },
  ecobrick: { abi: ecobrickAbi as unknown as Abi, selectors: ecobrickSelectors, topics: ecobrickTopics },
  hemp: { abi: hempAbi as unknown as Abi, selectors: hempSelectors, topics: hempTopics },
  leyline: { abi: leylineAbi as unknown as Abi, selectors: leylineSelectors, topics: leylineTopics },
  mexico: { abi: mexicoAbi as unknown as Abi, selectors: mexicoSelectors, topics: mexicoTopics },
  vault: { abi: vaultAbi as unknown as Abi, selectors: vaultSelectors, topics: vaultTopics },
};

export const getContractAbi = (key: ContractKey): ContractAbi => REGISTRY[key];

export const isPlaceholderFn = (name: string) => /^Unresolved_[0-9a-f]{8}$/.test(name);
export const isPlaceholderEvent = (name: string) => /^Event_[0-9a-f]{64}$/.test(name);

/** The real 4-byte selector for a (possibly placeholder-named) function. */
export function functionSelector(key: ContractKey, functionName: string): Hex {
  const { abi, selectors } = REGISTRY[key];
  if (selectors[functionName]) return selectors[functionName];
  const fn = abi.find(
    (i): i is AbiFunction => i.type === "function" && i.name === functionName,
  );
  if (!fn) throw new Error(`Unknown function ${functionName} on ${key}`);
  return slice(keccak256(stringToBytes(`${fn.name}(${fn.inputs.map((i) => i.type).join(",")})`)), 0, 4);
}

export function getFunction(key: ContractKey, functionName: string): AbiFunction {
  const fn = REGISTRY[key].abi.find(
    (i): i is AbiFunction => i.type === "function" && i.name === functionName,
  );
  if (!fn) throw new Error(`Unknown function ${functionName} on ${key}`);
  return fn;
}

/** Encode calldata for any function, resolved name or placeholder alike. */
export function encodeCall(key: ContractKey, functionName: string, args: readonly unknown[] = []): Hex {
  const fn = getFunction(key, functionName);
  const selector = functionSelector(key, functionName);
  if (!fn.inputs.length) return selector;
  const encoded = encodeAbiParameters(fn.inputs as readonly AbiParameter[], args as unknown[]);
  return `${selector}${encoded.slice(2)}` as Hex;
}

/** Decode a call result (view/pure functions). */
export function decodeResult<T = unknown>(
  key: ContractKey,
  functionName: string,
  data: Hex,
): T {
  const fn = getFunction(key, functionName);
  if (!fn.outputs.length) return undefined as T;
  const values = decodeAbiParameters(fn.outputs as readonly AbiParameter[], data);
  return (fn.outputs.length === 1 ? values[0] : values) as T;
}

/**
 * Decode raw revert bytes against a contract's recovered ABI error table.
 * Returns a readable `ErrorName(arg, ...)` or undefined when the selector is
 * unknown (e.g. a standard `Error(string)` / `Panic(uint256)`).
 */
export function decodeContractError(key: ContractKey, data: Hex): string | undefined {
  const { abi } = REGISTRY[key];
  try {
    const decoded = decodeErrorResult({ abi, data });
    const args = (decoded.args ?? []).map((arg) => {
      if (typeof arg === "bigint") return arg.toString();
      if (Array.isArray(arg)) return `[${arg.map(String).join(", ")}]`;
      return String(arg);
    });
    return args.length ? `${decoded.errorName}(${args.join(", ")})` : decoded.errorName;
  } catch {
    return undefined;
  }
}

/** Walk a viem/wallet error cause chain looking for the raw revert bytes. */
export function revertDataOf(err: unknown): Hex | undefined {
  let cur: unknown = err;
  for (let depth = 0; depth < 8 && cur; depth++) {
    const node = cur as { data?: unknown; cause?: unknown };
    const data = node.data;
    if (typeof data === "string" && /^0x[0-9a-fA-F]{8,}$/.test(data)) return data as Hex;
    if (data && typeof data === "object") {
      const inner = (data as { data?: unknown }).data;
      if (typeof inner === "string" && /^0x[0-9a-fA-F]{8,}$/.test(inner)) return inner as Hex;
    }
    cur = node.cause;
  }
  return undefined;
}

/** topic0 -> event entry, built once per contract. */
const topicIndex = new Map<string, { key: ContractKey; event: AbiEvent; topic: Hex }>();
for (const key of Object.keys(REGISTRY) as ContractKey[]) {
  const { abi, topics } = REGISTRY[key];
  for (const item of abi) {
    if (item.type !== "event") continue;
    const ev = item as AbiEvent;
    const topic =
      topics[ev.name] ??
      slice(keccak256(stringToBytes(`${ev.name}(${ev.inputs.map((i) => i.type).join(",")})`)), 0, 32);
    topicIndex.set(`${key}:${topic}`, { key, event: ev, topic });
  }
}

export interface DecodedLog {
  contract: ContractKey;
  name: string;
  args: Record<string, unknown>;
  argsArray: unknown[];
  /** positional index -> name (for unnamed args) */
  topic0: Hex;
  transactionHash: Hex;
  blockNumber: bigint;
  logIndex: number;
  address: string;
}

/**
 * Decode one raw log against the ABI of the contract that EMITTED it.
 * Matching topic0 across all ABIs would misattribute events whose signatures
 * collide between deployments (e.g. VaultDeposit on bee and corral, Voted on
 * corral and iskon), so the log address selects the ABI first.
 */
const ADDRESS_TO_KEY = new Map<string, ContractKey>(
  CONTRACT_LIST.map((c) => [c.address.toLowerCase(), c.key]),
);

export function decodeLog(log: Log): DecodedLog | null {
  const topic0 = log.topics[0];
  if (!topic0) return null;
  const key = ADDRESS_TO_KEY.get(log.address.toLowerCase());
  if (!key) return null;
  const hit = topicIndex.get(`${key}:${topic0}`);
  if (!hit) return null;
  const { event } = hit;
  try {
    const argsArray: unknown[] = [];
    const args: Record<string, unknown> = {};
    let topicIdx = 1;
    let unnamed = 0;
    for (const input of event.inputs) {
      const value = input.indexed
        ? decodeAbiParameters([input as AbiParameter], log.topics[topicIdx++] as Hex)[0]
        : undefined;
      argsArray.push(value);
      const name = input.name || `arg${unnamed++}`;
      if (input.indexed) args[name] = value;
    }
    if (event.inputs.some((i) => !i.indexed)) {
      const dataInputs = event.inputs.filter((i) => !i.indexed);
      if (log.data && log.data !== "0x") {
        const decoded = decodeAbiParameters(dataInputs as readonly AbiParameter[], log.data);
        let di = 0;
        let un = 0;
        for (const input of event.inputs) {
          if (input.indexed) continue;
          const name = input.name || `arg${un++}`;
          args[name] = decoded[di];
          const pos = event.inputs.indexOf(input);
          argsArray[pos] = decoded[di];
          di++;
        }
      }
    }
    return {
      contract: key,
      name: event.name,
      args,
      argsArray,
      topic0,
      transactionHash: log.transactionHash!,
      blockNumber: log.blockNumber!,
      logIndex: log.logIndex!,
      address: log.address,
    };
  } catch {
    // Malformed log for a known topic — skip it rather than stalling the sync.
    return null;
  }
}

/** topic0 -> list of {contract,eventName} for every ABI we ship. */
export function eventCatalogue(): Array<{ topic: Hex; contract: ContractKey; name: string; inputs: readonly AbiParameter[] }> {
  const out: Array<{ topic: Hex; contract: ContractKey; name: string; inputs: readonly AbiParameter[] }> = [];
  for (const [mapKey, hit] of topicIndex) {
    const contract = mapKey.split(":")[0] as ContractKey;
    out.push({ topic: hit.topic, contract, name: hit.event.name, inputs: hit.event.inputs as readonly AbiParameter[] });
  }
  return out;
}

/** keccak of an arbitrary string — handy for hashing proposal descriptions etc. */
export const hashString = (s: string) => keccak256(stringToBytes(s));
