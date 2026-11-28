/**
 * Phrases that `npm run check:copy` flags in content and interface copy.
 *
 * - error: fails CI. Rewrite the sentence.
 * - warn: printed for a human to judge. Often fine in a negation or a
 *   definition ("we don't guarantee…"), sometimes not.
 *
 * A line that legitimately needs a flagged phrase (an article defining
 * "risk-free rate", the dormant adviser profile) can carry
 * `copy-lint-ignore: <reason>` on the same line. Reviewers see the reason.
 *
 * This file and docs/ are excluded from the scan.
 */

export type BannedPhrase = {
  pattern: RegExp;
  level: "error" | "warn";
  reason: string;
};

const p = (source: string) => new RegExp(`\\b(?:${source})\\b`, "i");

export const bannedPhrases: BannedPhrase[] = [
  // From the brief: generic phrasing that reads as AI-written.
  { pattern: p("in today'?s fast[- ]paced world"), level: "error", reason: "generic filler" },
  { pattern: p("unlock(s|ing)? (your|the) (full )?potential"), level: "error", reason: "generic filler" },
  { pattern: p("empower(s|ing)? your"), level: "error", reason: "generic filler" },
  { pattern: p("revolutioni[sz](e|es|ing)"), level: "error", reason: "generic filler" },
  { pattern: p("seamless(ly)?"), level: "error", reason: "generic filler" },
  { pattern: p("cutting[- ]edge"), level: "error", reason: "generic filler" },
  { pattern: p("transform(s|ing)? your life"), level: "error", reason: "generic filler" },
  { pattern: p("navigat(e|ing) the complexit(y|ies)"), level: "error", reason: "generic filler" },
  { pattern: p("your trusted partner"), level: "error", reason: "generic filler" },
  { pattern: p("game[- ]chang(er|ing)"), level: "error", reason: "generic filler" },
  { pattern: p("unleash"), level: "error", reason: "generic filler" },
  { pattern: p("elevate your"), level: "error", reason: "generic filler" },
  { pattern: p("supercharge"), level: "error", reason: "generic filler" },
  { pattern: p("look no further"), level: "error", reason: "generic filler" },

  // Promises the business cannot make.
  {
    pattern: p("guaranteed (returns?|income|results?|outcomes?|retirement|wealth)"),
    level: "error",
    reason: "outcome promise",
  },
  { pattern: p("risk[- ]free"), level: "error", reason: "outcome promise" },
  { pattern: p("never run out of money"), level: "error", reason: "outcome promise" },
  { pattern: p("financial freedom"), level: "error", reason: "outcome promise" },
  {
    pattern: p("you will (have|retire|reach|earn|receive)"),
    level: "error",
    reason: "outcome promise; use conditional language",
  },
  { pattern: p("guarantee[sd]?"), level: "warn", reason: "check it is a negation, not a promise" },

  // Regulatory framing. MISSION 20 is education-first.
  { pattern: p("fiduciary"), level: "error", reason: "implies a regulated relationship" },
  { pattern: p("wealth management"), level: "error", reason: "implies a regulated service" },
  { pattern: p("financial advi[cs]e"), level: "warn", reason: "only in a disclaimer saying we don't give it" },
  { pattern: p("investment advi[cs]e"), level: "warn", reason: "only in a disclaimer saying we don't give it" },
  { pattern: p("advis[eo]r(s|y)?"), level: "warn", reason: "implies a registered adviser" },

  // Culture and terminology.
  { pattern: p("soldiers?"), level: "error", reason: "say 'service members' unless the Army is meant specifically" },
  { pattern: p("thank you for your service"), level: "error", reason: "boilerplate gratitude" },
  { pattern: p("hooah|oorah|hooyah"), level: "error", reason: "branch slang" },
  { pattern: p("(our )?heroes"), level: "warn", reason: "patronizing in most contexts" },
];

export const IGNORE_MARKER = "copy-lint-ignore:";
