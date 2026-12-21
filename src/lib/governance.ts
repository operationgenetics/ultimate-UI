import type { Log } from "viem";
import type { ContractKey } from "./contracts";

/**
 * Topic-based governance decoder.
 *
 * Several DAOs' proposal/vote events are missing from the recovered ABI (or
 * have no recovered inputs), so `decodeLog` drops them. Each topic0 below was
 * identified at bytecode level: the proposalCount storage write (creation) or
 * the vote path was traced to its LOG opcode, and the PUSH32 topic read from
 * the runtime code (see reverse-engineering notes). Layouts are inferred from
 * the LOG arity and the emit order and are marked as such:
 *
 *   creation: topics[1] = proposal id, topics[2] = actor, rest in data
 *   vote:     topics[1] = proposal id, topics[2] = voter,
 *             data word 0 = direction/support, word 1 = weight
 *
 * These are inferences, not verified ABI entries; no governance log has ever
 * been emitted by these deployments, so nothing can be confirmed from real
 * logs yet. Topics are stored as 4-byte prefixes for robustness.
 */
type GovernanceSpec = {
  created?: string;
  voted?: string;
};

const SPECS: Partial<Record<ContractKey, GovernanceSpec>> = {
  bee: { created: "0xc5872a20" }, // verified: proposalCount slot write -> LOG3
  corral: { created: "0x5647290e" }, // named ProposalCreated in ABI
  grow: { created: "0x6c98a8c9", voted: "0x7c2de587" },
  iskon: { created: "0x6b04e3d1" }, // named ProposalCreated in ABI
  dac: { created: "0x81ec6a3c", voted: "0x7c2de587" }, // created verified
  forest: { created: "0x963980e3", voted: "0x72977ad8" },
  ant: { created: "0x4671ed81", voted: "0x77a255f4" }, // voted = VoteCast(uint256,address,bool,uint256,uint256)
};

export type GovernanceDecode =
  | {
      kind: "proposal";
      topic0: string;
      proposalId: string;
      proposer: string | null;
      args: Record<string, string | null>;
    }
  | {
      kind: "vote";
      topic0: string;
      proposalId: string;
      voter: string | null;
      support: string | null;
      weight: string | null;
      args: Record<string, string | null>;
    };

const topicAt = (log: Log, i: number): string | null => log.topics?.[i] ?? null;

const toBigInt = (hex: string | null): bigint | null => {
  if (!hex) return null;
  try {
    return BigInt(hex);
  } catch {
    return null;
  }
};

const toAddress = (hex: string | null): string | null =>
  hex && /^0x0{24}[0-9a-f]{40}$/i.test(hex) ? `0x${hex.slice(26)}` : null;

const toBool = (hex: string | null): boolean | null => {
  const n = toBigInt(hex);
  return n === null ? null : n !== 0n;
};

/** i-th 32-byte word of the log data as 0x-hex, or null. */
const wordAt = (log: Log, i: number): string | null => {
  const data = String(log.data ?? "0x");
  const start = 2 + i * 64;
  const word = data.slice(start, start + 64);
  return word.length === 64 ? `0x${word}` : null;
};

export function decodeGovernanceLog(log: Log, key: ContractKey): GovernanceDecode | null {
  const spec = SPECS[key];
  if (!spec) return null;
  const topic0 = (topicAt(log, 0) ?? "").toLowerCase();
  if (!topic0) return null;

  if (spec.created && topic0.startsWith(spec.created)) {
    const id = toBigInt(topicAt(log, 1)) ?? toBigInt(wordAt(log, 0));
    if (id === null) return null;
    const proposer = toAddress(topicAt(log, 2)) ?? toAddress(wordAt(log, 1));
    return {
      kind: "proposal",
      topic0,
      proposalId: id.toString(),
      proposer,
      args: { proposalId: id.toString(), proposer },
    };
  }

  if (spec.voted && topic0.startsWith(spec.voted)) {
    const id = toBigInt(topicAt(log, 1)) ?? toBigInt(wordAt(log, 0));
    if (id === null) return null;
    const voter = toAddress(topicAt(log, 2));
    const support = toBool(wordAt(log, 0)) ?? toBool(wordAt(log, 1));
    const weight = toBigInt(wordAt(log, 1))?.toString() ?? null;
    return {
      kind: "vote",
      topic0,
      proposalId: id.toString(),
      voter,
      support: support === null ? null : String(support),
      weight,
      args: { proposalId: id.toString(), voter, support: support === null ? null : String(support), weight },
    };
  }

  return null;
}
