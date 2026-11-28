/**
 * Content categories. Codes appear in the margin log and on index entries
 * (e.g. "RB-03"). Adding a category here makes it valid in content files and
 * generates its route.
 */

export const benefitCategories = [
  { id: "retirement-income", code: "RI", title: "Retirement income" },
  { id: "healthcare", code: "HC", title: "Healthcare" },
  { id: "savings", code: "SV", title: "Savings" },
  { id: "investments", code: "IN", title: "Investments" },
  { id: "family", code: "FM", title: "Family" },
  { id: "legacy", code: "LG", title: "Legacy" },
] as const;

export type BenefitCategoryId = (typeof benefitCategories)[number]["id"];
export const benefitCategoryIds = benefitCategories.map((c) => c.id) as [BenefitCategoryId, ...BenefitCategoryId[]];

export const resourceCategories = [
  { id: "retirement-basics", code: "RB", title: "Retirement basics" },
  { id: "military-benefits", code: "MB", title: "Military benefits" },
  { id: "retirement-income", code: "RI", title: "Retirement income" },
  { id: "investment-education", code: "IE", title: "Investment education" },
  { id: "financial-planning", code: "FP", title: "Financial planning" },
  { id: "family-legacy", code: "FL", title: "Family & legacy" },
  { id: "retirement-mistakes", code: "RM", title: "Retirement mistakes" },
  { id: "life-after-service", code: "LS", title: "Life after service" },
] as const;

export type ResourceCategoryId = (typeof resourceCategories)[number]["id"];
export const resourceCategoryIds = resourceCategories.map((c) => c.id) as [ResourceCategoryId, ...ResourceCategoryId[]];

export const resourceFormats = ["guide", "checklist", "explainer"] as const;
export type ResourceFormat = (typeof resourceFormats)[number];

export function getBenefitCategory(id: string) {
  return benefitCategories.find((c) => c.id === id);
}

export function getResourceCategory(id: string) {
  return resourceCategories.find((c) => c.id === id);
}
