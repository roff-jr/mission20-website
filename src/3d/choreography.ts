import { positionOf } from "./lighting";
import type { ShotName } from "./shots";
import type { StillSpec } from "./stills";
import type { Journey } from "@/stores/journey";

/**
 * How a stage's room responds to the page scrolling past it (phase 05).
 * Native scroll position, read once per frame: no scroll-jacking, no pinning,
 * no library. The visitor's scroll is never taken over; the room only follows.
 */
export type Choreography = {
  /** The part of the stage's pass through the viewport that drives the room (0 = top edge entering, 1 = bottom edge leaving). */
  window: readonly [start: number, end: number];
  /** Lighting position at the start and end of the window (0 before … 3 daylight). */
  light?: readonly [from: number, to: number];
  /** Move the camera part of the way toward another shot. */
  toward?: { shot: ShotName; amount: number };
};

export const choreography = {
  /** The hero: as it scrolls away, the camera eases a little way into the room. */
  hero: { window: [0.5, 1], toward: { shot: "working", amount: 0.14 } },
  /** The threshold: the wall's opening widens to 4/20 and first light arrives as the frame reaches the middle of the screen. */
  threshold: { window: [0.18, 0.48], light: [positionOf("working"), positionOf("first-light")] },
} as const satisfies Record<string, Choreography>;

/** 0 when the element's top edge enters at the bottom of the viewport, 1 when its bottom edge leaves at the top. */
export function passProgress(top: number, height: number, viewport: number): number {
  return clamp((viewport - top) / (viewport + height));
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** Gentle at both ends: the change starts and settles without a visible edge. */
const ease = (t: number) => t * t * (3 - 2 * t);

export function journeyFor(spec: Pick<StillSpec, "shot" | "light">, c: Choreography, pass: number): Journey {
  const t = ease(clamp((pass - c.window[0]) / (c.window[1] - c.window[0])));
  const light = c.light ? c.light[0] + (c.light[1] - c.light[0]) * t : positionOf(spec.light);
  const shot = c.toward
    ? { from: spec.shot, to: c.toward.shot, t: t * c.toward.amount }
    : { from: spec.shot, to: spec.shot, t: 0 };
  return { light, shot };
}
