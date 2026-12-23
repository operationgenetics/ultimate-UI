"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** Renders `value` as an inline SVG QR code (client-side, no network). */
export function QrCode({ value, size = 220 }: { value: string; size?: number }) {
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(value, {
      type: "svg",
      margin: 1,
      width: size,
      errorCorrectionLevel: "M",
      color: { dark: "#04120c", light: "#ffffff" },
    })
      .then((out) => {
        if (cancelled) return;
        setSvg(out);
        setError("");
      })
      .catch((e: Error) => {
        // A failed generation used to leave an empty white box: say what
        // happened and offer a retry instead.
        if (cancelled) return;
        setSvg("");
        setError(e.message || "QR generation failed.");
      });
    return () => {
      cancelled = true;
    };
  }, [value, size, attempt]);

  if (!value) return null;
  if (error) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-xs leading-5 text-red-200"
        style={{ width: size, minHeight: size }}
      >
        <div>Could not render the QR code: {error}</div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setError("");
            setAttempt((a) => a + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  }
  // The generated SVG is rendered as an <img> data: URL instead of injected
  // markup, so no HTML/script from the QR payload can ever be interpreted.
  const src = svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : "";
  return (
    <div
      className="overflow-hidden rounded-xl bg-white p-2"
      style={{ width: size, height: size }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- data: URL SVG cannot go through next/image
        <img src={src} alt="QR code" className="h-full w-full" />
      ) : null}
    </div>
  );
}
