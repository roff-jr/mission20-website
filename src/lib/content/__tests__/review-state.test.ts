import { describe, expect, it } from "vitest";
import { getReviewState, isListed } from "../review-state";

const policy = { warnDaysBefore: 30, graceDays: 30 };
const published = (nextReview: string, effectiveTo?: string) => ({
  status: "published" as const,
  nextReview,
  applicability: { effectiveTo },
});

describe("review state", () => {
  it("walks through current → soon → due → overdue", () => {
    const entry = published("2027-06-01");
    expect(getReviewState(entry, "2027-01-01", policy)).toBe("current");
    expect(getReviewState(entry, "2027-05-15", policy)).toBe("review-soon");
    expect(getReviewState(entry, "2027-06-01", policy)).toBe("review-due");
    expect(getReviewState(entry, "2027-07-01", policy)).toBe("review-due");
    expect(getReviewState(entry, "2027-07-02", policy)).toBe("overdue");
  });

  it("marks rules past their effective date as expired, whatever the review date", () => {
    expect(getReviewState(published("2028-01-01", "2026-12-31"), "2027-01-01", policy)).toBe("expired");
  });

  it("never treats drafts as public", () => {
    expect(getReviewState({ status: "draft", applicability: {} }, "2027-01-01", policy)).toBe("unpublished");
    expect(getReviewState({ status: "in-review", applicability: {} }, "2027-01-01", policy)).toBe("unpublished");
  });

  it("lists only current and due entries", () => {
    expect(isListed("current")).toBe(true);
    expect(isListed("review-due")).toBe(true);
    expect(isListed("overdue")).toBe(false);
    expect(isListed("expired")).toBe(false);
    expect(isListed("unpublished")).toBe(false);
  });
});
