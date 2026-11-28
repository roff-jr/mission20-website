import { describe, expect, it } from "vitest";
import {
  CHAMFER_DEPTH,
  GAP_RATIO,
  GAP_WIDTH,
  leftPillar,
  MARK_GRID,
  markPath,
  PILLAR_WIDTH,
  rightPillar,
} from "./brand";

describe("mark geometry", () => {
  it("is 8 | 4 | 8 on a 20-unit grid", () => {
    expect(PILLAR_WIDTH * 2 + GAP_WIDTH).toBe(MARK_GRID);
    expect(GAP_RATIO).toBe(0.2);
  });

  it("cuts from the outer top corner to the gap at exactly 45 degrees", () => {
    expect(leftPillar).toContainEqual([0, 0]);
    expect(leftPillar).toContainEqual([PILLAR_WIDTH, CHAMFER_DEPTH]);
    expect(CHAMFER_DEPTH).toBe(PILLAR_WIDTH);
  });

  it("puts the valley of the M at 40% of the height", () => {
    expect(CHAMFER_DEPTH / MARK_GRID).toBe(0.4);
  });

  it("has no duplicate consecutive points", () => {
    leftPillar.forEach((p, i) => {
      if (i > 0) expect(p).not.toEqual(leftPillar[i - 1]);
    });
  });

  it("mirrors the right pillar across the centre line", () => {
    leftPillar.forEach(([x, y], i) => {
      expect(rightPillar[i]).toEqual([MARK_GRID - x, y]);
    });
  });

  it("leaves a full-height gap between the pillars", () => {
    const leftEdge = Math.max(...leftPillar.map(([x]) => x));
    const rightEdge = Math.min(...rightPillar.map(([x]) => x));
    expect(rightEdge - leftEdge).toBe(GAP_WIDTH);
  });

  it("renders as two closed sub-paths", () => {
    expect(markPath.match(/M/g)).toHaveLength(2);
    expect(markPath.match(/Z/g)).toHaveLength(2);
  });
});
