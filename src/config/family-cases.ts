/**
 * The words the family portal uses for a case. Every slug here matches a
 * check constraint in supabase/migrations/0002_family_cases.sql; the test
 * beside this file reads the migration and fails if the two drift apart.
 *
 * Statuses are MISSION 20's own steps for following a request through our
 * review. They are not military statuses, and none of them means a command,
 * personnel office or agency has decided anything. The portal says so next
 * to every status it shows.
 */

export type CaseStatus =
  | "inquiry-received"
  | "initial-review"
  | "additional-information-required"
  | "documentation-preparation"
  | "referred-to-authority"
  | "awaiting-official-decision"
  | "guidance-completed"
  | "case-closed";

export type StatusDef = {
  slug: CaseStatus;
  label: string;
  /** What the step means for the family, in their terms. */
  family: string;
  /**
   * The database refuses this status on a retirement or separation case until
   * the service member has confirmed by email.
   */
  needsConsent: boolean;
};

export const caseStatuses: readonly StatusDef[] = [
  {
    slug: "inquiry-received",
    label: "Inquiry received",
    family: "Your request reached us. A person will read it and reply within two weeks.",
    needsConsent: false,
  },
  {
    slug: "initial-review",
    label: "Initial review",
    family: "Someone at MISSION 20 is reading your request and working out which procedure and which office apply.",
    needsConsent: false,
  },
  {
    slug: "additional-information-required",
    label: "Additional information required",
    family: "We need something from you before we can go on. The messages on this page say what.",
    needsConsent: false,
  },
  {
    slug: "documentation-preparation",
    label: "Documentation preparation",
    family:
      "We're helping you work out which of your own papers the office will ask for and how to organize them. We never create, fill in or sign official documents.",
    needsConsent: true,
  },
  {
    slug: "referred-to-authority",
    label: "Referred to appropriate authority",
    family:
      "We've told you which office handles this and how to reach it. MISSION 20 doesn't contact that office for you or submit anything on your behalf.",
    needsConsent: true,
  },
  {
    slug: "awaiting-official-decision",
    label: "Awaiting official decision",
    family:
      "The decision is with the command or agency now. Nobody outside it can speed it up or change it, us included. We'll keep this request open until you hear.",
    needsConsent: true,
  },
  {
    slug: "guidance-completed",
    label: "Guidance completed",
    family: "We've given you everything we can on this. If something changes, send a message and we'll pick it up.",
    needsConsent: false,
  },
  {
    slug: "case-closed",
    label: "Case closed",
    family:
      "This request is closed and can't take new messages. We delete closed requests within 3 days, so copy anything you want to keep. Start a new request if you need help again.",
    needsConsent: false,
  },
];

export const statusBySlug = Object.fromEntries(caseStatuses.map((s) => [s.slug, s])) as Record<CaseStatus, StatusDef>;

export function isCaseStatus(value: unknown): value is CaseStatus {
  return typeof value === "string" && value in statusBySlug;
}

export type CaseCategory = "emergency-leave" | "early-retirement" | "separation-transition" | "documents";

export const caseCategories: ReadonlyArray<{ slug: CaseCategory; code: string; label: string }> = [
  { slug: "emergency-leave", code: "A", label: "Emergency leave" },
  { slug: "early-retirement", code: "B", label: "Early retirement" },
  { slug: "separation-transition", code: "C", label: "Separation and transition" },
  { slug: "documents", code: "D", label: "Family documents" },
];

export type Relationship = "self" | "spouse" | "partner" | "parent" | "child" | "sibling" | "other-family" | "other";

export const relationships: ReadonlyArray<{ slug: Relationship; label: string }> = [
  { slug: "self", label: "I'm the service member" },
  { slug: "spouse", label: "Spouse" },
  { slug: "partner", label: "Partner" },
  { slug: "parent", label: "Parent" },
  { slug: "child", label: "Son or daughter" },
  { slug: "sibling", label: "Brother or sister" },
  { slug: "other-family", label: "Other family" },
  { slug: "other", label: "Someone else, such as a friend or carer" },
];

export type Branch =
  | "army"
  | "navy"
  | "air-force"
  | "marine-corps"
  | "space-force"
  | "coast-guard"
  | "army-national-guard"
  | "air-national-guard"
  | "not-sure";

export const branches: ReadonlyArray<{ slug: Branch; label: string }> = [
  { slug: "army", label: "Army" },
  { slug: "navy", label: "Navy" },
  { slug: "air-force", label: "Air Force" },
  { slug: "marine-corps", label: "Marine Corps" },
  { slug: "space-force", label: "Space Force" },
  { slug: "coast-guard", label: "Coast Guard" },
  { slug: "army-national-guard", label: "Army National Guard" },
  { slug: "air-national-guard", label: "Air National Guard" },
  { slug: "not-sure", label: "Not sure" },
];

export type ConsentState = "not-needed" | "pending" | "confirmed" | "declined" | "expired" | "withdrawn";

export const consentLabels: Record<ConsentState, string> = {
  "not-needed": "Not needed",
  pending: "Waiting for the service member",
  confirmed: "Confirmed by the service member",
  declined: "Declined by the service member",
  expired: "Link expired before an answer",
  withdrawn: "Withdrawn by the service member",
};

/** Mirrors open_family_case: retirement and separation need the member's agreement. */
export function consentNeeded(relationship: Relationship, category: CaseCategory): boolean {
  return relationship !== "self" && (category === "early-retirement" || category === "separation-transition");
}

/** Limits the database enforces, repeated here so forms can say so first. */
export const caseLimits = {
  nameMax: 80,
  summaryMin: 20,
  summaryMax: 2000,
  messageMax: 2000,
  noteMax: 1000,
  casesPerDay: 3,
  openCases: 5,
  messagesPerDay: 30,
  consentDays: 14,
  /**
   * Supplied by MISSION 20 (14 DEC 2026): closed requests are kept for at most
   * three days. An hourly job deletes them (supabase/migrations/0004).
   */
  closedRetentionHours: 72,
  /**
   * Supplied by MISSION 20 (14 DEC 2026): a short record of each closed request
   * (reference, dates, the service member's last answer) is kept for 30 days
   * after it closes. Same hourly job, supabase/migrations/0006.
   */
  closedRecordDays: 30,
  /** F3 documents. Each repeats a limit in supabase/migrations/0007; a unit test checks them. */
  documentsPerCase: 5,
  documentBytes: 10 * 1024 * 1024,
  documentPages: 20,
  documentUploadsPerDay: 10,
  /** How long a link to open a document works. */
  documentLinkSeconds: 300,
  documentLabelMax: 80,
} as const;

/** Why a document couldn't be used. Mirrors the reject_reason check in migration 0007. */
export const documentRejectReasons = [
  "not-supported",
  "too-large",
  "too-many-pages",
  "password",
  "unreadable",
  "interrupted",
] as const;
export type DocumentRejectReason = (typeof documentRejectReasons)[number];
export function isDocumentRejectReason(value: unknown): value is DocumentRejectReason {
  return typeof value === "string" && (documentRejectReasons as readonly string[]).includes(value);
}

/** When a closed request will be gone, at the latest. */
export function deletionDue(closedAt: string): string {
  return new Date(new Date(closedAt).getTime() + caseLimits.closedRetentionHours * 3_600_000).toISOString();
}

export const referencePattern = /^M20-[A-Z2-9]{6}$/;

export function labelFor<T extends string>(list: ReadonlyArray<{ slug: T; label: string }>, slug: string): string {
  return list.find((x) => x.slug === slug)?.label ?? slug;
}
