"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { polling } from "@/config/portal";

type Counts = { messages: number; notifications: number; team: boolean };
type Side = "applicant" | "admin";

/**
 * The unread counts live in a small store beside the page, not in React
 * state. A context whose value changes while the page is still loading makes
 * React throw the page away and draw it again, which loses a file already
 * picked or words already typed. This way only the badges redraw.
 */
function createLive(as: Side) {
  let counts: Counts | null = null;
  const listeners = new Set<() => void>();
  return {
    get: () => counts,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    refresh() {
      if (document.visibilityState !== "visible") return;
      fetch(`/live?as=${as}`, { cache: "no-store" })
        .then((r) => (r.ok ? (r.json() as Promise<Counts>) : null))
        .then((next) => {
          if (!next) return;
          counts = next;
          for (const listener of listeners) listener();
        })
        .catch(() => {
          /* offline for a moment: the next round tries again */
        });
    },
  };
}

type Live = ReturnType<typeof createLive>;

const nothing: Pick<Live, "get" | "subscribe" | "refresh"> = {
  get: () => null,
  subscribe: () => () => {},
  refresh: () => {},
};
const LiveContext = createContext(nothing);

/** The unread counts, null until the first answer. */
export function useCounts(): Counts | null {
  const live = useContext(LiveContext);
  return useSyncExternalStore(live.subscribe, live.get, () => null);
}

/** Asks for the counts now, after something was read. */
export const useRefreshCounts = () => useContext(LiveContext).refresh;

/**
 * Keeps the unread counts current by asking the site every so often, only
 * while the tab is in view. Each answer is read as the signed-in person, so
 * it can only ever count their own.
 */
export function LiveProvider({ as, children }: { as: Side; children: ReactNode }) {
  const [live] = useState(() => createLive(as));
  const pathname = usePathname();

  useEffect(() => {
    live.refresh();
    const timer = window.setInterval(live.refresh, polling.elsewhereMs);
    document.addEventListener("visibilitychange", live.refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", live.refresh);
    };
  }, [live, pathname]);

  return <LiveContext value={live}>{children}</LiveContext>;
}
