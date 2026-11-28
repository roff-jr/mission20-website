import { describe, expect, it } from "vitest";
import { choreography, journeyFor, passProgress } from "./choreography";
import { positionOf } from "./lighting";
import { stills } from "./stills";

describe("scroll choreography", () => {
  it("measures an element's pass through the viewport", () => {
    expect(passProgress(900, 600, 900)).toBe(0); // top edge entering
    expect(passProgress(-600, 600, 900)).toBe(1); // bottom edge leaving
    expect(passProgress(150, 600, 900)).toBeCloseTo(0.5);
    expect(passProgress(2000, 600, 900)).toBe(0);
  });

  it("opens the threshold from working light to first light across its window", () => {
    const spec = stills["threshold-wide"];
    const c = choreography.threshold;
    expect(journeyFor(spec, c, 0).light).toBe(positionOf("working"));
    expect(journeyFor(spec, c, c.window[1]).light).toBe(positionOf("first-light"));
    expect(journeyFor(spec, c, 1).light).toBe(positionOf("first-light"));
    const mid = journeyFor(spec, c, (c.window[0] + c.window[1]) / 2).light;
    expect(mid).toBeGreaterThan(positionOf("working"));
    expect(mid).toBeLessThan(positionOf("first-light"));
  });

  it("keeps the hero's light and only eases the camera a short way", () => {
    const spec = stills["hero-before"];
    const atLoad = journeyFor(spec, choreography.hero, 0.5);
    expect(atLoad).toEqual({ light: positionOf("before"), shot: { from: "hero", to: "working", t: 0 } });
    expect(journeyFor(spec, choreography.hero, 1).shot.t).toBeCloseTo(choreography.hero.toward.amount);
  });
});
