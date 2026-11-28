/**
 * Publication policy: whether an entry may appear on the site.
 *
 * An entry is publishable only when, for its current version, every required
 * reviewer role has an approval from a registered reviewer who holds that
 * role. Editing content bumps the version, which invalidates old approvals
 * until it is reviewed again.
 */
import { requiredReviews, type ReviewRoleId } from "@/config/review";
import { getRetirementSystem } from "@/config/retirement-systems";
import { isBefore } from "@/lib/dates";
import type { CollectionName } from "./load";
import type { BenefitTopic, GlossaryTerm, Resource, ReviewRecord, Reviewer } from "./schema";

type AnyEntry = BenefitTopic | Resource | GlossaryTerm;

export function requiredRolesFor(collection: CollectionName, entry: AnyEntry): readonly ReviewRoleId[] {
  switch (collection) {
    case "benefits":
      return requiredReviews.benefits;
    case "resources":
      return requiredReviews.resources[(entry as Resource).category];
    case "glossary":
      return requiredReviews.glossary[(entry as GlossaryTerm).domain];
  }
}

export type PublicationResult = {
  publishable: boolean;
  problems: string[];
  /** Date the last required approval was given, for "Last reviewed". */
  lastReviewed: string | null;
  approvals: Partial<Record<ReviewRoleId, ReviewRecord>>;
};

export function evaluatePublication(
  collection: CollectionName,
  entry: AnyEntry,
  reviewers: readonly Reviewer[],
): PublicationResult {
  const problems: string[] = [];
  const approvals: Partial<Record<ReviewRoleId, ReviewRecord>> = {};
  const versionDate = entry.history.find((h) => h.version === entry.version)?.date;

  for (const role of requiredRolesFor(collection, entry)) {
    const candidates = entry.reviews
      .filter((r) => r.role === role && r.outcome === "approved" && r.version === entry.version)
      .filter((r) => {
        const reviewer = reviewers.find((rv) => rv.id === r.reviewer);
        return reviewer?.roles.includes(role) ?? false;
      })
      .filter((r) => !versionDate || !isBefore(r.date, versionDate))
      .sort((a, b) => (a.date < b.date ? 1 : -1));

    if (candidates[0]) {
      approvals[role] = candidates[0];
    } else {
      problems.push(`Needs ${role} approval of version ${entry.version} from a registered ${role} reviewer`);
    }
  }

  if (entry.sources.length === 0) problems.push("Needs at least one source");
  if (!entry.nextReview) problems.push("Needs a next review date");

  const dates = Object.values(approvals).map((a) => a!.date);
  const lastReviewed = dates.length ? dates.sort().at(-1)! : null;

  if (lastReviewed && entry.nextReview && !isBefore(lastReviewed, entry.nextReview)) {
    problems.push(`nextReview (${entry.nextReview}) must be after the last review (${lastReviewed})`);
  }

  return { publishable: problems.length === 0, problems, lastReviewed, approvals };
}

/** Retirement systems an entry references whose config entry is unverified. */
export function unverifiedSystems(entry: AnyEntry): string[] {
  const systems = entry.applicability.retirementSystems;
  if (systems === "all") return [];
  return systems.filter((id) => !getRetirementSystem(id).verified);
}
