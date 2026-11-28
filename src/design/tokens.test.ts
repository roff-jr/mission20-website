import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";
import { fluid, renderTokensCss } from "./render-tokens";
import { color, contrastPairs, forbiddenTextPairs, type } from "./tokens";

describe("contrast", () => {
  it("matches known WCAG values", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#FFFFFF")).toBeCloseTo(4.48, 2);
  });

  it.each(contrastPairs)("$fg on $bg meets $min:1 ($use)", ({ fg, bg, min }) => {
    expect(contrastRatio(color[fg], color[bg])).toBeGreaterThanOrEqual(min);
  });

  it.each(forbiddenTextPairs)("$fg on $bg stays forbidden for text (below 4.5:1)", ({ fg, bg }) => {
    expect(contrastRatio(color[fg], color[bg])).toBeLessThan(4.5);
  });
});

describe("type scale", () => {
  it("never sets labels below 12px", () => {
    expect(type.label.min).toBeGreaterThanOrEqual(12);
  });

  it("never sets body text below 16px", () => {
    expect(type.body.min).toBeGreaterThanOrEqual(16);
  });

  it("produces a clamp that hits both ends of the range", () => {
    expect(fluid(16, 16)).toBe("1rem");
    expect(fluid(40, 72)).toBe("clamp(2.5rem, 1.8333rem + 2.963vw, 4.5rem)");
  });
});

describe("generated files", () => {
  it("tokens.generated.css is up to date (run `npm run generate`)", () => {
    const committed = readFileSync(join(__dirname, "tokens.generated.css"), "utf8");
    expect(committed).toBe(renderTokensCss());
  });

  it("resets Tailwind's default palette, radii and shadows", () => {
    const css = renderTokensCss();
    for (const reset of [
      "--color-*: initial",
      "--radius-*: initial",
      "--shadow-*: initial",
      "--breakpoint-*: initial",
    ]) {
      expect(css).toContain(reset);
    }
  });
});

describe("utility classes use only breakpoints that exist", () => {
  it("never uses Tailwind's removed `sm` breakpoint (it would silently do nothing)", async () => {
    const { readdirSync, readFileSync: read, statSync } = await import("node:fs");
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((n) => {
        const p = join(dir, n);
        return statSync(p).isDirectory() ? walk(p) : [p];
      });
    const offenders = walk(join(process.cwd(), "src"))
      .filter((f) => f.endsWith(".tsx"))
      .filter((f) => /(?:^|[\s"'`])(?:max-)?sm:[a-z[(-]/m.test(read(f, "utf8")));
    expect(offenders).toEqual([]);
  });
});
