"use client";

import { useQuery } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { getSitePointerAddress, SITE_POINTER_ABI } from "@/lib/site-pointer";
import { Card, SectionTitle } from "@/components/ui";

/** Reads the on-chain siteUrl of the SitePointer contract (if configured). */
export function SitePointerCard() {
  const address = getSitePointerAddress();
  const client = usePublicClient();

  const { data, error, isPending } = useQuery({
    queryKey: ["sitePointer", address],
    enabled: !!client && !!address,
    queryFn: async () => {
      if (!client || !address) throw new Error("no client/address");
      return client.readContract({ address, abi: SITE_POINTER_ABI, functionName: "siteUrl" });
    },
  });

  if (!address) return null;

  return (
    <Card>
      <SectionTitle right={<span className="chip">Arbitrum One</span>}>Decentralized site pointer</SectionTitle>
      <p className="text-sm text-ink-400">
        The canonical site URL, also readable on-chain at this contract address.
      </p>
      {isPending ? (
        <p className="mt-2 text-sm text-ink-500">Reading siteUrl from Arbitrum…</p>
      ) : error ? (
        <p className="mt-2 break-words text-sm text-red-300">Could not read siteUrl: {error.message}</p>
      ) : data ? (
        <p className="mt-2 break-all text-sm text-emerald-300">{data || "(empty)"}</p>
      ) : (
        <p className="mt-2 text-sm text-ink-500">siteUrl not set yet.</p>
      )}
      <p className="mt-2 text-xs text-ink-500 mono break-all">{address}</p>
    </Card>
  );
}
