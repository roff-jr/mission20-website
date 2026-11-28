import type { BenefitTopic, Resource, Reviewer } from "../schema";

export const source = {
  title: "Example official page",
  publisher: "Example publisher",
  url: "https://example.com/source",
  kind: "official-guidance" as const,
  accessed: "2026-11-01",
};

/** A structurally valid draft benefit topic. Tests override fields. */
export function benefitInput(overrides: Record<string, unknown> = {}) {
  return {
    id: "example-topic",
    title: "Example topic",
    summary: "A summary long enough to satisfy the minimum length rule.",
    category: "healthcare",
    status: "draft",
    version: 1,
    history: [{ version: 1, date: "2026-11-01", kind: "created", summary: "First draft." }],
    applicability: { jurisdiction: "us-federal", retirementSystems: "all" },
    ...overrides,
  };
}

export function resourceInput(overrides: Record<string, unknown> = {}) {
  return {
    ...benefitInput({ id: "example-resource" }),
    category: "retirement-basics",
    code: "RB-01",
    format: "guide",
    ...overrides,
  };
}

export const reviewers: Reviewer[] = [
  {
    id: "rev-benefits",
    name: "Benefits Reviewer",
    roles: ["benefits"],
    credentials: "As supplied",
    verifiedBy: "Team member",
    verifiedOn: "2026-11-01",
    publicDisplay: false,
  },
  {
    id: "rev-community",
    name: "Community Reviewer",
    roles: ["community"],
    credentials: "As supplied",
    verifiedBy: "Team member",
    verifiedOn: "2026-11-01",
    publicDisplay: false,
  },
];

export type { BenefitTopic, Resource };
