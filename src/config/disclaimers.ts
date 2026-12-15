/** Canonical disclaimer wording used throughout the MISSION 20 website. */

export type Disclaimer = {
  text: string;
  origin: "client-brief" | "draft";
  approvedBy: string | null;
};

export const disclaimers = {
  calculatorProjection: {
    text: "Illustrative projection based on the information provided. Actual outcomes may vary based on investment performance, inflation, taxes, fees, retirement rules and personal circumstances.",
    origin: "client-brief",
    approvedBy: null,
  },
  calculatorEducational: {
    text: "Legacy educational tool only. This calculator is not part of the current MISSION 20 consultancy service and does not constitute individualized financial, tax or legal advice.",
    origin: "client-brief",
    approvedBy: null,
  },
  readinessEstimate: {
    text: "Legacy educational estimate only. It is not a military eligibility determination or a validated financial assessment.",
    origin: "draft",
    approvedBy: null,
  },
  investmentIllustration: {
    text: "Conceptual illustration only. Not a projection or recommendation.",
    origin: "draft",
    approvedBy: null,
  },
  generalEducation: {
    text: "MISSION 20 is an independent consultancy, not a military authority or law firm. It does not provide military approvals or guarantee outcomes. Legal advice and representation, when needed, are provided by an independent appropriately licensed attorney under a separate engagement.",
    origin: "draft",
    approvedBy: null,
  },
  benefitsVerify: {
    text: "What applies depends on the service member's circumstances and current military rules. Confirm decisions and requirements with the appropriate official military office.",
    origin: "draft",
    approvedBy: null,
  },
} as const satisfies Record<string, Disclaimer>;

export type DisclaimerId = keyof typeof disclaimers;
