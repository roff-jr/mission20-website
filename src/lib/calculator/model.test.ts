import { describe, expect, it } from "vitest";
import { defaultAssumptions, drawdown, fundingNeeded, grow, project, type Answers } from "./model";
import { overall, readiness } from "./readiness";

const answers: Answers = {
  age: 38,
  yearsOfService: 16,
  retirementAge: 60,
  savings: 120_000,
  monthlyExpenses: 5200,
  monthlyRetiredPay: 2850,
  monthlyOtherIncome: 1200,
  monthlyContribution: 800,
};

describe("planning console model", () => {
  it("grows savings with contributions at year end", () => {
    expect(grow(1000, 100, 0.1, 1)).toBeCloseTo(1200);
    expect(grow(1000, 0, 0, 10)).toBe(1000);
    expect(grow(0, 1200, 0, 5)).toBe(6000);
  });

  it("draws down without going below zero", () => {
    expect(drawdown(1000, 600, 0, 3)).toEqual([1000, 400, 0, 0]);
  });

  it("matches the textbook present value of a level withdrawal", () => {
    expect(fundingNeeded(12_000, 0.04, 30)).toBeCloseTo(207_504.4, 0);
    expect(fundingNeeded(12_000, 0, 10)).toBe(120_000);
    expect(fundingNeeded(0, 0.04, 30)).toBe(0);
  });

  it("projects the gap and three ordered scenarios", () => {
    const p = project(answers);
    expect(p.yearsToRetirement).toBe(22);
    expect(p.monthlyIncome).toBe(4050);
    expect(p.monthlyGap).toBe(1150);
    const [low, base, high] = p.scenarios;
    expect(low.atRetirement).toBeLessThan(base.atRetirement);
    expect(base.atRetirement).toBeLessThan(high.atRetirement);
    expect(base.drawdown).toHaveLength(defaultAssumptions.horizon - 60 + 1);
    expect(base.drawdown[0]).toBeCloseTo(base.atRetirement);
  });

  it("reports when savings run out", () => {
    const p = project({ ...answers, savings: 0, monthlyContribution: 0 });
    // No savings at retirement: the gap is uncovered from the retirement age itself.
    expect(p.scenarios[1].depletionAge).toBe(60);
    const none = project({ ...answers, monthlyRetiredPay: 5200, monthlyOtherIncome: 0 });
    expect(none.monthlyGap).toBe(0);
    expect(none.scenarios.every((s) => s.depletionAge === null)).toBe(true);
  });

  it("treats a retirement age below the current age as retiring now", () => {
    expect(project({ ...answers, retirementAge: 30 }).yearsToRetirement).toBe(0);
  });
});

describe("readiness rules", () => {
  it("scores the four factors that need no protection check, and leaves the others unanswered", () => {
    const p = project(answers);
    const f = readiness(answers, p, defaultAssumptions, null);
    expect(f.map((x) => x.name)).toEqual(["Income", "Savings", "Expenses", "Investments", "Protection", "Time"]);
    expect(f[0].score).toBeCloseTo(4050 / 5200);
    expect(f[2].score).toBeNull();
    expect(f[4].score).toBeNull();
    expect(f[3].score).toBe(1); // 800 a month is more than 15% of 5,200: capped at full
    expect(f[5].score).toBe(1);
    for (const x of f) if (x.score !== null) expect(x.score).toBeGreaterThanOrEqual(0);
  });

  it("averages only what was answered", () => {
    const p = project(answers);
    const full = readiness(answers, p, defaultAssumptions, {
      emergencyMonths: 3,
      lifeInsurance: "yes",
      estateDocuments: "no",
      budget: "rough",
    });
    expect(full[4].score).toBeCloseTo((0.5 + 1 + 0) / 3);
    expect(full[2].score).toBeCloseTo(0.4);
    expect(overall(full)).toBeGreaterThan(0);
    expect(overall(full)).toBeLessThanOrEqual(1);
  });
});
