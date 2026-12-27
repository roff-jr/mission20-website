/**
 * Business positioning and service boundaries.
 *
 * MISSION 20 is an independent military retirement and legal assistance
 * consultancy. It is not a military authority or a law firm. Legal advice and
 * representation are provided only by independent appropriately licensed
 * attorneys under their own engagement terms.
 */
import type { Supplied } from "@/lib/placeholder";

export type RegulatoryStatus = "education-only" | "registered";
export const REGULATORY_STATUS: RegulatoryStatus = "education-only";

export type BusinessProfile = {
  status: RegulatoryStatus;
  description: string;
  independence: { short: string; full: string };
  serviceBoundary: Supplied<string>;
  specialist: { ctaLabel: string; framing: Supplied<string> };
  requiredDisclosures: ReadonlyArray<{ label: string; href: Supplied<string> }>;
};

const INDEPENDENCE_FULL =
  "MISSION 20 is an independent military retirement and legal assistance consultancy. It is not affiliated with, endorsed by or acting for the U.S. Department of Defense, the Department of Veterans Affairs, any branch of the U.S. Armed Forces or any government agency.";

const profile: BusinessProfile = {
  status: REGULATORY_STATUS,
  description:
    "Independent military retirement and legal assistance consultancy supporting service members and the families who stand beside them.",
  independence: {
    short: "Independent consultancy. Not affiliated with any U.S. military branch or government agency.",
    full: INDEPENDENCE_FULL,
  },
  serviceBoundary:
    "MISSION 20 provides administrative guidance and coordination support. It is not a law firm and does not provide legal representation. Independent attorneys provide legal advice or representation under separate engagement terms.",
  specialist: {
    ctaLabel: "Email our team",
    framing:
      "Please do not send sensitive military, financial or medical records in your first email. We will explain whether further information is needed and how it can be shared securely.",
  },
  requiredDisclosures: [],
};

export const business: BusinessProfile = profile;
