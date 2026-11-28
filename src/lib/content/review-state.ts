/**
 * What a visitor should be told about how current an entry is.
 *
 * Pure function of the entry and today's date. Pages are static, so the
 * public notice is computed in the browser from the dates rendered into the
 * page. That way it changes on the right day even if nobody rebuilds the
 * site. The build and CI use the same function to warn the team in advance.
 */
import { reviewPolicy } from "@/config/review";
import { addDays, isBefore } from "@/lib/dates";
import type { ContentStatus } from "./schema";

export type ReviewState =
  | "unpublished" // draft or in review: never shown publicly
  | "current"
  | "review-soon" // internal only: review falls due within the warning window
  | "review-due" // public notice: "due for review"
  | "overdue" // public notice, removed from listings
  | "expired" // the rules described are no longer in effect
  | "superseded"
  | "withdrawn";

type ReviewStateInput = {
  status: ContentStatus;
  nextReview?: string;
  applicability: { effectiveTo?: string };
};

export function getReviewState(
  entry: ReviewStateInput,
  today: string,
  policy: { warnDaysBefore: number; graceDays: number } = reviewPolicy,
): ReviewState {
  if (entry.status === "draft" || entry.status === "in-review") return "unpublished";
  if (entry.status === "superseded") return "superseded";
  if (entry.status === "withdrawn") return "withdrawn";

  const { effectiveTo } = entry.applicability;
  if (effectiveTo && isBefore(effectiveTo, today)) return "expired";

  if (!entry.nextReview) return "review-due";
  if (!isBefore(today, entry.nextReview)) {
    return isBefore(addDays(entry.nextReview, policy.graceDays), today) ? "overdue" : "review-due";
  }
  if (!isBefore(today, addDays(entry.nextReview, -policy.warnDaysBefore))) return "review-soon";
  return "current";
}

/** Whether an entry in this state appears in listings, search and the sitemap. */
export function isListed(state: ReviewState): boolean {
  return state === "current" || state === "review-soon" || state === "review-due";
}
