"use client";

/** Last-resort boundary for errors in the root layout itself. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ background: "#0a0f0d", color: "#e7efe9", fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ maxWidth: 480, padding: 24, textAlign: "center" }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Ultimate UI hit an unexpected error</h2>
          <p style={{ fontSize: 14, opacity: 0.7, lineHeight: 1.6 }}>
            Reload to recover. No transaction is ever sent without your wallet confirmation.
          </p>
          {error.digest && <p style={{ fontSize: 12, opacity: 0.5 }}>digest: {error.digest}</p>}
          <button
            onClick={reset}
            style={{ marginTop: 16, padding: "10px 18px", borderRadius: 12, border: "1px solid #34d39955", background: "#34d39922", color: "#6ee7b7", cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
