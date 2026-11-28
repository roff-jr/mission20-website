"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * The opening: MISSION 20's one motion gesture. Content opens from a hairline
 * instead of fading in. Three origins, one gesture:
 *   top    · a drawer seam widening downward (vault, menu, report)
 *   center · a horizontal line opening up and down (a section's one entrance)
 *   slit   · the logo's gap widening sideways (reserved for the threshold)
 *
 * `trigger="view"` opens once when the element scrolls into view. Content is
 * visible without JavaScript and is never hidden when already on screen at
 * load, so it can't delay first paint. Use it on at most one element per
 * journey section, and never in the hero.
 */
export type OpeningOrigin = "top" | "center" | "slit";

export function Opening({
  open: controlled,
  trigger,
  origin = "center",
  duration = "reveal",
  className,
  children,
}: {
  open?: boolean;
  trigger?: "view";
  origin?: OpeningOrigin;
  duration?: "ui" | "reveal" | "threshold";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (trigger !== "view" || !ref.current) return;
    const el = ref.current;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return; // already visible: leave it open
    setInView(false);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [trigger]);

  const open = controlled ?? inView;
  return (
    <div
      ref={ref}
      data-state={open ? "open" : "closed"}
      data-origin={origin}
      className={cx("opening", `opening-${duration}`, className)}
    >
      {children}
    </div>
  );
}
