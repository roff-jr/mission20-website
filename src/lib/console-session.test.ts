import { describe, expect, it } from "vitest";
import { parseAge } from "./console-session";

describe("console age input", () => {
  it("accepts whole years from 17 to 75", () => {
    expect(parseAge("17")).toBe(17);
    expect(parseAge(" 42 ")).toBe(42);
    expect(parseAge("75")).toBe(75);
  });

  it("rejects anything else, with no guessing", () => {
    for (const bad of ["", "16", "76", "4.5", "-30", "forty", "42 years", "1e2"]) expect(parseAge(bad)).toBeNull();
  });
});
