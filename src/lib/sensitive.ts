/**
 * Detects text that looks like highly sensitive identifiers, so forms can
 * warn before anyone submits them. MISSION 20 never needs these. The server
 * redacts them too (Phase 07); this is the early, friendly warning.
 */
export type SensitiveKind = "ssn" | "long-number";

const SSN = /\b(?!000|666|9\d\d)\d{3}[- ]?(?!00)\d{2}[- ]?(?!0000)\d{4}\b/;
/** 12+ digits, allowing spaces or dashes: card, bank or account numbers. */
const LONG_NUMBER = /\b(?:\d[ -]?){12,19}\b/;

export function detectSensitive(text: string): SensitiveKind | null {
  if (LONG_NUMBER.test(text)) return "long-number";
  if (SSN.test(text)) return "ssn";
  return null;
}

export const sensitiveMessage: Record<SensitiveKind, string> = {
  ssn: "This looks like a Social Security number. Please remove it. We never need it, and we won't ask for it.",
  "long-number":
    "This looks like an account or card number. Please remove it. We never need financial account details.",
};
