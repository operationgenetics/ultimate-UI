"use client";

import Image from "next/image";
import Link from "next/link";
import { LP_IMAGE_URL, OBS_IMAGE_URL } from "@/lib/contracts";

const cn = (...parts: Array<string | undefined>) => parts.filter(Boolean).join(" ");

/**
 * OBS (token) and DAC LP artwork, joined everywhere the two rails meet:
 * home snapshot, DAO cards/consoles, LP dashboard and the loan market.
 * Artwork lives on IPFS (see contracts.ts CIDs); `unoptimized` keeps the
 * static IPFS/ENS export working without an image-optimization server.
 */
export function ObsTokenImage({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-full border border-emerald-400/40 bg-emerald-400/10",
        className,
      )}
      style={{ width: size, height: size }}
      title="OBS token"
    >
      <Image
        src={OBS_IMAGE_URL}
        alt="OBS token artwork"
        fill
        sizes={`${size}px`}
        className="object-cover"
        unoptimized
      />
    </span>
  );
}

export function LpTokenImage({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-full border border-fuchsia-300/40 bg-fuchsia-300/10",
        className,
      )}
      style={{ width: size, height: size }}
      title="DAC LP token"
    >
      <Image
        src={LP_IMAGE_URL}
        alt="DAC LP token artwork"
        fill
        sizes={`${size}px`}
        className="object-cover"
        unoptimized
      />
    </span>
  );
}

/** The joined OBS + LP pair: OBS (emerald) behind-left, LP (fuchsia) front-right. */
export function TokenPair({
  size = 40,
  className,
  linked = false,
}: {
  size?: number;
  className?: string;
  /** wrap in links to /token and /lp */
  linked?: boolean;
}) {
  const overlap = Math.round(size * 0.55);
  const pair = (
    <span className={cn("relative inline-flex shrink-0 items-center", className)} style={{ width: size + overlap, height: size }}>
      <ObsTokenImage size={size} className="relative z-0 shadow-[0_0_0_3px_rgba(9,12,10,0.9)]" />
      <span className="relative z-10 -ml-[45%]">
        <LpTokenImage size={size} className="shadow-[0_0_0_3px_rgba(9,12,10,0.9)]" />
      </span>
    </span>
  );
  if (!linked) return pair;
  return (
    <span className="inline-flex items-center gap-2">
      <Link href="/token" aria-label="OBS token terminal" title="OBS token terminal" className="flex min-h-10 min-w-10 items-center justify-center transition hover:scale-105">
        <ObsTokenImage size={size} />
      </Link>
      <Link href="/lp" aria-label="DAC LP dashboard" title="DAC LP dashboard" className="flex min-h-10 min-w-10 items-center justify-center transition hover:scale-105">
        <LpTokenImage size={size} />
      </Link>
    </span>
  );
}
