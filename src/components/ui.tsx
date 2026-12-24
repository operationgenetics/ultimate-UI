"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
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

/** True when the subtree contains a real form control (input/select/textarea). */
function containsFormControl(node: ReactNode): boolean {
  let found = false;
  Children.forEach(node, (child) => {
    if (found || !isValidElement(child)) return;
    if (
      typeof child.type === "string" &&
      (child.type === "input" || child.type === "select" || child.type === "textarea")
    ) {
      found = true;
      return;
    }
    const props = child.props as { children?: ReactNode };
    if (props.children !== undefined) found = containsFormControl(props.children);
  });
  return found;
}

/**
 * Labelled form field. Wraps a single control in <label>; when children are a
 * group of buttons (asset pickers, quick recipients) it renders <fieldset>
 * + <legend> instead, so the caption never becomes a button's label.
 */
export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  // Wire the hint to a single control via aria-describedby so screen readers
  // announce it with the field (group children keep the fieldset/legend path).
  const hintId = useId();
  const hintNode = hint ? (
    <span id={hintId} className="text-xs text-ink-400">
      {hint}
    </span>
  ) : null;
  const heading = (
    <>
      <span className="label">{label}</span>
      {hintNode}
    </>
  );
  if (containsFormControl(children)) {
    const control =
      hint && isValidElement(children)
        ? cloneElement(children as React.ReactElement<Record<string, unknown>>, {
            "aria-describedby": hintId,
          })
        : children;
    return (
      <label className="block">
        <span className="mb-1.5 flex items-baseline justify-between gap-2">{heading}</span>
        {control}
      </label>
    );
  }
  return (
    <fieldset className="m-0 block min-w-0 border-0 p-0">
      <legend className="mb-1.5 w-full p-0">
        <span className="flex items-baseline justify-between gap-2">{heading}</span>
      </legend>
      {children}
    </fieldset>
  );
}

export function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-ink-800/80 py-2 last:border-0">
      <span className="min-w-0 shrink-0 text-sm text-ink-400">{k}</span>
      <span className="mono min-w-0 break-all text-right text-sm text-ink-50">{v}</span>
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

export function Empty({ text, action }: { text: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-ink-700 bg-ink-900/40 px-6 py-10 text-center">
      <div className="text-sm text-ink-400">{text}</div>
      {action}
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
          <button
            onClick={onReset}
            className="ml-auto inline-flex min-h-11 min-w-11 items-center justify-center text-xs underline opacity-70 hover:opacity-100"
          >
            dismiss
          </button>
        )}
      </div>
      {error && <div className="mono mt-1 break-words text-xs opacity-90">{error}</div>}
    </div>
  );
}

/**
 * ARIA tab list with roving tabindex and arrow/Home/End navigation.
 * `id` namespaces the generated tab/panel ids; pass the same value to
 * <TabPanel> when the panel markup lives outside <Tabs>.
 */
export function Tabs({
  tabs,
  active,
  onChange,
  label = "Sections",
  id = "tabs",
  children,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
  /** Accessible name for the tab list. */
  label?: string;
  /** Namespace for tab/panel ids (default "tabs"). */
  id?: string;
  /** Optional panel content rendered directly below the tab list. */
  children?: ReactNode;
}) {
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = tabs.findIndex((t) => t.id === active);
    if (index < 0 || tabs.length === 0) return;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    const nextId = tabs[next].id;
    onChange(nextId);
    refs.current.get(nextId)?.focus();
  };
  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        aria-orientation="horizontal"
        className="flex flex-wrap gap-1 rounded-xl border border-ink-700 bg-ink-900/60 p-1"
      >
        {tabs.map((t) => {
          const selected = active === t.id;
          return (
            <button
              key={t.id}
              ref={(el) => {
                if (el) refs.current.set(t.id, el);
                else refs.current.delete(t.id);
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${t.id}`}
              aria-selected={selected}
              // Only the active tab has a rendered panel (TabPanel unmounts the
              // rest), so only it may reference one. Panels placed outside
              // <Tabs> have no element here to point at.
              aria-controls={children !== undefined && selected ? `${id}-panel-${t.id}` : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(t.id)}
              onKeyDown={onKeyDown}
              className={`flex min-h-10 items-center rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                selected
                  ? "bg-ink-700 text-ink-50 shadow-[0_1px_0_rgb(255_255_255/0.05)_inset]"
                  : "text-ink-400 hover:text-ink-200"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      {children !== undefined && (
        <TabPanel id={id} tabId={active} active={active}>
          {children}
        </TabPanel>
      )}
    </>
  );
}

/** Panel counterpart of <Tabs>: role="tabpanel" wired to its tab by id. */
export function TabPanel({
  id = "tabs",
  tabId,
  active,
  children,
  className = "",
}: {
  id?: string;
  tabId: string;
  active: string;
  children: ReactNode;
  className?: string;
}) {
  if (active !== tabId) return null;
  return (
    <div
      role="tabpanel"
      id={`${id}-panel-${tabId}`}
      aria-labelledby={`${id}-tab-${tabId}`}
      tabIndex={0}
      className={className}
    >
      {children}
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
