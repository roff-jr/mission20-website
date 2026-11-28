/**
 * Logo lockups as geometry. One source for the React <Logo> component and the
 * exported brand files, so the two can never differ.
 *
 * Coordinates are in wordmark font units: the wordmark's cap height is 700.
 */
import { GAP_RATIO, LOCKUP, MARK_GRID, markPath, PILLAR_WIDTH } from "./brand";
import { descriptorOutline, wordmarkOutline } from "./wordmark.generated";

export type LockupVariant = "primary" | "horizontal" | "stacked" | "symbol";

type Shape = { d: string; x: number; y: number; scale: number };
type Rect = { x: number; y: number; width: number; height: number };

export type Lockup = {
  variant: LockupVariant;
  width: number;
  height: number;
  shapes: Shape[];
  rects: Rect[];
  /** Recommended clear space on every side (2 × the mark's gap). */
  clearSpace: number;
  /** Accessible name. */
  label: string;
};

const CAP = wordmarkOutline.capHeight;
const r1 = (n: number) => Math.round(n * 10) / 10;

function symbol(): Lockup {
  return {
    variant: "symbol",
    width: MARK_GRID,
    height: MARK_GRID,
    shapes: [{ d: markPath, x: 0, y: 0, scale: 1 }],
    rects: [],
    clearSpace: 2 * GAP_RATIO * MARK_GRID,
    label: "MISSION 20",
  };
}

function primary(): Lockup {
  const markH = LOCKUP.markToCap * CAP;
  const gap = LOCKUP.markGap * markH;
  const wordY = (markH - CAP) / 2;
  return {
    variant: "primary",
    width: r1(markH + gap + wordmarkOutline.width),
    height: r1(markH),
    shapes: [
      { d: markPath, x: 0, y: 0, scale: markH / MARK_GRID },
      { d: wordmarkOutline.d, x: r1(markH + gap), y: r1(wordY), scale: 1 },
    ],
    rects: [],
    clearSpace: r1(2 * GAP_RATIO * markH),
    label: "MISSION 20",
  };
}

/** Primary lockup + hairline + descriptor, for wide formats (letterhead, report header, email). */
function horizontal(): Lockup {
  const base = primary();
  const markH = base.height;
  const space = (PILLAR_WIDTH / MARK_GRID) * markH;
  const ruleWidth = markH / MARK_GRID; // one mark unit
  const ruleX = base.width + space;
  const descScale = (0.6 * CAP) / descriptorOutline.capHeight;
  const descCap = descriptorOutline.capHeight * descScale;
  const descX = ruleX + ruleWidth + space;
  return {
    variant: "horizontal",
    width: r1(descX + descriptorOutline.width * descScale),
    height: base.height,
    shapes: [
      ...base.shapes,
      { d: descriptorOutline.d, x: r1(descX), y: r1((markH - descCap) / 2), scale: +descScale.toFixed(5) },
    ],
    rects: [{ x: r1(ruleX), y: 0, width: r1(ruleWidth), height: r1(markH) }],
    clearSpace: base.clearSpace,
    label: "MISSION 20 — Plan Beyond the Uniform.",
  };
}

function stacked(): Lockup {
  const markH = LOCKUP.stackedMarkToCap * CAP;
  const gap = LOCKUP.stackedGapCap * CAP;
  return {
    variant: "stacked",
    width: r1(Math.max(markH, wordmarkOutline.width)),
    height: r1(markH + gap + CAP),
    shapes: [
      { d: markPath, x: 0, y: 0, scale: markH / MARK_GRID },
      { d: wordmarkOutline.d, x: 0, y: r1(markH + gap), scale: 1 },
    ],
    rects: [],
    clearSpace: r1(2 * GAP_RATIO * markH),
    label: "MISSION 20",
  };
}

export function getLockup(variant: LockupVariant): Lockup {
  switch (variant) {
    case "symbol":
      return symbol();
    case "primary":
      return primary();
    case "horizontal":
      return horizontal();
    case "stacked":
      return stacked();
  }
}

export const lockupVariants: LockupVariant[] = ["primary", "horizontal", "stacked", "symbol"];

/** Standalone SVG file for a lockup in one colour. */
export function lockupSvg(variant: LockupVariant, fill: string): string {
  const l = getLockup(variant);
  const shapes = l.shapes
    .map((s) =>
      s.x === 0 && s.y === 0 && s.scale === 1
        ? `<path d="${s.d}"/>`
        : `<path transform="translate(${s.x} ${s.y})${s.scale === 1 ? "" : ` scale(${s.scale})`}" d="${s.d}"/>`,
    )
    .join("");
  const rects = l.rects.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l.width} ${l.height}" overflow="visible" role="img" aria-label="${l.label}"><title>${l.label}</title><g fill="${fill}">${shapes}${rects}</g></svg>\n`;
}

/** Colourways for exported files. Gold is not a logo colour. */
export const logoColourways = {
  "on-dark": "#D8DAD6",
  "on-light": "#0B0F0D",
  black: "#000000",
  white: "#FFFFFF",
} as const;
