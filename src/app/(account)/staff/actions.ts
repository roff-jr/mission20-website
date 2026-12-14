"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { caseLimits, isCaseStatus, referencePattern } from "@/config/family-cases";
import { staffCopy } from "@/copy/portal";
import { caseIdFor } from "@/lib/family/cases";
import { messageSchema } from "@/lib/family/intake";
import { familyRecipients, notifyFamily, sendConsentRequest } from "@/lib/family/notify";
import { requireStaff } from "@/lib/family/session";
import { requestOrigin } from "@/lib/security/rate-limit";
import { portalClient } from "@/lib/supabase/server";

/**
 * Staff changes to a case. Each one is a database function that checks the
 * caller is staff and allowed to touch this case (claimed by them, or an
 * administrator), so a forged form can't do more than the console offers.
 */

export type StaffErrorCode = keyof typeof staffCopy.errors;
export type StaffState = { status: "idle" | "done" } | { status: "error"; code: StaffErrorCode; body?: string };

const known = new Set(Object.keys(staffCopy.errors));
function fail(error: { message?: string; code?: string } | null, body?: string): StaffState {
  const code = error?.code === "23514" ? "failed" : (error?.message ?? "failed");
  return { status: "error", code: (known.has(code) ? code : "failed") as StaffErrorCode, body };
}

const text = (data: FormData, name: string) => {
  const v = data.get(name);
  return typeof v === "string" ? v.trim() : "";
};

async function resolve(reference: string) {
  await requireStaff(`/staff/cases/${reference}`);
  if (!referencePattern.test(reference)) return null;
  return caseIdFor(reference);
}

function refresh(reference: string) {
  revalidatePath(`/staff/cases/${reference}`);
  revalidatePath("/staff");
}

export async function assignAction(reference: string, _: StaffState, data: FormData): Promise<StaffState> {
  const found = await resolve(reference);
  if (!found) return { status: "error", code: "failed" };
  const assignee = text(data, "assignee");
  if (assignee && !z.uuid().safeParse(assignee).success) return { status: "error", code: "not-staff" };

  const supabase = await portalClient();
  // null releases the case. The generated types say string; the function takes null.
  const { error } = await supabase.rpc("staff_assign_family_case", {
    p_case_id: found.id,
    p_assignee: (assignee || null) as string,
  });
  if (error) return fail(error);
  refresh(reference);
  return { status: "done" };
}

export async function setStatusAction(reference: string, _: StaffState, data: FormData): Promise<StaffState> {
  const found = await resolve(reference);
  if (!found) return { status: "error", code: "failed" };
  const status = text(data, "status");
  const note = text(data, "note");
  if (!isCaseStatus(status)) return { status: "error", code: "failed" };
  if (note.length > caseLimits.noteMax || (note && !messageSchema.safeParse(note).success)) {
    return { status: "error", code: "failed", body: note };
  }

  const supabase = await portalClient();
  const { error } = await supabase.rpc("staff_set_family_case_status", {
    p_case_id: found.id,
    p_status: status,
    ...(note ? { p_note: note } : {}),
  });
  if (error) return fail(error, note);

  const recipients = await familyRecipients(supabase, found.id);
  const origin = await requestOrigin();
  after(() => notifyFamily(recipients, reference, origin, status === "case-closed"));
  refresh(reference);
  return { status: "done" };
}

export async function staffMessageAction(
  reference: string,
  internal: boolean,
  _: StaffState,
  data: FormData,
): Promise<StaffState> {
  const found = await resolve(reference);
  if (!found) return { status: "error", code: "failed" };
  const body = text(data, "body");
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) return { status: "error", code: "failed", body };

  const supabase = await portalClient();
  const { error } = await supabase.rpc("post_family_message", {
    p_case_id: found.id,
    p_body: parsed.data,
    p_internal: internal,
  });
  if (error) return fail(error, body);

  if (!internal) {
    const recipients = await familyRecipients(supabase, found.id);
    const origin = await requestOrigin();
    after(() => notifyFamily(recipients, reference, origin));
  }
  refresh(reference);
  return { status: "done" };
}

export async function reissueConsentAction(reference: string, _: StaffState, _data: FormData): Promise<StaffState> {
  void _data;
  const found = await resolve(reference);
  if (!found) return { status: "error", code: "failed" };

  const supabase = await portalClient();
  const { data, error } = await supabase.rpc("staff_reissue_family_consent", { p_case_id: found.id });
  const issued = data?.[0];
  if (error || !issued) return fail(error);

  const sent = await sendConsentRequest({
    to: issued.member_email,
    applicantName: issued.applicant_name,
    token: issued.consent_token,
    origin: await requestOrigin(),
  });
  if (sent) await supabase.rpc("mark_family_consent_emailed", { p_case_id: found.id });
  refresh(reference);
  return sent ? { status: "done" } : { status: "error", code: "failed" };
}
