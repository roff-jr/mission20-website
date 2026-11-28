import { fundingNeeded, type Answers, type Assumptions, type Projection, type Protection } from "./model";

/**
 * The readiness estimate: six factors, each scored 0–1 by a simple rule and
 * shown only as a word (Limited, Developing, Solid, Strong). These are the
 * console's own educational rules, published on /methodology. They are not a
 * validated financial assessment.
 */
export type ReadinessFactor = {
  name: "Income" | "Savings" | "Expenses" | "Investments" | "Protection" | "Time";
  description: string;
  /** null when the optional protection check wasn't answered. */
  score: number | null;
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));

export function readiness(
  a: Answers,
  p: Projection,
  assumptions: Assumptions,
  protection: Protection | null,
): ReadinessFactor[] {
  const base = p.scenarios[1];
  const retirementYears = Math.max(1, assumptions.horizon - Math.max(a.age, a.retirementAge));
  const needed = fundingNeeded(p.monthlyGap * 12, base.rate, retirementYears);
  const answered = (v: "yes" | "no" | "unsure" | "rough") =>
    v === "yes" ? 1 : v === "rough" || v === "unsure" ? 0.4 : 0;
  return [
    {
      name: "Income",
      description: "How much of your planned spending your expected income covers.",
      score: a.monthlyExpenses === 0 ? 1 : clamp(p.monthlyIncome / a.monthlyExpenses),
    },
    {
      name: "Savings",
      description: "Projected savings at retirement against what the gap may need, base case.",
      score: needed === 0 ? 1 : clamp(base.atRetirement / needed),
    },
    {
      name: "Expenses",
      description: "Whether your retirement spending is based on a budget.",
      score: protection ? answered(protection.budget) : null,
    },
    {
      name: "Investments",
      description: "What you set aside each month, against 15% of your planned monthly spending.",
      score: a.monthlyExpenses === 0 ? 1 : clamp(a.monthlyContribution / (0.15 * a.monthlyExpenses)),
    },
    {
      name: "Protection",
      description: "Emergency reserve (six months counts as full), life insurance and estate documents.",
      score: protection
        ? (clamp(protection.emergencyMonths / 6) +
            answered(protection.lifeInsurance) +
            answered(protection.estateDocuments)) /
          3
        : null,
    },
    {
      name: "Time",
      description: "Years left to adjust the plan before retirement (ten or more counts as full).",
      score: clamp(0.15 + p.yearsToRetirement / 10),
    },
  ];
}

/** The overall band: the average of the answered factors. */
export function overall(factors: readonly ReadinessFactor[]): number {
  const scored = factors.filter((f) => f.score !== null) as Array<ReadinessFactor & { score: number }>;
  return scored.reduce((s, f) => s + f.score, 0) / Math.max(1, scored.length);
}
