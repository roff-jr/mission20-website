import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { site } from "@/config/site";
import { GAP_RATIO, LOCKUP, pixelFitMark } from "./brand";
import { faviconSvg } from "./favicon";
import { getLockup, lockupSvg, lockupVariants, logoColourways } from "./lockups";
import { FONTS, outlineText } from "./outline";
import { color } from "./tokens";
import { descriptorOutline, wordmarkOutline } from "./wordmark.generated";

const root = process.cwd();
const STALE = "run `npm run generate`";

describe("generated brand files are up to date", () => {
  it(`wordmark outline matches the font (${STALE})`, () => {
    const fresh = outlineText(FONTS.display, site.name, {
      weight: LOCKUP.weight,
      tracking: LOCKUP.tracking,
      wordSpace: GAP_RATIO * LOCKUP.markToCap * 700,
    });
    expect(wordmarkOutline).toEqual(fresh);
    expect(descriptorOutline).toEqual(outlineText(FONTS.body, site.secondaryTagline, { weight: 500 }));
  });

  it.each(lockupVariants.flatMap((v) => Object.keys(logoColourways).map((c) => [v, c] as const)))(
    `public/brand/mission20-%s-%s.svg (${STALE})`,
    (variant, colourway) => {
      const file = readFileSync(join(root, `public/brand/mission20-${variant}-${colourway}.svg`), "utf8");
      expect(file).toBe(lockupSvg(variant, logoColourways[colourway as keyof typeof logoColourways]));
    },
  );

  it(`app/icon.svg (${STALE})`, () => {
    expect(readFileSync(join(root, "src/app/icon.svg"), "utf8")).toBe(faviconSvg());
  });
});

describe("pixel-fitted mark", () => {
  it.each([
    [16, 2],
    [32, 2],
    [48, 4],
  ])("%ipx keeps every vertical edge on a whole pixel", (size, padding) => {
    const fit = pixelFitMark(size, padding);
    expect(Number.isInteger(fit.offset)).toBe(true);
    expect(fit.offset).toBeGreaterThanOrEqual(padding);
    expect(fit.pillar * 2 + fit.gap).toBe(fit.total);
    expect(Math.abs(fit.gap / fit.total - GAP_RATIO)).toBeLessThan(0.05);
    for (const n of fit.path.match(/-?\d+(\.\d+)?/g)!.map(Number)) expect(Number.isInteger(n)).toBe(true);
  });

  it("is centred", () => {
    const fit = pixelFitMark(32, 2);
    expect(fit.offset * 2 + fit.total).toBe(32);
  });
});

describe("lockups", () => {
  it("vertically centres the wordmark on the mark in the primary lockup", () => {
    const l = getLockup("primary");
    const word = l.shapes[1];
    expect(word.y * 2 + 700).toBeCloseTo(l.height, 1);
    expect(l.height).toBeCloseTo(LOCKUP.markToCap * 700, 1);
  });

  it("separates mark and wordmark by one cap height in the stacked lockup", () => {
    const l = getLockup("stacked");
    expect(l.shapes[1].y - LOCKUP.stackedMarkToCap * 700).toBeCloseTo(700, 1);
  });

  it("never uses gold as a logo colour", () => {
    expect(Object.values(logoColourways)).not.toContain(color.gold);
  });

  it("gives every lockup an accessible name", () => {
    for (const v of lockupVariants) expect(lockupSvg(v, "#000")).toMatch(/<title>MISSION 20/);
  });
});
