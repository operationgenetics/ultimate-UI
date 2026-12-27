"use client";

/**
 * Optional raw-getter reader for selectors verified directly against Arbitrum
 * One bytecode when an ABI omits or renames a getter. The spec DAO ABI exposes
 * every getter under its real name, so the registry below is currently empty.
 */
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { decodeAbiParameters, toFunctionSelector, type Hex } from "viem";
import { CONTRACTS, type ContractKey } from "./contracts";
import { isReadCallError, useReadMany, type ReadCallError, type ReadManyOptions } from "./hooks";

export interface VerifiedGetter {
  contract: ContractKey;
  signature: string;
  output: readonly ("uint256" | "bool")[];
}

export const VERIFIED_GETTERS: Record<string, VerifiedGetter> = {
  // The new spec DAO ABI (AntarcticICE) exposes every getter under its real
  // name, so no raw-selector fallbacks are needed. The mechanism is kept for
  // future contracts whose recovered ABI names diverge from the bytecode.
};

export const verifiedSelector = (name: string): Hex =>
  toFunctionSelector(VERIFIED_GETTERS[name].signature);

export const decodeVerified = (name: string, data: Hex): unknown => {
  const { output } = VERIFIED_GETTERS[name];
  if (!data || data === "0x") return undefined;
  return decodeAbiParameters(output.map((type) => ({ type })), data)[0];
};

/** Read several verified raw getters in parallel, isolating individual failures. */
export function useVerifiedReadMany(
  names: string[],
  options: Partial<UseQueryOptions<Record<string, unknown>>> & { allowFailure?: boolean } = {},
) {
  const client = usePublicClient();
  const { allowFailure = true, ...queryOptions } = options;
  const key = names.join(",");
  return useQuery<Record<string, unknown>>({
    queryKey: ["verifiedReadMany", key, allowFailure ? "settled" : "strict"],
    enabled: !!client && names.length > 0,
    queryFn: async () => {
      const out: Record<string, unknown> = {};
      const failures: string[] = [];
      await Promise.all(
        names.map(async (name) => {
          const spec = VERIFIED_GETTERS[name];
          try {
            const res = await client!.call({
              to: CONTRACTS[spec.contract].address,
              data: verifiedSelector(name),
            });
            out[name] = res.data ? decodeVerified(name, res.data as Hex) : undefined;
          } catch (e) {
            const reason = (e as Error)?.message?.split("\n")[0] ?? String(e);
            if (allowFailure) out[name] = { __error: reason } satisfies ReadCallError;
            else failures.push(`${name}: ${reason}`);
          }
        }),
      );
      if (failures.length) throw new Error(`Verified read failed — ${failures.join("; ")}`);
      return out;
    },
    ...queryOptions,
  });
}

export type MetricCall =
  | { fn: string; args?: readonly unknown[]; label?: string }
  | { verified: string; label?: string };

const metricKey = (c: MetricCall) => ("fn" in c ? c.fn : c.verified);
/**
 * Key under which a metric's decoded value is stored in `useDaoMetrics().data`.
 * Consumers keep their own human-readable display labels; value lookup must use
 * this exact key (explicit label when provided, otherwise the ABI/raw getter name).
 */
export const metricDataKey = (c: MetricCall) => c.label ?? metricKey(c);

/**
 * Unified reader for a card's metrics: dispatches ABI functions through
 * useReadMany and bytecode-verified raw getters through useVerifiedReadMany,
 * returning a single record keyed by the call's label.
 */
export function useDaoMetrics(
  contract: ContractKey,
  calls: MetricCall[],
  options: ReadManyOptions = {},
) {
  const abiCalls = calls.filter((c): c is { fn: string; args?: readonly unknown[]; label?: string } => "fn" in c);
  const verifiedNames = calls
    .filter((c): c is { verified: string; label?: string } => "verified" in c)
    .map((c) => c.verified);
  const abi = useReadMany(contract, abiCalls.map(({ fn, args }) => ({ fn, args })), {
    allowFailure: true,
    ...options,
  });
  const verified = useVerifiedReadMany(verifiedNames, {
    allowFailure: true,
    ...options,
  });

  const data: Record<string, unknown> = {};
  for (const c of calls) {
    const key = metricKey(c);
    data[metricDataKey(c)] = "fn" in c ? abi.data?.[key] : verified.data?.[key];
  }
  return {
    data,
    isLoading: (abiCalls.length > 0 && abi.isLoading) || (verifiedNames.length > 0 && verified.isLoading),
    error: abi.error ?? verified.error,
    refetch: () => {
      void abi.refetch();
      void verified.refetch();
    },
    hasUnavailable: calls.some((c) => isReadCallError(data[metricDataKey(c)])),
  };
}
