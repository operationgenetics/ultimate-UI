"use client";

import { useCallback, useEffect, useState } from "react";
import { useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";
import {
  useAccount,
  usePublicClient,
  useSendTransaction,
  useWaitForTransactionReceipt,
} from "wagmi";
import type { Address, Hex } from "viem";
import { decodeContractError, decodeResult, encodeCall, revertDataOf } from "./abi-utils";
import { CHAIN_ID, CONTRACTS, type ContractKey } from "./contracts";

type Args = readonly unknown[];
const keyOf = (v: unknown): string =>
  JSON.stringify(v, (_, x) => (typeof x === "bigint" ? x.toString() : x));

/**
 * Read any view/pure function — including the ones whose real name is unknown
 * (placeholders), because encoding goes through encodeCall() which uses the
 * recorded 4-byte selector.
 */
export function useRead<T = unknown>(
  contract: ContractKey,
  fn: string,
  args: Args = [],
  options: Partial<UseQueryOptions<T>> = {},
) {
  const client = usePublicClient();
  const to = CONTRACTS[contract].address;

  return useQuery<T>({
    queryKey: ["read", contract, fn, keyOf(args)],
    enabled: !!client,
    queryFn: async () => {
      const res = await client!.call({ to, data: encodeCall(contract, fn, args) });
      // TanStack Query v5 rejects undefined data; null means "no return words".
      if (!res.data) return null as T;
      return decodeResult<T>(contract, fn, res.data as Hex);
    },
    ...options,
  });
}

/**
 * Placeholder stored for a call that reverted when useReadMany runs with
 * allowFailure. Callers can render it as "unavailable" and keep the values of
 * the calls that succeeded.
 */
export interface ReadCallError {
  __error: string;
}

export const isReadCallError = (value: unknown): value is ReadCallError =>
  typeof value === "object" && value !== null && "__error" in value;

export interface ReadManyOptions extends Partial<UseQueryOptions<Record<string, unknown>>> {
  /**
   * Keep the successful calls of a bundle when a sibling call reverts: the
   * failed entries become { __error } instead of failing the whole query.
   * Defaults to false (any failure rejects the query, as before).
   */
  allowFailure?: boolean;
}

/** Read several functions of one contract in parallel; returns a record keyed by fn name. */
export function useReadMany<T extends Record<string, unknown>>(
  contract: ContractKey,
  calls: { fn: string; args?: Args }[],
  options: ReadManyOptions = {},
) {
  const client = usePublicClient();
  const to = CONTRACTS[contract].address;
  const specs = calls.map((c) => `${c.fn}#${keyOf(c.args ?? [])}`);
  const { allowFailure = false, ...queryOptions } = options;

  return useQuery<Record<string, unknown>>({
    // The failure mode changes the shape of the cached value, so it is part of
    // the key: a strict reader must never receive an allowFailure result.
    queryKey: ["readMany", contract, allowFailure ? "settled" : "strict", ...specs],
    enabled: !!client,
    queryFn: async () => {
      const out: Record<string, unknown> = {};
      const failures: string[] = [];
      await Promise.all(
        calls.map(async (c) => {
          try {
            const res = await client!.call({ to, data: encodeCall(contract, c.fn, c.args ?? []) });
            // Empty return words stay undefined: "no value" is not an error.
            out[c.fn] = res.data
              ? decodeResult(contract, c.fn, res.data as Hex)
              : undefined;
          } catch (callError) {
            const reason = extractRevert(
              (callError as Error)?.message ?? String(callError),
            );
            if (allowFailure) {
              // Isolate the failure to this metric; siblings keep their value.
              out[c.fn] = { __error: reason } satisfies ReadCallError;
            } else {
              // Swallowing this left useQuery.error unset, so every error banner
              // was dead and a failed read looked like empty data. Collect and
              // throw instead: callers can finally tell failure from "no value".
              failures.push(`${c.fn}: ${reason}`);
            }
          }
        }),
      );
      if (failures.length > 0) {
        throw new Error(`Contract read failed — ${failures.join("; ")}`);
      }
      return out as T;
    },
    ...queryOptions,
  });
}

export interface ActionInput {
  contract: ContractKey;
  fn: string;
  args?: Args;
  /** wei value for payable functions */
  value?: bigint;
  /** Optional raw target/calldata for external tokens or a custom selector. */
  to?: Address;
  data?: Hex;
}

export interface ActionState {
  write: (input: ActionInput) => Promise<Hex | undefined>;
  hash?: Hex;
  isPending: boolean;
  isSuccess: boolean;
  isConfirming: boolean;
  error?: string;
  /** decoded revert reason from the simulation, when available */
  revertReason?: string;
  reset: () => void;
}

/**
 * Send a transaction to any function. Simulates first (so we surface the real
 * revert reason to the user), then sends and waits for the receipt.
 */
export function useAction(): ActionState {
  const client = usePublicClient();
  // The wallet's ACTUAL chain. useChainId() mirrors config.state.chainId, which
  // stays at the configured chain (42161) when the wallet is on a chain that is
  // not in config.chains (only Arbitrum is), so a guard on it could never fire.
  const { address, chainId, isConnected } = useAccount();
  const { sendTransactionAsync } = useSendTransaction();
  const queryClient = useQueryClient();
  const [hash, setHash] = useState<Hex | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [isPending, setPending] = useState(false);

  const {
    data: receipt,
    isLoading: isConfirming,
    error: receiptQueryError,
  } = useWaitForTransactionReceipt({
    hash,
    query: { enabled: !!hash },
  });

  // Once a transaction is mined successfully, refresh every active read so
  // balances, allowances and vault state reflect the new on-chain state.
  useEffect(() => {
    if (receipt?.status === "success") {
      void queryClient.invalidateQueries();
    }
  }, [receipt?.status, queryClient]);

  const write = useCallback(
    async (input: ActionInput) => {
      setError(undefined);
      setHash(undefined);
      setPending(true);
      try {
        // Encoding can throw (bad checksum, overflow, unknown fn) - inside the
        // try so the message reaches the banner instead of a silent no-op.
        const to = input.to ?? CONTRACTS[input.contract].address;
        const data = input.data ?? encodeCall(input.contract, input.fn, input.args ?? []);
        const value = input.value ?? 0n;
        if (!isConnected || !address) throw new Error("Connect a wallet first.");
        if (chainId !== CHAIN_ID) {
          throw new Error(`Wrong network: switch your wallet to Arbitrum One (${CHAIN_ID}) before sending.`);
        }
        // 1. simulate — gives us the exact revert reason if the call would fail
        await client!.estimateGas({
          account: address,
          to,
          data,
          value: value > 0n ? value : undefined,
        });
        // 2. send. chainId only selects the Arbitrum client: wagmi 2 calls
        //    getConnectorClient with assertChainId:false and does NOT switch the
        //    wallet, so the guard above is what keeps the tx off the wrong chain.
        const tx = await sendTransactionAsync({
          account: address,
          to,
          data,
          chainId: CHAIN_ID,
          value: value > 0n ? value : undefined,
        });
        setHash(tx);
        return tx;
      } catch (e) {
        const msg = (e as Error)?.message ?? String(e);
        // Simulated custom errors carry raw revert bytes on the RPC error
        // cause; decode them against the contract ABI so users see e.g.
        // `InsufficientLP(0, 100000000000000000000)` instead of a hex blob.
        const raw = revertDataOf(e);
        const decoded = raw ? decodeContractError(input.contract, raw) : undefined;
        setError(decoded ?? extractRevert(msg));
        return undefined;
      } finally {
        setPending(false);
      }
    },
    [address, chainId, client, isConnected, sendTransactionAsync],
  );

  const reset = useCallback(() => {
    setHash(undefined);
    setError(undefined);
  }, []);

  // A mined receipt can still be a REVERT, and the receipt wait itself can
  // fail (viem stops polling after 180s) — neither may leave the button
  // re-enabled with no explanation.
  const receiptError =
    receipt?.status === "reverted"
      ? "Transaction reverted on-chain."
      : receiptQueryError
        ? `Transaction confirmation failed: ${extractRevert(
            (receiptQueryError as Error)?.message ?? String(receiptQueryError),
          )}`
        : undefined;

  return {
    write,
    hash,
    // While the receipt is pending, treat the action as still in flight so
    // write buttons cannot fire a second transaction.
    isPending: isPending || isConfirming,
    isSuccess: receipt?.status === "success",
    isConfirming,
    error: error ?? receiptError,
    revertReason: error ?? receiptError,
    reset,
  };
}

/** Pull a human-readable revert reason out of a viem/wallet error string. */
export function extractRevert(msg: string): string {
  const patterns = [
    /reverted with reason string '([^']+)'/,
    /"message":"execution reverted:?\s*([^"]+)"/,
    /execution reverted: ([^(\n]+)/,
    /User rejected the request/,
    /User denied transaction/i,
    /chain mismatch/i,
    /does not exist/i,
  ];
  for (const p of patterns) {
    const m = msg.match(p);
    if (m) return (m[1] ?? m[0]).trim();
  }
  return msg.split("\n")[0].slice(0, 240);
}
