/**
 * Converts text into outlined SVG path data using the project's own font
 * files, so the logo never depends on a font loading and exported brand
 * files render identically everywhere.
 *
 * Node only (fontkit). Used by scripts/generate-brand.ts and tests; the site
 * imports the generated result (wordmark.generated.ts), not this module.
 */
import { join } from "node:path";
import * as fontkit from "fontkit";

export type Outline = {
  /** Path data. Units: font units. y = 0 at cap height, y = capHeight at the baseline. */
  d: string;
  width: number;
  capHeight: number;
};

type FontkitFont = {
  unitsPerEm: number;
  capHeight: number;
  getVariation(settings: Record<string, number>): FontkitFont;
  layout(text: string): {
    glyphs: Array<{
      id: number;
      path: { mapPoints(fn: (x: number, y: number) => [number, number]): { toSVG(): string } };
    }>;
    positions: Array<{ xAdvance: number; xOffset: number; yOffset: number }>;
  };
};

const FONT_DIR = join(process.cwd(), "src/design/fonts");

export const FONTS = {
  display: join(FONT_DIR, "space-grotesk-latin-wght-normal.woff2"),
  body: join(FONT_DIR, "manrope-latin-wght-normal.woff2"),
} as const;

const round = (svg: string) => svg.replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10));

/**
 * @param tracking letter spacing in em, added after every glyph but the last
 * @param wordSpace if set, replaces the advance of each space (in font units)
 */
export function outlineText(
  fontFile: string,
  text: string,
  { weight, tracking = 0, wordSpace }: { weight: number; tracking?: number; wordSpace?: number },
): Outline {
  const base = fontkit.openSync(fontFile) as unknown as FontkitFont;
  const font = base.getVariation({ wght: weight });
  const run = font.layout(text);
  const capHeight = base.capHeight;
  const trackingUnits = tracking * base.unitsPerEm;

  // Place glyphs, then trim to the ink so lockups align on real edges,
  // not on side bearings.
  const placed: Array<{ glyph: (typeof run.glyphs)[number]; ox: number; oy: number }> = [];
  let x = 0;
  run.glyphs.forEach((glyph, i) => {
    const pos = run.positions[i];
    const isSpace = text[i] === " ";
    if (!isSpace) placed.push({ glyph, ox: x + pos.xOffset, oy: pos.yOffset });
    const advance = isSpace && wordSpace !== undefined ? wordSpace : pos.xAdvance;
    x += advance + (i < run.glyphs.length - 1 && !isSpace ? trackingUnits : 0);
  });

  let minX = Infinity;
  let maxX = -Infinity;
  for (const { glyph, ox } of placed) {
    glyph.path.mapPoints((gx, gy) => {
      minX = Math.min(minX, gx + ox);
      maxX = Math.max(maxX, gx + ox);
      return [gx, gy];
    });
  }

  const d = placed
    .map(({ glyph, ox, oy }) => glyph.path.mapPoints((gx, gy) => [gx + ox - minX, capHeight - (gy + oy)]).toSVG())
    .join("");

  return { d: round(d), width: Math.round((maxX - minX) * 10) / 10, capHeight };
}
