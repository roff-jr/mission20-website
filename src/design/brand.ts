/**
 * The MISSION 20 mark: the geometric source of the visual system.
 *
 * 20 × 20 unit grid. Two pillars 8 units wide separated by a 4-unit gap.
 * The top of each pillar is cut at 45° from its outer top corner down to the
 * gap, 8 units deep (the full pillar width). The cuts form the V of an M in
 * negative space; the gap runs on to the baseline.
 *
 * Phase 01 review: an earlier 6-unit cut left a flat shoulder and a shallow V
 * on a long stem, which read as a "Y". Cutting the full width puts the peaks
 * at the outer edges and the valley at 40% height, which reads as an M.
 *
 * Everything that uses "the gap" (wordmark spacing, far-wall slit, clear
 * space, the opening transition) reads its proportion from here.
 */

export const MARK_GRID = 20;
export const PILLAR_WIDTH = 8;
export const GAP_WIDTH = 4;
/** Equal to PILLAR_WIDTH: the cut runs from the outer top corner to the gap. */
export const CHAMFER_DEPTH = PILLAR_WIDTH;

/** The fixed proportion of the gap to the whole: 4 / 20. */
export const GAP_RATIO = GAP_WIDTH / MARK_GRID;

/** Clear space around the mark, in mark units (2 × gap). */
export const CLEAR_SPACE = 2 * GAP_WIDTH;

/** Minimum rendered size of the mark in px. Below this the gap closes up. */
export const MARK_MIN_PX = 20;

type Point = readonly [number, number];

/** Left pillar outline, clockwise from the top-left corner. y grows downward. */
export const leftPillar: readonly Point[] = (
  [
    [0, 0],
    [PILLAR_WIDTH - CHAMFER_DEPTH, 0],
    [PILLAR_WIDTH, CHAMFER_DEPTH],
    [PILLAR_WIDTH, MARK_GRID],
    [0, MARK_GRID],
  ] as const
).filter(([x, y], i, all) => i === 0 || x !== all[i - 1][0] || y !== all[i - 1][1]);

/** Right pillar: the left pillar mirrored across the vertical centre line. */
export const rightPillar: readonly Point[] = leftPillar.map(([x, y]) => [MARK_GRID - x, y] as const);

function toPath(points: readonly Point[]): string {
  const [first, ...rest] = points;
  return `M${first[0]} ${first[1]}${rest.map(([x, y]) => `L${x} ${y}`).join("")}Z`;
}

/** SVG path data for the mark in a 0 0 20 20 viewBox. */
export const markPath = `${toPath(leftPillar)}${toPath(rightPillar)}`;

/** A standalone SVG string, used for favicons and generated images. */
export function markSvg({
  fill,
  background,
  padding = 0,
}: {
  fill: string;
  background?: string;
  padding?: number;
}): string {
  const size = MARK_GRID + padding * 2;
  const bg = background ? `<rect width="${size}" height="${size}" fill="${background}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${bg}<path transform="translate(${padding} ${padding})" fill="${fill}" d="${markPath}"/></svg>`;
}

/**
 * Lockup proportions, all relative to the wordmark's cap height.
 * Tuned visually in Phase 02 (see docs/creative-direction.md §4).
 */
export const LOCKUP = {
  /** Mark height in the horizontal lockups, as a multiple of cap height. */
  markToCap: 1.75,
  /** Space between mark and wordmark: one pillar width of the mark. */
  markGap: PILLAR_WIDTH / MARK_GRID,
  /** Stacked lockup: mark height as a multiple of cap height. */
  stackedMarkToCap: 3,
  /** Stacked lockup: vertical space between mark and wordmark, in cap heights. */
  stackedGapCap: 1,
  /** Smallest width for lockups with the wordmark (px). Below this, use the symbol. */
  minLockupWidthPx: 120,
  /** Letter spacing of the wordmark, in em. */
  tracking: 0.08,
  /** Wordmark weight on Space Grotesk's weight axis. */
  weight: 500,
} as const;

/**
 * Pixel-fitted mark for small raster sizes (favicons). Picks whole-pixel
 * pillar and gap widths closest to the true 8 | 4 | 8 proportion, so the
 * vertical edges land on pixel boundaries and stay sharp. The 45° cut is kept.
 */
export function pixelFitMark(size: number, minPadding: number) {
  const available = size - minPadding * 2;
  let best: { pillar: number; gap: number; error: number } | undefined;
  for (let pillar = 1; pillar * 2 < available; pillar++) {
    for (let gap = 1; pillar * 2 + gap <= available; gap++) {
      const total = pillar * 2 + gap;
      if ((size - total) % 2 !== 0) continue; // must centre on whole pixels
      // Balance the true proportion against using the space available.
      const error = Math.abs(gap / total - GAP_RATIO) + 0.3 * ((available - total) / available);
      if (!best || error < best.error) best = { pillar, gap, error };
    }
  }
  if (!best) throw new Error(`Cannot fit the mark in ${size}px with ${minPadding}px padding`);
  const { pillar, gap } = best;
  const total = pillar * 2 + gap;
  const o = (size - total) / 2;
  const left: Point[] = [
    [o, o],
    [o + pillar, o + pillar],
    [o + pillar, o + total],
    [o, o + total],
  ];
  const right: Point[] = left.map(([x, y]) => [size - x, y]);
  return { size, pillar, gap, total, offset: o, path: `${toPath(left)}${toPath(right)}` };
}
