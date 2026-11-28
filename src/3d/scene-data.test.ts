import { describe, expect, it } from "vitest";
import { figurePath, parseFigurePath } from "@/design/figure";
import { GAP_RATIO } from "@/design/brand";
import { hexToLinear, linearToHex } from "./color";
import { lighting, lightingAt, lightingFor, lightStates } from "./lighting";
import { EYE_HEIGHT, FIGURE_PLACES, OPENING, ROOM, TABLE } from "./room";
import { coverFraming, mixShots, project, shots, type Shot } from "./shots";
import { stillHeight, stills, stillSrcSet } from "./stills";
import { classifyTier, type TierSignals } from "./tier";
import { createJourneyStore, journeyAt } from "@/stores/journey";

describe("colour", () => {
  it("round-trips sRGB hex through linear light", () => {
    for (const hex of ["#0B0F0D", "#C7A75B", "#D8DAD6", "#FFFFFF", "#000000"]) {
      expect(linearToHex(hexToLinear(hex))).toBe(hex);
    }
  });
});

describe("lighting", () => {
  it("resolves each state exactly at its position", () => {
    lightStates.forEach((s, i) => expect(lightingAt(i)).toEqual(lightingFor(s)));
  });

  it("clamps outside the journey", () => {
    expect(lightingAt(-2)).toEqual(lightingFor("before"));
    expect(lightingAt(9)).toEqual(lightingFor("daylight"));
  });

  it("blends numbers between neighbouring states", () => {
    const mid = lightingAt(1.5);
    expect(mid.opening).toBeCloseTo((OPENING.slit + OPENING.open) / 2);
    expect(mid.key.intensity).toBeCloseTo(lighting["first-light"].key.intensity / 2);
  });

  it("opens the far wall to the mark's proportion, never wider", () => {
    expect(OPENING.open).toBe(GAP_RATIO);
    for (const s of lightStates) expect(lighting[s].opening).toBeLessThanOrEqual(GAP_RATIO);
  });

  it("keeps the key light off until first light, and always from the upper right", () => {
    expect(lighting.before.key.intensity).toBe(0);
    expect(lighting.working.key.intensity).toBe(0);
    for (const s of lightStates) {
      expect(lighting[s].key.azimuth).toBeGreaterThan(0);
      expect(lighting[s].key.elevation).toBeGreaterThan(10);
    }
  });

  it("keeps contour lines at 6% or less, and only while working", () => {
    for (const s of lightStates) {
      expect(lighting[s].display.contours).toBeLessThanOrEqual(0.06);
      if (s !== "working") expect(lighting[s].display.contours).toBe(0);
    }
  });

  it("never moves the figure: it steps out of one place before appearing in another", () => {
    for (let x = 0; x <= 3; x += 0.05) {
      const f = lightingAt(x).figure;
      if (f) expect(f.presence).toBeGreaterThanOrEqual(0);
    }
    const before = lightingAt(0.25).figure;
    expect(before?.place).toBe("table");
    expect(lightingAt(1.75).figure?.place).toBe("threshold");
    expect(lightingAt(1.4).figure).toBeNull();
  });
});

describe("shots", () => {
  const aspects = [4 / 3, 1.6, 16 / 9, 2.1, 21 / 9];

  it("crops like object-fit: cover", () => {
    const shot = shots.hero;
    expect(coverFraming(shot, shot.aspect)).toEqual({ fov: shot.fov, shift: [...shot.shift] });
    // Wider: same horizontal extent, so a point at the reference frame's left edge stays at the edge.
    const edge: [number, number, number] = [0, 0, 0];
    const ref = project(shot, shot.aspect, [-3, EYE_HEIGHT, -8]);
    const wide = project(shot, 2.4, [-3, EYE_HEIGHT, -8]);
    expect(wide[0]).toBeCloseTo(ref[0], 5);
    // Narrower: same vertical extent.
    const tall = project(shot, 1.2, [-3, 2.8, -8]);
    expect(tall[1]).toBeCloseTo(project(shot, shot.aspect, [-3, 2.8, -8])[1], 5);
    expect(edge).toHaveLength(3);
  });

  it("keeps every shot level (verticals stay vertical)", () => {
    for (const shot of Object.values(shots) as Shot[]) {
      const top = project(shot, shot.aspect, [1, ROOM.height, -6]);
      const bottom = project(shot, shot.aspect, [1, 0, -6]);
      expect(top[0]).toBeCloseTo(bottom[0], 6);
    }
  });

  it("puts the hero's opening between the text and the panel, and the figure beside it", () => {
    for (const a of [1.6, 16 / 9, 2.1]) {
      const [ox] = project(shots.hero, a, [0, EYE_HEIGHT, -ROOM.depth]);
      const [fx] = project(shots.hero, a, [FIGURE_PLACES.table.x, 0, FIGURE_PLACES.table.z]);
      const pct = (x: number) => ((x + 1) / 2) * 100;
      // Text holds columns 1–10 (about half), the panel starts around 65%.
      expect(pct(ox)).toBeGreaterThan(52);
      expect(pct(ox)).toBeLessThan(64);
      expect(pct(fx)).toBeGreaterThan(48);
      expect(pct(fx)).toBeLessThan(pct(ox));
    }
  });

  it("keeps the figure to about a sixth of the frame height at the reference aspect", () => {
    const check = (shot: Shot, place: { x: number; z: number }) => {
      const head = project(shot, shot.aspect, [place.x, 1.76, place.z]);
      const feet = project(shot, shot.aspect, [place.x, 0, place.z]);
      return (head[1] - feet[1]) / 2;
    };
    expect(check(shots.hero, FIGURE_PLACES.table)).toBeLessThanOrEqual(0.175);
    expect(check(shots.threshold, FIGURE_PLACES.threshold)).toBeLessThanOrEqual(0.175);
    expect(check(shots.thresholdTall, FIGURE_PLACES.threshold)).toBeLessThanOrEqual(0.175);
  });

  it("frames the table in every shot that shows the working display", () => {
    for (const a of aspects) {
      const [x, y, d] = project(shots.working, a, [0, TABLE.height, (TABLE.near + TABLE.far) / 2]);
      expect(d).toBeGreaterThan(0);
      expect(Math.abs(x)).toBeLessThan(1);
      expect(Math.abs(y)).toBeLessThan(1);
    }
  });

  it("interpolates shots linearly", () => {
    const m = mixShots(shots.hero, shots.working, 0.5);
    expect(m.position[2]).toBeCloseTo((shots.hero.position[2] + shots.working.position[2]) / 2);
  });
});

describe("tiers", () => {
  const capable: TierSignals = {
    webgl2: true,
    renderer: "ANGLE (Apple, Apple M2, OpenGL 4.1)",
    reducedMotion: false,
    saveData: false,
    deviceMemory: 8,
    cores: 8,
    viewportWidth: 1440,
  };

  it.each<[Partial<TierSignals>, string]>([
    [{}, "full"],
    [{ cores: 4 }, "lite"],
    [{ deviceMemory: 4 }, "lite"],
    [{ cores: 2 }, "still"],
    [{ reducedMotion: true }, "still"],
    [{ saveData: true }, "still"],
    [{ webgl2: false }, "still"],
    [{ performanceCaveat: true }, "still"],
    [{ renderer: "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)" }, "still"],
    [{ renderer: "llvmpipe (LLVM 15.0.7, 256 bits)" }, "still"],
    [{ viewportWidth: 390 }, "still"],
    [{ override: "full", reducedMotion: true }, "full"],
    [{ override: "nonsense" }, "full"],
  ])("%o → %s", (patch, tier) => {
    expect(classifyTier({ ...capable, ...patch }).tier).toBe(tier);
  });
});

describe("stills", () => {
  it("lists widths in ascending order and keeps each shot's aspect", () => {
    for (const s of Object.values(stills)) {
      expect([...s.widths]).toEqual([...s.widths].sort((a, b) => a - b));
      expect(stillHeight(s.id, s.widths[0])).toBe(Math.round(s.widths[0] / shots[s.shot].aspect));
    }
    expect(stillSrcSet("hero-before", "avif")).toContain("/room/hero-before-1920.avif 1920w");
  });
});

describe("figure", () => {
  it("is one outline with two arm gaps, 100 units tall and centred", () => {
    const subpaths = parseFigurePath(figurePath);
    expect(subpaths).toHaveLength(3);
    const ys = subpaths[0].flatMap((c) => (c.op === "Z" ? [] : [c.y]));
    const xs = subpaths[0].flatMap((c) => (c.op === "Z" ? [] : [c.x]));
    expect(Math.min(...ys)).toBe(0);
    expect(Math.max(...ys)).toBe(100);
    expect((Math.min(...xs) + Math.max(...xs)) / 2).toBeCloseTo(50, 0);
    // Shoulders about a quarter of the height across (0.47 m at 1.76 m).
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(24);
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(29);
  });
});

describe("journey store", () => {
  it("notifies on change only", () => {
    const store = createJourneyStore(journeyAt("before", "hero"));
    let calls = 0;
    const off = store.subscribe(() => calls++);
    store.set({ light: 0 });
    store.set({ light: 2 });
    off();
    store.set({ light: 3 });
    expect(calls).toBe(1);
    expect(store.get().light).toBe(3);
  });
});
