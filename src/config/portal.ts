/**
 * The applicant portal's fixed lists. The values are stored in the database,
 * whose CHECK constraints (supabase/migrations/0010 and 0011) hold the same
 * ones, so change both together.
 */
import type { StatusState } from "@/components/ui/Status";

type Option<T extends string = string> = { value: T; label: string };

const values = <T extends string>(options: ReadonlyArray<Option<T>>) => options.map((o) => o.value) as [T, ...T[]];
const labels = <T extends string>(options: ReadonlyArray<Option<T>>) =>
  Object.fromEntries(options.map((o) => [o.value, o.label])) as Record<T, string>;

/** "Who are you applying for?" */
export const applyingFor = [
  { value: "self", label: "Myself" },
  { value: "spouse", label: "Husband or wife" },
  { value: "parent", label: "Father or mother" },
  { value: "child", label: "Son or daughter" },
  { value: "other-family", label: "Another family member" },
  { value: "other", label: "Friend or someone else" },
] as const satisfies readonly Option[];
export type ApplyingFor = (typeof applyingFor)[number]["value"];
export const applyingForValues = values(applyingFor);
export const applyingForLabel = labels(applyingFor);

/** The exact words offered for close family. The last two groups are typed in. */
export const relationshipChoices: Partial<Record<ApplyingFor, readonly string[]>> = {
  spouse: ["Husband", "Wife"],
  parent: ["Father", "Mother"],
  child: ["Son", "Daughter"],
};

export const branches = [
  { value: "army", label: "Army" },
  { value: "navy", label: "Navy" },
  { value: "air-force", label: "Air Force" },
  { value: "marine-corps", label: "Marine Corps" },
  { value: "space-force", label: "Space Force" },
  { value: "coast-guard", label: "Coast Guard" },
  { value: "army-national-guard", label: "Army National Guard" },
  { value: "air-national-guard", label: "Air National Guard" },
  { value: "other", label: "Another branch or another country's forces" },
  { value: "not-sure", label: "I'm not sure" },
] as const satisfies readonly Option[];
export const branchValues = values(branches);
export const branchLabel = labels(branches);

export const serviceStatuses = [
  { value: "active", label: "Serving on active duty" },
  { value: "reserve-guard", label: "In the Reserve or National Guard" },
  { value: "retired", label: "Retired" },
  { value: "separated", label: "Left the service without retiring" },
  { value: "deceased", label: "Deceased" },
  { value: "not-sure", label: "I'm not sure" },
] as const satisfies readonly Option[];
export const serviceStatusValues = values(serviceStatuses);
export const serviceStatusLabel = labels(serviceStatuses);

export const retirementStatuses = [
  { value: "not-started", label: "Nothing started yet" },
  { value: "planning", label: "Planning to retire" },
  { value: "request-submitted", label: "Retirement request submitted" },
  { value: "date-set", label: "Retirement date set" },
  { value: "retired", label: "Already retired" },
  { value: "not-sure", label: "I'm not sure" },
] as const satisfies readonly Option[];
export const retirementStatusValues = values(retirementStatuses);
export const retirementStatusLabel = labels(retirementStatuses);
/** Answers for which an estimated retirement date makes sense. */
export const retirementDateApplies: readonly string[] = ["planning", "request-submitted", "date-set"];

export const assistanceTypes = [
  { value: "retirement-information", label: "Military Retirement Information" },
  { value: "eligibility", label: "Retirement Eligibility Guidance" },
  { value: "benefits", label: "Retirement Benefits Information" },
  { value: "financial-planning", label: "Financial and Retirement Planning" },
  { value: "survivor-family", label: "Survivor and Family Benefits Information" },
  { value: "transition", label: "Post-Service Transition Assistance" },
  { value: "other", label: "Other Retirement-Related Assistance" },
] as const satisfies readonly Option[];
export const assistanceValues = values(assistanceTypes);
export const assistanceLabel = labels(assistanceTypes);

/**
 * MISSION 20's own case statuses. None of them says that anything was
 * approved, because approval belongs to the military authority.
 */
export const caseStatuses = [
  { value: "submitted", label: "Submitted", lamp: "pending" },
  { value: "under-review", label: "Under Review", lamp: "ready" },
  { value: "more-information-required", label: "More Information Required", lamp: "review" },
  { value: "consultation-pending", label: "Consultation Pending", lamp: "ahead" },
  { value: "in-progress", label: "In Progress", lamp: "ready" },
  { value: "completed", label: "Completed", lamp: "complete" },
  { value: "closed", label: "Closed", lamp: "idle" },
] as const satisfies ReadonlyArray<Option & { lamp: StatusState }>;
export type CaseStatus = (typeof caseStatuses)[number]["value"];
export const caseStatusLabel = labels(caseStatuses);
export const caseStatusLamp = Object.fromEntries(caseStatuses.map((s) => [s.value, s.lamp])) as Record<
  CaseStatus,
  StatusState
>;
/** Everything an administrator can set. A case is "Submitted" only at the start. */
export const settableStatuses = caseStatuses.filter((s) => s.value !== "submitted");
export function isCaseStatus(value: unknown): value is CaseStatus {
  return typeof value === "string" && value in caseStatusLabel;
}

export type AuthorizationState = "not-needed" | "none" | "pending" | "confirmed" | "declined" | "withdrawn";
export type MessageKind = "message" | "update" | "information-request";

export const documentRejectReasons = [
  "not-supported",
  "too-large",
  "too-many-pages",
  "password",
  "unreadable",
  "interrupted",
] as const;
export type DocumentRejectReason = (typeof documentRejectReasons)[number];

export const portalLimits = {
  nameMax: 100,
  passwordMin: 10,
  /** bcrypt reads no further than 72 bytes. */
  passwordMax: 72,
  situationMin: 30,
  situationMax: 5000,
  messageMax: 4000,
  noteMax: 4000,
  statusNoteMax: 1000,
  documentLabelMax: 80,
  documentBytes: 10 * 1024 * 1024,
  documentPages: 20,
  documentLinkSeconds: 300,
  documentsPerApplication: 5,
  documentsPerCase: 15,
} as const;

/** M20-2026-00001 */
export const referencePattern = /^M20-\d{4}-\d{5,}$/;
/** M20-A00001 */
export const accountPattern = /^M20-A\d{5,}$/;

/** How often an open page asks for news. */
export const polling = { conversationMs: 5_000, elsewhereMs: 25_000 } as const;
