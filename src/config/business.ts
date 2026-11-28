/**
 * Regulatory status and the wording that depends on it.
 *
 * MVP: education-first. MISSION 20 is an independent retirement-planning and
 * financial-education platform. It does not provide regulated, individualized
 * investment advice, and no copy may suggest that it does. (copy-lint-ignore: defines the boundary)
 *
 * If the business later registers as an investment adviser, change (copy-lint-ignore: describes the future case)
 * REGULATORY_STATUS after legal review and fill the placeholders in that
 * profile. Components read wording from here, so no redesign is needed.
 */
import { placeholder, type Supplied } from "@/lib/placeholder";

/** "registered" = registered as an investment adviser (copy-lint-ignore: describes the dormant case). */
export type RegulatoryStatus = "education-only" | "registered";

export const REGULATORY_STATUS: RegulatoryStatus = "education-only";

export type BusinessProfile = {
  status: RegulatoryStatus;
  /** One-line description used in metadata, footer and About. */
  description: string;
  /** Shown in the hero (short) and footer/About/report (full). */
  independence: { short: string; full: string };
  /** What MISSION 20 does and doesn't do. */
  serviceBoundary: Supplied<string>;
  /** Framing shown wherever "Speak with a retirement specialist" appears. */
  specialist: {
    ctaLabel: string;
    framing: Supplied<string>;
  };
  /** Links that regulation requires on every page (none for education-only). */
  requiredDisclosures: ReadonlyArray<{ label: string; href: Supplied<string> }>;
};

const INDEPENDENCE_FULL =
  "MISSION 20 is an independent retirement-planning and financial-education platform. It is not affiliated with or endorsed by the Department of Defense, the Department of Veterans Affairs, any branch of the Armed Forces or any government agency.";

const profiles: Record<RegulatoryStatus, BusinessProfile> = {
  "education-only": {
    status: "education-only",
    description: "An independent retirement-planning and financial-education platform for service members.",
    independence: {
      short: "Independent retirement-planning education. Not affiliated with any government agency.",
      full: INDEPENDENCE_FULL,
    },
    serviceBoundary:
      "MISSION 20 provides education and planning support. It does not provide individualized investment, tax or legal advice.",
    specialist: {
      ctaLabel: "Speak with a retirement specialist",
      framing: "An educational planning conversation. We don't provide individualized investment, tax or legal advice.",
    },
    requiredDisclosures: [],
  },

  // Not active. Requires verified registration and legal review before use.
  registered: {
    status: "registered",
    description: "An independent retirement-planning and financial-education platform for service members.",
    independence: {
      short: "Independent retirement planning. Not affiliated with any government agency.",
      full: INDEPENDENCE_FULL,
    },
    serviceBoundary: placeholder("SERVICE DESCRIPTION — APPROVED BY COUNSEL"),
    specialist: {
      ctaLabel: "Speak with a retirement specialist",
      framing: placeholder("SPECIALIST FRAMING — APPROVED BY COUNSEL"),
    },
    requiredDisclosures: [
      { label: "Form ADV", href: placeholder("FORM ADV LINK") },
      { label: "Form CRS", href: placeholder("FORM CRS LINK") },
    ],
  },
};

export const business: BusinessProfile = profiles[REGULATORY_STATUS];
