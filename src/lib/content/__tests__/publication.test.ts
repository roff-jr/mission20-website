import { describe, expect, it } from "vitest";
import { evaluatePublication, unverifiedSystems } from "../publication";
import { BenefitTopicSchema } from "../schema";
import { benefitInput, reviewers, source } from "./fixtures";

const approved = (role: string, reviewer: string, version = 1, date = "2026-11-10") => ({
  role,
  reviewer,
  date,
  version,
  outcome: "approved",
});

function topic(overrides: Record<string, unknown> = {}) {
  return BenefitTopicSchema.parse(
    benefitInput({
      status: "published",
      published: "2026-11-15",
      nextReview: "2027-11-15",
      sources: [source],
      reviews: [approved("benefits", "rev-benefits"), approved("community", "rev-community")],
      ...overrides,
    }),
  );
}

describe("publication policy", () => {
  it("publishes when every required role approved the current version", () => {
    const result = evaluatePublication("benefits", topic(), reviewers);
    expect(result.problems).toEqual([]);
    expect(result.publishable).toBe(true);
    expect(result.lastReviewed).toBe("2026-11-10");
  });

  it("blocks publication when a required role is missing", () => {
    const result = evaluatePublication(
      "benefits",
      topic({ reviews: [approved("benefits", "rev-benefits")] }),
      reviewers,
    );
    expect(result.publishable).toBe(false);
    expect(result.problems.join(" ")).toMatch(/community approval/);
  });

  it("invalidates approvals when the content changes version", () => {
    const edited = topic({
      version: 2,
      history: [
        { version: 1, date: "2026-11-01", kind: "created", summary: "First draft." },
        { version: 2, date: "2026-11-20", kind: "rule-change", summary: "Updated for a rule change." },
      ],
    });
    const result = evaluatePublication("benefits", edited, reviewers);
    expect(result.publishable).toBe(false);
    expect(result.problems).toHaveLength(2);
  });

  it("ignores approvals from people who aren't registered, or don't hold the role", () => {
    const result = evaluatePublication(
      "benefits",
      topic({ reviews: [approved("benefits", "someone-else"), approved("community", "rev-benefits")] }),
      reviewers,
    );
    expect(result.publishable).toBe(false);
    expect(result.problems).toHaveLength(2);
  });

  it("ignores changes-requested reviews", () => {
    const result = evaluatePublication(
      "benefits",
      topic({
        reviews: [
          { ...approved("benefits", "rev-benefits"), outcome: "changes-requested" },
          approved("community", "rev-community"),
        ],
      }),
      reviewers,
    );
    expect(result.publishable).toBe(false);
  });

  it("can never publish while the registry is empty", () => {
    expect(evaluatePublication("benefits", topic(), []).publishable).toBe(false);
  });

  it("requires the next review to come after the last review", () => {
    const result = evaluatePublication("benefits", topic({ nextReview: "2026-11-05" }), reviewers);
    expect(result.problems.join(" ")).toMatch(/must be after the last review/);
  });

  it("reports unverified retirement systems", () => {
    const tagged = topic({ applicability: { jurisdiction: "us-federal", retirementSystems: ["brs", "high-36"] } });
    expect(unverifiedSystems(tagged)).toEqual(["brs", "high-36"]);
    expect(unverifiedSystems(topic())).toEqual([]);
  });
});
