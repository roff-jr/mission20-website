/**
 * Expert review before publication.
 *
 * Four reviewer roles; the launch gate asks only for the ones the site's wording needs. Real reviewers are listed in content/reviewers.yaml
 * only once MISSION 20 supplies their names and credentials. Until then the
 * registry is empty, and nothing can be published: that is intended.
 */
import type { ResourceCategoryId } from "./taxonomy";

export const reviewRoles = {
  benefits: {
    label: "Benefits reviewer",
    scope: "Accuracy of US military retirement and benefits information.",
  },
  financial: {
    label: "Financial reviewer",
    scope: "Calculator assumptions, projections and financial-planning language.",
  },
  community: {
    label: "Community reviewer",
    scope: "Tone, terminology, cultural accuracy and respect for service members, veterans and families.",
  },
  legal: {
    label: "Legal reviewer",
    scope:
      "A licensed attorney. How MISSION 20 describes its services and attorney coordination, privacy and terms, and the line between general information and legal advice.",
  },
} as const;

export type ReviewRoleId = keyof typeof reviewRoles;
export const reviewRoleIds = Object.keys(reviewRoles) as [ReviewRoleId, ...ReviewRoleId[]];

/** Roles whose approval of the current version is required to publish. */
export const requiredReviews = {
  benefits: ["benefits", "community"],
  glossary: {
    benefits: ["benefits", "community"],
    financial: ["financial", "community"],
    general: ["community"],
  },
  resources: {
    "retirement-basics": ["benefits", "community"],
    "military-benefits": ["benefits", "community"],
    "retirement-income": ["benefits", "financial", "community"],
    "investment-education": ["financial", "community"],
    "financial-planning": ["financial", "community"],
    "family-legacy": ["benefits", "financial", "community"],
    "retirement-mistakes": ["financial", "community"],
    "life-after-service": ["benefits", "community"],
  } satisfies Record<ResourceCategoryId, readonly ReviewRoleId[]>,
} as const;

/** Review cadence. */
export const reviewPolicy = {
  /** Default months between reviews for benefits and financial content. */
  defaultIntervalMonths: 12,
  /** Warn this many days before a review falls due. */
  warnDaysBefore: 30,
  /**
   * After a review falls due the page shows a "due for review" notice.
   * After this many further days it is removed from listings and shows a
   * stronger notice until it is re-reviewed.
   */
  graceDays: 30,
} as const;
