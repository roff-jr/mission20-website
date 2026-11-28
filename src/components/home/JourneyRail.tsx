"use client";

import { useEffect, useState } from "react";
import { PhaseRail, type Phase } from "@/components/layout/PhaseRail";

/**
 * Phase lines on the right edge of large screens, following the section in
 * the middle of the viewport. Labels appear on hover or focus only, so the
 * rail never sits over content. (Phase 05 drives the 3D scene from the same
 * sections.)
 */
export function JourneyRail({ phases }: { phases: readonly Phase[] }) {
  const [active, setActive] = useState<string>(phases[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const p of phases) {
      const el = document.getElementById(p.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [phases]);

  return (
    <div className="pointer-events-none fixed top-1/2 right-0 z-(--z-rail) hidden -translate-y-1/2 xl:block">
      <PhaseRail phases={phases} activeId={active} labels="hover" className="pointer-events-auto pr-6" />
    </div>
  );
}
