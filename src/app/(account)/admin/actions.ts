"use server";

import { refresh } from "next/cache";
import { caseStatusLabel, isCaseStatus, portalLimits, referencePattern } from "@/config/portal";
import { actionErrors, emails } from "@/copy/portal";
import { emailConfigured, sendEmail } from "@/lib/email/send";
import { caseByReference } from "@/lib/portal/data";
import { dbMessage } from "@/lib/portal/db-errors";
import { isId } from "@/lib/portal/documents/paths";
import type { FormState } from "@/lib/portal/forms";
import { emailApplicant } from "@/lib/portal/notify";
import { getViewer } from "@/lib/portal/session";
import { boundedText, email as emailRule } from "@/lib/portal/validate";
import { requestOrigin } from "@/lib/security/rate-limit";
import { portalClient } from "@/lib/supabase/server";

/**
 * What administrators do to a case. Each action checks the role here and the
 * database checks it again for the case in question.
 */

const wrong = (message: string, values?: Record<string, string>): FormState => ({ status: "error", message, values });
const field = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
};

/** The case a form is about, if the caller is on the team and may see it. */
async function openCase(form: FormData) {
  const viewer = await getViewer();
  const reference = field(form, "reference");
  if (!viewer?.isTeam || !referencePattern.test(reference)) return null;
  const found = await caseByReference(reference);
  return found && found.applicant_id !== viewer.id ? { viewer, found, supabase: await portalClient() } : null;
}

export async function setStatusAction(_prev: FormState, form: FormData): Promise<FormState> {
  const open = await openCase(form);
  if (!open) return wrong(actionErrors["not-found"]);
  const status = field(form, "status");
  const note = field(form, "note");
  const values = { status, note };
  if (!isCaseStatus(status) || status === "submitted")
    return { status: "error", errors: { status: "Choose a status." }, values };
  if (note) {
    const checked = boundedText(portalLimits.statusNoteMax, "").safeParse(note);
    if (!checked.success) return { status: "error", errors: { note: checked.error.issues[0].message }, values };
  }
  const { error } = await open.supabase.rpc("set_case_status", {
    p_case_id: open.found.id,
    p_status: status,
    p_note: note || undefined,
  });
  if (error) return wrong(dbMessage(error), values);

  const emailed = await emailApplicant(
    open.found.id,
    open.found.reference,
    { kind: "status", status },
    await requestOrigin(),
  );
  refresh();
  return {
    status: "done",
    message: `Status changed to ${caseStatusLabel[status]}. The applicant has a notification${emailed ? " and an email" : ", but no email went out"}.`,
  };
}

export async function assignAction(_prev: FormState, form: FormData): Promise<FormState> {
  const open = await openCase(form);
  if (!open) return wrong(actionErrors["not-found"]);
  const to = field(form, "assignee");
  if (to && !isId(to)) return wrong(actionErrors["unknown-assignee"]);
  const { error } = await open.supabase.rpc("assign_case", {
    p_case_id: open.found.id,
    // The function takes null to unassign; the generated types don't know that.
    p_assignee: (to || null) as string,
  });
  if (error) return wrong(dbMessage(error), { assignee: to });
  refresh();
  return { status: "done", message: to ? "Case assigned." : "Case unassigned.", values: { assignee: to } };
}

export async function nextStepsAction(_prev: FormState, form: FormData): Promise<FormState> {
  const open = await openCase(form);
  if (!open) return wrong(actionErrors["not-found"]);
  const next = field(form, "next");
  if (next) {
    const checked = boundedText(1000, "").safeParse(next);
    if (!checked.success)
      return { status: "error", errors: { next: checked.error.issues[0].message }, values: { next } };
  }
  const { error } = await open.supabase.rpc("set_case_next_steps", { p_case_id: open.found.id, p_next_steps: next });
  if (error) return wrong(dbMessage(error), { next });
  refresh();
  return {
    status: "done",
    message: next ? "Saved. The applicant sees this on the case." : "Cleared. The applicant sees the standard text.",
    values: { next },
  };
}

export async function addNoteAction(_prev: FormState, form: FormData): Promise<FormState> {
  const open = await openCase(form);
  if (!open) return wrong(actionErrors["not-found"]);
  const note = field(form, "note");
  const checked = boundedText(portalLimits.noteMax, "Write a note first.").safeParse(note);
  if (!checked.success) return { status: "error", errors: { note: checked.error.issues[0].message }, values: { note } };
  const { error } = await open.supabase.rpc("add_case_note", { p_case_id: open.found.id, p_body: checked.data });
  if (error) return wrong(dbMessage(error), { note });
  refresh();
  return { status: "done", message: "Note added." };
}

export async function followUpAction(form: FormData): Promise<void> {
  const viewer = await getViewer();
  const id = field(form, "request");
  if (!viewer?.isTeam || !/^\d{1,15}$/.test(id)) return;
  const supabase = await portalClient();
  await supabase.rpc("set_case_request_done", { p_id: Number(id), p_done: field(form, "done") === "1" });
  refresh();
}

/** Emails the service member a private link to say yes or no. */
export async function requestAuthorizationAction(_prev: FormState, form: FormData): Promise<FormState> {
  const open = await openCase(form);
  if (!open) return wrong(actionErrors["not-found"]);
  const values = { memberEmail: field(form, "memberEmail") };
  if (!emailConfigured())
    return wrong("Email isn't set up on this site yet, so the service member can't be asked this way.", values);
  const to = emailRule.safeParse(values.memberEmail);
  if (!to.success) return { status: "error", errors: { memberEmail: to.error.issues[0].message }, values };
  const { data: token, error } = await open.supabase.rpc("request_case_authorization", {
    p_case_id: open.found.id,
    p_member_email: to.data,
  });
  if (error || !token) return wrong(dbMessage(error), values);
  const url = `${await requestOrigin()}/portal/authorize/${token}`;
  const sent = await sendEmail({
    to: to.data,
    ...emails.authorizationRequest(open.found.applications.applicant_name, url),
  });
  if (sent) await open.supabase.rpc("mark_authorization_emailed", { p_case_id: open.found.id });
  refresh();
  return sent
    ? { status: "done", message: `We emailed ${to.data}. The link lasts 14 days.` }
    : wrong("The email didn't go out, so the service member hasn't been asked. Please try again.", values);
}

/** Records authority seen on paper, such as a power of attorney. */
export async function recordAuthorizationAction(_prev: FormState, form: FormData): Promise<FormState> {
  const open = await openCase(form);
  if (!open) return wrong(actionErrors["not-found"]);
  const basis = field(form, "basis");
  const checked = boundedText(500, "Say what you saw.").safeParse(basis);
  if (!checked.success || checked.data.length < 5)
    return {
      status: "error",
      errors: {
        basis: checked.success ? "Say what you saw, in at least a few words." : checked.error.issues[0].message,
      },
      values: { basis },
    };
  if (form.get("seen") !== "on")
    return { status: "error", errors: { seen: "Confirm you've seen it in writing." }, values: { basis } };
  const { error } = await open.supabase.rpc("record_case_authorization", {
    p_case_id: open.found.id,
    p_basis: checked.data,
  });
  if (error) return wrong(dbMessage(error), { basis });
  refresh();
  return { status: "done", message: "Recorded. The applicant has been notified." };
}

export async function displayNameAction(_prev: FormState, form: FormData): Promise<FormState> {
  const viewer = await getViewer();
  const name = field(form, "name");
  if (!viewer?.isTeam) return wrong(actionErrors["not-found"]);
  const checked = boundedText(60, "Enter a name.").safeParse(name);
  if (!checked.success) return { status: "error", errors: { name: checked.error.issues[0].message }, values: { name } };
  const supabase = await portalClient();
  const { error } = await supabase.rpc("update_my_display_name", { p_name: checked.data });
  if (error) return wrong(dbMessage(error), { name });
  refresh();
  return { status: "done", message: "Saved. Applicants see this name on your replies.", values: { name } };
}
