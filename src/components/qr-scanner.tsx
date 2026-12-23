"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

/**
 * Camera QR scanner. Requests the back camera, decodes frames with jsQR and
 * calls onResult once. Stops the camera on unmount/close. Requires a secure
 * context (https or localhost) and camera permission.
 */
export function QrScanner({ onResult, onClose }: { onResult: (text: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onResultRef = useRef(onResult);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    let stream: MediaStream | undefined;
    let raf = 0;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      // Without a 2D context every frame would decode nothing forever: fail
      // loudly with a retry instead of looping the camera silently.
      queueMicrotask(() =>
        setError("Canvas 2D is not available in this browser, so the QR frames cannot be decoded."),
      );
      return;
    }

    const tick = () => {
      if (stopped) return;
      const video = videoRef.current;
      if (video && ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(frame.data, frame.width, frame.height, {
          inversionAttempts: "dontInvert",
        });
        if (code?.data) {
          onResultRef.current(code.data);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    if (!navigator.mediaDevices?.getUserMedia) {
      // Deferred: setState directly in an effect body would trigger a
      // cascading render (react-hooks/set-state-in-effect).
      queueMicrotask(() =>
        setError("Camera is not available in this browser (needs https or localhost)."),
      );
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      // Some mobile browsers reject the environment constraint outright;
      // fall back to any available camera rather than failing the scan.
      .catch(() => navigator.mediaDevices.getUserMedia({ video: true, audio: false }))
      .then((media) => {
        stream = media;
        if (stopped) {
          media.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = media;
          void videoRef.current.play();
        }
        raf = requestAnimationFrame(tick);
      })
      .catch((e: Error) => setError(e.message || "Camera permission denied."));

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [attempt]);

  return (
    <div className="mt-3 rounded-xl border border-ink-700 bg-ink-950/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="label">Scan QR with camera</span>
        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center text-xs text-ink-400 underline"
          onClick={onClose}
        >
          close
        </button>
      </div>
      {error ? (
        <div className="mt-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs leading-5 text-red-200">
          <div>{error}</div>
          <button
            type="button"
            className="btn btn-ghost btn-sm mt-2"
            onClick={() => {
              setError("");
              setAttempt((a) => a + 1);
            }}
          >
            Retry camera
          </button>
        </div>
      ) : (
        <video
          ref={videoRef}
          className="mt-2 aspect-square w-full max-w-xs rounded-lg bg-black object-cover"
          muted
          playsInline
        />
      )}
      <div className="mt-2 text-xs leading-5 text-ink-500">
        Point the camera at a wallet address or payment QR code.
      </div>
    </div>
  );
}
