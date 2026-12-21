"use client";

/** Route-level safety net: a render/read failure must not blank the whole app. */
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="panel mx-auto mt-10 max-w-xl p-6 text-center">
      <h2 className="text-lg font-semibold text-ink-50">Something went wrong</h2>
      <p className="mt-2 text-sm leading-6 text-ink-400">
        A live read or render failed. Your wallet and funds are unaffected — no
        transaction is sent without an explicit confirmation.
      </p>
      {error.digest && <p className="mono mt-2 text-xs text-ink-500">digest: {error.digest}</p>}
      <button className="btn btn-primary mt-4" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
