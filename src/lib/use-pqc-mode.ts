"use client";
import { useEffect, useState } from "react";
const KEY = "obscura:pqc-enabled:v1";
const EVENT = "obscura:pqc-sync";
export function usePqcMode() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const read = () => { try { setEnabled(window.localStorage.getItem(KEY) === "1"); } catch { setEnabled(false); } };
    read();
    window.addEventListener("storage", (e) => { if (e.key === KEY) read(); });
    window.addEventListener(EVENT, read);
    return () => { window.removeEventListener(EVENT, read); };
  }, []);
  return enabled;
}
