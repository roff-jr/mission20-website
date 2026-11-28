"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { journeyFor, passProgress, type Choreography } from "@/3d/choreography";
import type { RoomCanvasProps } from "@/3d/RoomCanvas";
import { stills, type StillId } from "@/3d/stills";
import { detectTier } from "@/3d/tier";
import { cx } from "@/lib/cx";
import { createJourneyStore, journeyAt } from "@/stores/journey";
import { RoomStill } from "./RoomStill";

type LiveTier = RoomCanvasProps["tier"];

/**
 * The room behind a section: the still first, always, then (on capable
 * devices) the live scene fading in over it once it has drawn a complete
 * frame. The two are the same shot of the same room, so the handoff is a
 * change in fidelity, not in picture.
 *
 * three.js is only downloaded on the full and lite tiers, after the page is
 * idle and the stage is near the screen. If the GPU drops the context, the
 * still is simply there again.
 *
 * With `choreography`, the live room follows the page's scroll position
 * (src/3d/choreography.ts). The still shows the state the visitor sees most.
 */
export function RoomStage({
  still,
  narrow,
  choreography,
  sizes = "100vw",
  priority = false,
  className,
}: {
  still: StillId;
  /** Art-directed still below the md breakpoint (the live scene never runs there). */
  narrow?: StillId;
  choreography?: Choreography;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const spec = stills[still];
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<{ tier: LiveTier; Canvas: ComponentType<RoomCanvasProps> } | null>(null);
  const [ready, setReady] = useState(false);
  const store = useMemo(() => createJourneyStore(journeyAt(spec.light, spec.shot)), [spec.light, spec.shot]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { tier } = detectTier();
    el.dataset.roomTier = tier;
    if (tier === "still") return;

    let cancelled = false;
    let idle: ReturnType<typeof setTimeout> | number | undefined;
    const load = () => {
      import("@/3d/RoomCanvas").then((mod) => {
        if (!cancelled) setLive({ tier, Canvas: mod.default });
      });
    };
    // Start loading a screen early, so a scroll-driven stage is live (and in step) before it is seen.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        // Safari has no requestIdleCallback; a short timeout is close enough there.
        idle =
          typeof requestIdleCallback === "function"
            ? requestIdleCallback(load, { timeout: 2000 })
            : setTimeout(load, 200);
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      if (idle === undefined) return;
      if (typeof idle === "number" && typeof cancelIdleCallback === "function") cancelIdleCallback(idle);
      clearTimeout(idle);
    };
  }, []);

  // Follow the scroll position, once per frame, only while the live scene exists.
  useEffect(() => {
    const el = ref.current;
    if (!el || !live || !choreography) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const journey = journeyFor(spec, choreography, passProgress(r.top, r.height, window.innerHeight));
      store.set(journey);
      el.dataset.roomLight = journey.light.toFixed(2);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [live, choreography, spec, store]);

  const onReady = useCallback(() => setReady(true), []);
  const onUnavailable = useCallback(() => {
    setReady(false);
    setLive(null);
    if (ref.current) ref.current.dataset.roomTier = "still";
  }, []);

  return (
    // The caller positions the stage (className); the layers fill it.
    <div ref={ref} aria-hidden="true" data-room-live={ready ? "" : undefined} className={className}>
      <div className="relative size-full overflow-hidden">
        <RoomStill id={still} narrow={narrow} sizes={sizes} priority={priority} />
        {live && (
          <div
            className={cx(
              "absolute inset-0 transition-opacity duration-(--duration-reveal) ease-standard motion-reduce:transition-none",
              ready ? "opacity-100" : "opacity-0",
            )}
          >
            <live.Canvas store={store} tier={live.tier} onReady={onReady} onUnavailable={onUnavailable} />
          </div>
        )}
      </div>
    </div>
  );
}
