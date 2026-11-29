import type { LightState } from "./lighting";
import { shots, type ShotName } from "./shots";

/**
 * The pre-rendered stills: the same scene, rendered by `npm run render:stills`
 * in headless Chromium, encoded to AVIF and WebP. They are the room on the
 * still tier, the poster the live canvas fades in over, and the images below
 * the fold where a live canvas would not earn its cost.
 */
export type StillSpec = {
  id: string;
  shot: ShotName;
  light: LightState;
  /** Output widths in pixels. Heights follow the shot's aspect. */
  widths: readonly number[];
  /** Rendered at this multiple of the output width, then downsampled. */
  supersample: number;
};

export const stills = {
  "hero-before": { id: "hero-before", shot: "hero", light: "before", widths: [1280, 1920, 2560], supersample: 2 },
  working: { id: "working", shot: "working", light: "working", widths: [1280, 1920], supersample: 2 },
  "threshold-wide": {
    id: "threshold-wide",
    shot: "threshold",
    light: "first-light",
    widths: [1280, 1920, 2560],
    supersample: 2,
  },
  "threshold-tall": {
    id: "threshold-tall",
    shot: "thresholdTall",
    light: "first-light",
    widths: [640, 960, 1280],
    supersample: 2,
  },
  /** Phones: the hero's room, closer and centred, as a band under the headline. */
  "hero-tall": { id: "hero-tall", shot: "thresholdTall", light: "before", widths: [640, 960, 1280], supersample: 2 },
  /** Phones: the debrief's room in daylight, the same framing as hero-tall (the bookend). */
  "debrief-tall": {
    id: "debrief-tall",
    shot: "thresholdTall",
    light: "daylight",
    widths: [640, 960, 1280],
    supersample: 2,
  },
  "debrief-daylight": {
    id: "debrief-daylight",
    shot: "hero",
    light: "daylight",
    widths: [1280, 1920, 2560],
    supersample: 2,
  },
} as const satisfies Record<string, StillSpec>;

export type StillId = keyof typeof stills;

export const STILLS_DIR = "room";
export const stillFormats = ["avif", "webp"] as const;
export type StillFormat = (typeof stillFormats)[number];

export const stillAspect = (id: StillId) => shots[stills[id].shot].aspect;

export const stillHeight = (id: StillId, width: number) => Math.round(width / stillAspect(id));

export const stillPath = (id: StillId, width: number, format: StillFormat) => `/${STILLS_DIR}/${id}-${width}.${format}`;

export const stillSrcSet = (id: StillId, format: StillFormat) =>
  stills[id].widths.map((w) => `${stillPath(id, w, format)} ${w}w`).join(", ");
