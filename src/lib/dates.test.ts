import { describe, expect, it } from "vitest";
import { addDays, addMonths, formatLongDate, formatMilitaryDate, isBefore } from "./dates";

describe("dates", () => {
  it("formats military-style dates", () => {
    expect(formatMilitaryDate("2026-11-28")).toBe("28 NOV 2026");
    expect(formatMilitaryDate("2027-01-05")).toBe("05 JAN 2027");
    expect(formatLongDate("2027-01-05")).toBe("5 January 2027");
  });

  it("rejects malformed and impossible dates", () => {
    expect(() => formatMilitaryDate("28/11/2026")).toThrow();
    expect(() => formatMilitaryDate("2026-02-30")).toThrow();
  });

  it("does arithmetic in UTC across month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2026-11-28", 12)).toBe("2027-11-28");
  });

  it("compares ISO dates", () => {
    expect(isBefore("2026-11-28", "2026-11-29")).toBe(true);
    expect(isBefore("2026-11-28", "2026-11-28")).toBe(false);
  });
});
