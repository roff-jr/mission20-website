"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Lets a chart draw itself once, the first time it scrolls into view.
 * Charts already on screen at load are shown complete (no delay to content),
 * and reduced motion shows them complete as well (see globals.css).
 */
export function DrawOnView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return;
    setDrawn(false);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-drawn={drawn} className={className}>
      {children}
    </div>
  );
}
