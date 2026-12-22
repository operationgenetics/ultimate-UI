"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { shortAddr } from "@/lib/format";
import { explorerAddress } from "@/lib/contracts";

export function PageHeader({
  title,
  subtitle,
  right,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink-50 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-400">{subtitle}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2">{right}</div>}
    </div>
  );
}

export function Card({
  children,
  className = "",
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div className={`panel p-5 ${hover ? "panel-hover" : ""} ${className}`}>{children}</div>
  );
}

export function Stat({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value?: ReactNode;
  sub?: ReactNode;
  tone?: "ok" | "warn" | "bad" | "violet";
}) {
  const toneClass =
    tone === "ok"
      ? "text-emerald-glow"
      : tone === "warn"
        ? "text-amber-glow"
        : tone === "bad"
          ? "text-red-400"
          : tone === "violet"
            ? "text-violet-glow"
            : "text-ink-50";
  return (
    <div className="panel p-4">
      <div className="label">{label}</div>
      <div className={`stat-value mt-2 ${toneClass}`}>
        {value === undefined ? <span className="skeleton inline-block h-7 w-24 align-middle" /> : value}
      </div>
      {sub && <div className="mt-1.5 text-xs text-ink-400">{sub}</div>}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="label">{label}</span>
        {hint && <span className="text-[11px] text-ink-400">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

export function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-ink-800/80 py-2 last:border-0">
      <span className="text-sm text-ink-400">{k}</span>
      <span className="mono text-right text-sm text-ink-50">{v}</span>
    </div>
  );
}

export function AddressLink({ address, length = 4 }: { address: string; length?: number }) {
  if (!address) return <span>—</span>;
  return (
    <a
      href={explorerAddress(address)}
      target="_blank"
      rel="noreferrer"
      className="mono text-emerald-300 underline decoration-emerald-500/30 underline-offset-2 hover:decoration-emerald-400"
      title={address}
    >
      {shortAddr(address, length)}
    </a>
  );
}

export function Empty({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-ink-700 bg-ink-900/40 px-6 py-10 text-center">
      <div className="text-sm text-ink-400">{text}</div>
      {action}
    </div>
  );
}

export function Loading({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-14 w-full" />
      ))}
    </div>
  );
}

/** Result banner for write actions: pending / success / revert reason. */
export function ActionBanner({
  isPending,
  isConfirming,
  isSuccess,
  hash,
  error,
  onReset,
  successText = "Transaction confirmed",
}: {
  isPending?: boolean;
  isConfirming?: boolean;
  isSuccess?: boolean;
  hash?: string;
  error?: string;
  onReset?: () => void;
  successText?: string;
}) {
  if (!isPending && !isConfirming && !hash && !error) return null;
  return (
    <div
      role={error ? "alert" : "status"}
      aria-live="polite"
      className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
        error
          ? "border-red-500/40 bg-red-500/10 text-red-200"
          : isPending || isConfirming
            ? "border-amber-500/40 bg-amber-500/10 text-amber-100"
            : "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {error && <span className="font-semibold">Failed:</span>}
        {isPending && <span className="font-semibold">Confirm in your wallet…</span>}
        {isConfirming && <span className="font-semibold">Waiting for confirmation…</span>}
        {hash && !isPending && !isConfirming && !error && isSuccess && (
          <span className="font-semibold">{successText}</span>
        )}
        {hash && !isPending && !isConfirming && !error && !isSuccess && (
          <span className="font-semibold">Submitted — confirmation not verified yet.</span>
        )}
        {hash && (
          <a
            href={`https://arbiscan.io/tx/${hash}`}
            target="_blank"
            rel="noreferrer"
            className="mono underline decoration-dotted"
          >
            {shortAddr(hash, 6)}
          </a>
        )}
        {onReset && (
          <button onClick={onReset} className="ml-auto text-xs underline opacity-70 hover:opacity-100">
            dismiss
          </button>
        )}
      </div>
      {error && <div className="mono mt-1 break-words text-xs opacity-90">{error}</div>}
    </div>
  );
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 rounded-xl border border-ink-700 bg-ink-900/60 p-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
            active === t.id
              ? "bg-ink-700 text-ink-50 shadow-[0_1px_0_rgb(255_255_255/0.05)_inset]"
              : "text-ink-400 hover:text-ink-200"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold tracking-tight text-ink-100">{children}</h2>
      {right}
    </div>
  );
}

export function LinkPill({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="chip transition hover:border-emerald-500/50 hover:text-emerald-300"
    >
      {children} →
    </Link>
  );
}
