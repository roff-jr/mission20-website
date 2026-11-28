import { describe, expect, it } from "vitest";
import { lintCopy } from "./copy-lint";

const levels = (text: string) => lintCopy(text).map((f) => `${f.level}:${f.match.toLowerCase()}`);

describe("copy lint", () => {
  it("flags the brief's banned phrases", () => {
    expect(levels("We help you navigate the complexities seamlessly.")).toEqual([
      "error:navigate the complexities",
      "error:seamlessly",
    ]);
  });

  it("flags promises the business can't make", () => {
    expect(levels("Guaranteed income, risk-free.")).toEqual(
      expect.arrayContaining(["error:guaranteed income", "error:risk-free"]),
    );
    expect(levels("You will retire comfortably.")).toContain("error:you will retire");
  });

  it("warns, not errors, on a negated guarantee", () => {
    expect(levels("Twenty years is a milestone, not a guarantee.")).toEqual(["warn:guarantee"]);
  });

  it("applies word boundaries to every alternative", () => {
    expect(levels("Oorah.")).toEqual(["error:oorah"]);
    expect(levels("The Hooahs were here")).toEqual([]);
  });

  it("respects the ignore marker, line by line", () => {
    const text = "Defines the risk-free rate. // copy-lint-ignore: glossary definition\nAnd risk-free again.";
    const findings = lintCopy(text);
    expect(findings).toHaveLength(1);
    expect(findings[0].line).toBe(2);
  });

  it("asks for 'service members' instead of a generic 'soldiers'", () => {
    expect(levels("Built for soldiers.")).toEqual(["error:soldiers"]);
  });
});
