/**
 * Canonical disclaimer wording, referenced by id wherever it appears.
 *
 * `origin` records where the wording came from. `client-brief` text was
 * supplied by MISSION 20 and is used verbatim. `draft` text was written during
 * development. All of it needs approval from the financial reviewer before
 * launch (`approvedBy` must reference the reviewer registry). The launch gate
 * fails while any disclaimer is unapproved.
 */

export type Disclaimer = {
  text: string;
  origin: "client-brief" | "draft";
  /** Reviewer id from content/reviewers.yaml once approved. */
  approvedBy: string | null;
};

export const disclaimers = {
  calculatorProjection: {
    text: "Illustrative projection based on the information provided. Actual outcomes may vary based on investment performance, inflation, taxes, fees, retirement rules and personal circumstances.",
    origin: "client-brief",
    approvedBy: null,
  },
  calculatorEducational: {
    text: "This tool is provided for educational purposes and does not constitute individualized financial, tax or legal advice.",
    origin: "client-brief",
    approvedBy: null,
  },
  readinessEstimate: {
    text: "An educational estimate based on six factors and the answers you give. It isn't a validated financial assessment.",
    origin: "draft",
    approvedBy: null,
  },
  investmentIllustration: {
    text: "Conceptual illustration. Not a projection or a recommendation.",
    origin: "draft",
    approvedBy: null,
  },
  generalEducation: {
    text: "MISSION 20 provides general education about retirement planning. It is not individualized financial, tax or legal advice. Rules and benefits change, so confirm details with official sources before you make decisions.",
    origin: "draft",
    approvedBy: null,
  },
  benefitsVerify: {
    text: "What applies to you depends on your service history, your component and the retirement system you serve under, and the rules can change. Confirm the details with official sources.",
    origin: "draft",
    approvedBy: null,
  },
} as const satisfies Record<string, Disclaimer>;

export type DisclaimerId = keyof typeof disclaimers;
