import * as z from "zod/mini";

/**
 * The planning console's model. Plain, visible arithmetic: compound growth
 * while you save, a steady withdrawal to cover the gap once you retire. Every
 * amount is in today's dollars, and returns are "real" (after inflation), so
 * no separate inflation figure is needed. Every rule here is written out on
 * /methodology.
 *
 * It does NOT calculate military retired pay. Retired pay depends on the
 * retirement system, service history and rules that change; the visitor
 * enters the amount from their own official estimate. (No benefit formula is
 * added without a sourced, reviewed specification: README, ground rules.)
 */

// zod/mini: the same validation at a fraction of the bundle (this runs in the browser).
const money = (max: number) => z.number().check(z.minimum(0), z.maximum(max));
const whole = (min: number, max: number) => z.int().check(z.minimum(min), z.maximum(max));

export const answersSchema = z.object({
  age: whole(17, 75),
  yearsOfService: whole(0, 45),
  retirementAge: whole(17, 80),
  savings: money(100_000_000),
  monthlyExpenses: money(1_000_000),
  monthlyRetiredPay: money(1_000_000),
  monthlyOtherIncome: money(1_000_000),
  monthlyContribution: money(1_000_000),
});
export type Answers = z.infer<typeof answersSchema>;

/** The optional protection check (it feeds one readiness factor only). */
export const protectionSchema = z.object({
  emergencyMonths: z.number().check(z.minimum(0), z.maximum(60)),
  lifeInsurance: z.enum(["yes", "no", "unsure"]),
  estateDocuments: z.enum(["yes", "no", "unsure"]),
  budget: z.enum(["yes", "rough", "no"]),
});
export type Protection = z.infer<typeof protectionSchema>;

const rate = () => z.number().check(z.minimum(-0.05), z.maximum(0.12));
export const assumptionsSchema = z.object({
  /** Annual real returns for the lower, base and higher scenarios. */
  returns: z.tuple([rate(), rate(), rate()]),
  /** The age the plan is tested to. */
  horizon: whole(70, 105),
});
export type Assumptions = z.infer<typeof assumptionsSchema>;

/** Starting assumptions, all visible and changeable in the console. */
export const defaultAssumptions: Assumptions = { returns: [0.02, 0.04, 0.06], horizon: 95 };

export type Scenario = {
  key: "low" | "base" | "high";
  rate: number;
  /** Savings at the retirement age. */
  atRetirement: number;
  /** Year-end balances from the retirement age to the horizon (index 0 = retirement age). */
  drawdown: number[];
  /** First age at which savings run out, or null if they last to the horizon. */
  depletionAge: number | null;
};

export type Projection = {
  yearsToRetirement: number;
  monthlyIncome: number;
  /** Positive when expenses exceed income. */
  monthlyGap: number;
  scenarios: [Scenario, Scenario, Scenario];
};

/** Balance after `years` of annual growth at `rate` with `annual` added at each year end. */
export function grow(start: number, annual: number, rate: number, years: number): number {
  let b = start;
  for (let i = 0; i < years; i++) b = b * (1 + rate) + annual;
  return b;
}

/** Balances by year while withdrawing `annual` each year end, floored at zero. */
export function drawdown(start: number, annual: number, rate: number, years: number): number[] {
  const out = [start];
  let b = start;
  for (let i = 0; i < years; i++) {
    b = Math.max(0, b * (1 + rate) - annual);
    out.push(b);
  }
  return out;
}

export function project(a: Answers, assumptions: Assumptions = defaultAssumptions): Projection {
  const retirementAge = Math.max(a.age, a.retirementAge);
  const yearsToRetirement = retirementAge - a.age;
  const monthlyIncome = a.monthlyRetiredPay + a.monthlyOtherIncome;
  const monthlyGap = Math.max(0, a.monthlyExpenses - monthlyIncome);
  const years = Math.max(1, assumptions.horizon - retirementAge);
  const keys = ["low", "base", "high"] as const;
  const scenarios = keys.map((key, i) => {
    const rate = assumptions.returns[i];
    const atRetirement = grow(a.savings, a.monthlyContribution * 12, rate, yearsToRetirement);
    const series = drawdown(atRetirement, monthlyGap * 12, rate, years);
    const out = series.findIndex((v) => v <= 0);
    return { key, rate, atRetirement, drawdown: series, depletionAge: out === -1 ? null : retirementAge + out };
  }) as [Scenario, Scenario, Scenario];
  return { yearsToRetirement, monthlyIncome, monthlyGap, scenarios };
}

/** The amount that would fund `annual` for `years` at `rate` (present value of a level withdrawal). */
export function fundingNeeded(annual: number, rate: number, years: number): number {
  if (annual <= 0) return 0;
  if (Math.abs(rate) < 1e-9) return annual * years;
  return (annual * (1 - (1 + rate) ** -years)) / rate;
}
