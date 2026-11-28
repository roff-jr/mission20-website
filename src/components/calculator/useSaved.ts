"use client";

import { useMemo, useSyncExternalStore } from "react";
import { CONSOLE_KEY } from "@/lib/console-session";
import { clearSaved, readSaved, writeSaved, type Saved } from "@/lib/calculator/session";

const EVENT = "m20:console";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The raw record is the snapshot (a string compares by value, so React re-renders only on change). */
let memory: string | null = null;
function snapshot(): string {
  try {
    return window.sessionStorage.getItem(CONSOLE_KEY) ?? memory ?? "";
  } catch {
    return memory ?? "";
  }
}

/**
 * The console's saved answers, read from this tab's session storage.
 * `saved` is null during prerendering and the first client render, so the
 * static page and the hydrated page match.
 */
export function useSaved() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const saved = useMemo(() => (raw === null ? null : readSaved()), [raw]);
  return {
    saved,
    save(next: Saved) {
      memory = JSON.stringify(next);
      writeSaved(next);
      window.dispatchEvent(new Event(EVENT));
    },
    clear() {
      memory = null;
      clearSaved();
      window.dispatchEvent(new Event(EVENT));
    },
  };
}
