import "server-only";
import { referencePattern } from "@/config/family-cases";
import type { Row } from "@/lib/supabase/database.types";
import { portalClient } from "@/lib/supabase/server";
import type { Viewer } from "./session";

/**
 * Reads for the portal and the console. Row level security decides what
 * comes back; the filters here only choose which of the visible rows a page
 * wants. Nothing is cached: case pages must show the current state.
 */

export type CaseRow = Row<"family_cases">;
export type EventRow = Row<"family_case_events">;
export type MessageRow = Row<"family_case_messages">;

const listColumns =
  "id, reference, category, status, consent, applicant_id, member_id, assigned_to, created_at, updated_at, closed_at" as const;
export type CaseSummary = Pick<
  CaseRow,
  | "id"
  | "reference"
  | "category"
  | "status"
  | "consent"
  | "applicant_id"
  | "member_id"
  | "assigned_to"
  | "created_at"
  | "updated_at"
  | "closed_at"
>;

/** Cases the viewer made, or confirmed as the service member. */
export async function familyCases(viewer: Viewer): Promise<CaseSummary[]> {
  const supabase = await portalClient();
  const { data, error } = await supabase
    .from("family_cases")
    .select(listColumns)
    .or(`applicant_id.eq.${viewer.id},member_id.eq.${viewer.id}`)
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("family cases: read failed");
  return data;
}

/** Open cases and those closed in the last 30 days, for the staff queue. */
export async function staffQueue(): Promise<CaseSummary[]> {
  const supabase = await portalClient();
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("family_cases")
    .select(listColumns)
    .or(`closed_at.is.null,closed_at.gte.${since}`)
    .order("updated_at", { ascending: true })
    .limit(500);
  if (error) throw new Error("staff queue: read failed");
  return data;
}

export type CaseDetail = {
  row: CaseRow;
  events: EventRow[];
  messages: MessageRow[];
};

/** One case by its reference, or null when it doesn't exist or isn't the viewer's to see. */
export async function caseByReference(reference: string): Promise<CaseDetail | null> {
  if (!referencePattern.test(reference)) return null;
  const supabase = await portalClient();
  const { data: row, error } = await supabase.from("family_cases").select("*").eq("reference", reference).maybeSingle();
  if (error) throw new Error("family case: read failed");
  if (!row) return null;
  const [events, messages] = await Promise.all([
    supabase.from("family_case_events").select("*").eq("case_id", row.id).order("created_at").limit(500),
    supabase.from("family_case_messages").select("*").eq("case_id", row.id).order("created_at").limit(1000),
  ]);
  if (events.error || messages.error) throw new Error("family case: read failed");
  return { row, events: events.data, messages: messages.data };
}

export type StaffMember = { id: string; name: string };

/** Staff and administrators, for assignment. RLS shows these rows to staff only. */
export async function staffMembers(): Promise<StaffMember[]> {
  const supabase = await portalClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, role")
    .in("role", ["staff", "admin"])
    .order("display_name");
  return (data ?? []).map((p) => ({ id: p.id, name: p.display_name ?? `Staff ${p.id.slice(0, 6)}` }));
}

/** The case's id for a reference the viewer can see, for actions. */
export async function caseIdFor(reference: string): Promise<{ id: string; reference: string } | null> {
  if (!referencePattern.test(reference)) return null;
  const supabase = await portalClient();
  const { data } = await supabase.from("family_cases").select("id, reference").eq("reference", reference).maybeSingle();
  return data;
}
