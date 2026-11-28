import { describe, expect, it } from "vitest";
import { parseMoney, parsePercent, parseWhole } from "./parse";

describe("console input parsing", () => {
  it("reads whole numbers in range only", () => {
    expect(parseWhole("42", 17, 75)).toBe(42);
    expect(parseWhole("4.5", 0, 45)).toBeNull();
    expect(parseWhole("90", 17, 75)).toBeNull();
  });
  it("reads dollar amounts the way people type them", () => {
    expect(parseMoney("4200")).toBe(4200);
    expect(parseMoney("$4,200.50")).toBe(4200.5);
    expect(parseMoney("0")).toBe(0);
    for (const bad of ["", "-5", "4k", "12.345", "1e5"]) expect(parseMoney(bad)).toBeNull();
  });
  it("reads percentages as fractions", () => {
    expect(parsePercent("4", -5, 12)).toBe(0.04);
    expect(parsePercent("−1.5", -5, 12)).toBe(-0.015);
    expect(parsePercent("20", -5, 12)).toBeNull();
  });
});
