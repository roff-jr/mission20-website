import "server-only";
import { cache } from "react";
import { referencePattern } from "@/config/portal";
import type { FnRow, Row } from "@/lib/supabase/database.types";
import { portalClient } from "@/lib/supabase/server";

/**
 * Everything the portal reads. Each query runs as the signed-in person, and
 * row level security decides which rows come back, so none of these functions
 * takes "whose" as an argument it has to be trusted with.
 */

export type Conversation = FnRow<"list_conversations">;
export type CaseListItem = FnRow<"list_cases">;
export type ApplicantListItem = FnRow<"list_applicants">;
export type MessageRow = Pick<
  Row<"case_messages">,
  "id" | "sender_kind" | "sender_name" | "kind" | "body" | "created_at" | "read_at"
>;
export type DocumentRow = Pick<
  Row<"case_documents">,
  | "id"
  | "case_id"
  | "uploaded_by"
  | "label"
  | "about"
  | "status"
  | "reject_reason"
  | "pages"
  | "bytes"
  | "created_at"
  | "ready_at"
>;
export type NotificationRow = Pick<
  Row<"notifications">,
  "id" | "audience" | "kind" | "reference" | "detail" | "subject_id" | "created_at" | "read_at"
>;

function read<R extends { data: unknown; error: { message: string } | null }>(
  result: R,
  what: string,
): NonNullable<R["data"]> {
  // The page's error screen shows; the log says which read failed and nothing about whom.
  if (result.error || result.data === null) throw new Error(`portal: could not read ${what}`);
  return result.data as NonNullable<R["data"]>;
}

const caseSelect = `id, reference, status, status_changed_at, assigned_to, assigned_name, next_steps,
  authorization_state, latest_kind, latest_at, created_at, applicant_id,
  applications!inner (id, applying_for, relationship, applicant_name, applicant_email, applicant_phone,
    applicant_country, assistance_type, situation, submitted_at,
    service_member_profiles!inner (full_name, branch, branch_other, country, service_status, years_of_service, rank,
      retirement_status, estimated_retirement))` as const;

/** The signed-in applicant's own cases, newest first. */
export const myCases = cache(async (viewerId: string) => {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("cases")
      .select(caseSelect)
      .eq("applicant_id", viewerId)
      .order("created_at", { ascending: false }),
    "cases",
  );
});
export type CaseDetail = Awaited<ReturnType<typeof myCases>>[number];

/** One case by its reference, or null when it doesn't exist or isn't theirs to see. Both look the same. */
export const caseByReference = cache(async (reference: string): Promise<CaseDetail | null> => {
  if (!referencePattern.test(reference)) return null;
  const supabase = await portalClient();
  const { data, error } = await supabase.from("cases").select(caseSelect).eq("reference", reference).maybeSingle();
  if (error) throw new Error("portal: could not read a case");
  return data;
});

export async function caseMessages(caseId: string): Promise<MessageRow[]> {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("case_messages")
      .select("id, sender_kind, sender_name, kind, body, created_at, read_at")
      .eq("case_id", caseId)
      .order("id"),
    "messages",
  );
}

export async function statusHistory(caseId: string) {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("case_status_history")
      .select("id, from_status, to_status, note, created_at")
      .eq("case_id", caseId)
      .order("id", { ascending: false }),
    "status history",
  );
}

export async function caseRequests(caseId: string) {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("case_requests")
      .select("id, body, due_on, created_at, completed_at")
      .eq("case_id", caseId)
      .order("id", { ascending: false }),
    "requests",
  );
}

const documentSelect =
  "id, case_id, uploaded_by, label, about, status, reject_reason, pages, bytes, created_at, ready_at" as const;

export async function caseDocuments(caseId: string): Promise<DocumentRow[]> {
  const supabase = await portalClient();
  return read(
    await supabase.from("case_documents").select(documentSelect).eq("case_id", caseId).order("created_at"),
    "documents",
  );
}

/** Every document on the applicant's own cases, with the case each belongs to. */
export async function myDocuments(viewerId: string) {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("case_documents")
      .select(`${documentSelect}, cases!inner (reference, status, applicant_id)`)
      .eq("cases.applicant_id", viewerId)
      .order("created_at", { ascending: false }),
    "documents",
  );
}

export async function conversations(
  as: "applicant" | "admin",
  filter: { search?: string; unread?: boolean } = {},
): Promise<Conversation[]> {
  const supabase = await portalClient();
  return read(
    await supabase.rpc("list_conversations", {
      p_as: as,
      p_search: filter.search || undefined,
      p_unread: filter.unread ?? false,
      p_limit: 200,
    }),
    "conversations",
  );
}

/** Everything the applicant has written, newest first. */
export async function mySentMessages(viewerId: string) {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("case_messages")
      .select("id, body, created_at, read_at, cases!inner (reference, applicant_id)")
      .eq("sender_id", viewerId)
      .eq("sender_kind", "applicant")
      .eq("cases.applicant_id", viewerId)
      .order("id", { ascending: false })
      .limit(200),
    "sent messages",
  );
}

export async function myNotifications(as: "applicant" | "admin", limit = 100): Promise<NotificationRow[]> {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("notifications")
      .select("id, audience, kind, reference, detail, subject_id, created_at, read_at")
      .eq("audience", as)
      .order("id", { ascending: false })
      .limit(limit),
    "notifications",
  );
}

export async function unreadCounts(as: "applicant" | "admin"): Promise<{ messages: number; notifications: number }> {
  const supabase = await portalClient();
  const [row] = read(await supabase.rpc("my_unread", { p_as: as }), "unread counts");
  return { messages: row?.messages ?? 0, notifications: row?.notifications ?? 0 };
}

export async function myProfile(viewerId: string) {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("applicant_profiles")
      .select("account_number, full_name, email, phone, country, created_at, confirmed_at")
      .eq("id", viewerId)
      .single(),
    "profile",
  );
}

// The administrator pages ------------------------------------------------------------------------

export type CaseFilter = { search?: string; status?: string; owner?: string; page?: number };
export const pageSize = 25;

export async function listCases({ search, status, owner, page = 1 }: CaseFilter): Promise<CaseListItem[]> {
  const supabase = await portalClient();
  return read(
    await supabase.rpc("list_cases", {
      p_search: search || undefined,
      p_status: status || undefined,
      p_owner: owner || undefined,
      p_limit: pageSize,
      p_offset: (page - 1) * pageSize,
    }),
    "cases",
  );
}

export async function listApplicants(search?: string, page = 1): Promise<ApplicantListItem[]> {
  const supabase = await portalClient();
  return read(
    await supabase.rpc("list_applicants", {
      p_search: search || undefined,
      p_limit: pageSize,
      p_offset: (page - 1) * pageSize,
    }),
    "applicants",
  );
}

export async function applicantByAccount(accountNumber: string) {
  const supabase = await portalClient();
  const { data, error } = await supabase
    .from("applicant_profiles")
    .select("id, account_number, full_name, email, phone, country, created_at, confirmed_at")
    .eq("account_number", accountNumber)
    .maybeSingle();
  if (error) throw new Error("portal: could not read an applicant");
  return data;
}

export async function casesOfApplicant(applicantId: string) {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("cases")
      .select(caseSelect)
      .eq("applicant_id", applicantId)
      .order("created_at", { ascending: false }),
    "cases",
  );
}

export async function caseNotes(caseId: string) {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("case_notes")
      .select("id, author_name, body, created_at")
      .eq("case_id", caseId)
      .order("id", { ascending: false }),
    "notes",
  );
}

export async function caseAuthorizations(caseId: string) {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("case_authorizations")
      .select(
        "id, member_email, created_at, emailed_at, expires_at, answer, answered_at, signed_name, withdrawn_at, basis",
      )
      .eq("case_id", caseId)
      .order("id", { ascending: false }),
    "authorizations",
  );
}

export type AuditRow = Pick<
  Row<"audit_logs">,
  "id" | "created_at" | "actor_kind" | "actor_name" | "action" | "reference" | "detail"
>;

export async function auditLog(filter: { caseId?: string; reference?: string; page?: number }): Promise<AuditRow[]> {
  const supabase = await portalClient();
  const from = ((filter.page ?? 1) - 1) * 50;
  let query = supabase
    .from("audit_logs")
    .select("id, created_at, actor_kind, actor_name, action, reference, detail")
    .order("id", { ascending: false })
    .range(from, from + 49);
  if (filter.caseId) query = query.eq("case_id", filter.caseId);
  if (filter.reference) query = query.eq("reference", filter.reference);
  return read(await query, "audit log");
}

/** People a case can be assigned to. */
export async function teamMembers() {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("profiles")
      .select("id, display_name, role")
      .in("role", ["staff", "admin"])
      .order("display_name"),
    "team",
  );
}

/** Requests to applicants that are still open, the most overdue first. */
export async function openRequests() {
  const supabase = await portalClient();
  return read(
    await supabase
      .from("case_requests")
      .select(
        "id, body, due_on, created_at, cases!inner (id, reference, status, assigned_name, applications!inner (applicant_name))",
      )
      .is("completed_at", null)
      .order("due_on", { ascending: true, nullsFirst: false })
      .order("id")
      .limit(200),
    "follow-ups",
  );
}

/** Who opened a case. Null when row level security keeps the profile from this team member. */
export async function applicantById(id: string) {
  const supabase = await portalClient();
  const { data } = await supabase.from("applicant_profiles").select("account_number").eq("id", id).maybeSingle();
  return data;
}

export async function accountNumbers(ids: string[]): Promise<Map<string, string>> {
  if (!ids.length) return new Map();
  const supabase = await portalClient();
  const { data } = await supabase
    .from("applicant_profiles")
    .select("id, account_number")
    .in("id", [...new Set(ids)]);
  return new Map((data ?? []).map((p) => [p.id, p.account_number]));
}
