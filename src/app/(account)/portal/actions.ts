"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { referencePattern } from "@/config/family-cases";
import { accountRoutes } from "@/config/routes";
import { caseIdFor } from "@/lib/family/cases";
import {
  messageSchema,
  parseIntake,
  type IntakeField,
  type IntakeProblem,
  type IntakeValues,
} from "@/lib/family/intake";
import { notifyStaff, sendConsentRequest } from "@/lib/family/notify";
import { getViewer, signInPath } from "@/lib/family/session";
import { requestOrigin } from "@/lib/security/rate-limit";
import { familyPortalConfigured, portalClient } from "@/lib/supabase/server";

/**
 * Every write goes through a database function that checks who's asking,
 * so these actions can't do more than the signed-in person is allowed to.
 * Errors from the database come back as short codes (see the migration).
 */

const text = (data: FormData, name: string) => {
  const v = data.get(name);
  return typeof v === "string" ? v : "";
};

function dbCode(error: { message?: string; code?: string } | null): string {
  if (!error) return "";
  if (error.code === "23514") return "check-failed"; // a CHECK constraint (lengths, identifiers)
  return error.message ?? "";
}

// ---------------------------------------------------------------------------
// New request

export type IntakeState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<IntakeField, IntakeProblem>>; values: IntakeValues }
  | { status: "unavailable" | "failed" | "tooMany"; values: IntakeValues };

export async function openCaseAction(_: IntakeState, data: FormData): Promise<IntakeState> {
  const values: IntakeValues = {
    scam: text(data, "scam"),
    scamAck: text(data, "scamAck"),
    name: text(data, "name"),
    relationship: text(data, "relationship"),
    category: text(data, "category"),
    branch: text(data, "branch"),
    summary: text(data, "summary"),
    memberEmail: text(data, "memberEmail"),
    ackNotOfficial: text(data, "ackNotOfficial"),
    ackNotLegal: text(data, "ackNotLegal"),
    ackNoIdentifiers: text(data, "ackNoIdentifiers"),
  };
  if (!familyPortalConfigured()) return { status: "unavailable", values };

  const viewer = await getViewer();
  if (!viewer) redirect(signInPath(accountRoutes.portalNew.path));

  const parsed = parseIntake(values, viewer.email);
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors, values };
  const intake = parsed.intake;

  const supabase = await portalClient();
  const { data: rows, error } = await supabase.rpc("open_family_case", {
    p_applicant_name: intake.name,
    p_relationship: intake.relationship,
    p_category: intake.category,
    p_branch: intake.branch,
    p_summary: intake.summary,
    ...(intake.memberEmail ? { p_member_email: intake.memberEmail } : {}),
  });
  const code = dbCode(error);
  if (code === "too-many-cases") return { status: "tooMany", values };
  if (code === "member-email-invalid") return { status: "invalid", errors: { memberEmail: "invalid" }, values };
  if (code === "member-email-is-yours") return { status: "invalid", errors: { memberEmail: "isYours" }, values };
  if (code === "check-failed") return { status: "invalid", errors: { summary: "sensitive" }, values };
  const created = rows?.[0];
  if (error || !created) return { status: "failed", values };

  const origin = await requestOrigin();
  let consent = "";
  if (created.consent_token && intake.memberEmail) {
    const sent = await sendConsentRequest({
      to: intake.memberEmail,
      applicantName: intake.name,
      token: created.consent_token,
      origin,
    });
    if (sent) await supabase.rpc("mark_family_consent_emailed", { p_case_id: created.case_id });
    consent = sent ? "sent" : "unsent";
  }
  after(() => notifyStaff("new-case", created.reference, origin));

  revalidatePath(accountRoutes.portal.path);
  const query = new URLSearchParams({ new: "1", ...(consent ? { consent } : {}) });
  redirect(`/portal/cases/${created.reference}?${query}` as Route);
}

// ---------------------------------------------------------------------------
// Messages from the family

export type MessageState =
  { status: "idle" | "sent" } | { status: "invalid" | "sensitive" | "closed" | "tooMany" | "failed"; body: string };

export async function postMessageAction(reference: string, _: MessageState, data: FormData): Promise<MessageState> {
  const body = text(data, "body");
  if (!referencePattern.test(reference) || !familyPortalConfigured()) return { status: "failed", body };
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath(`/portal/cases/${reference}`));

  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    const sensitive = parsed.error.issues.some((i) => i.message === "sensitive");
    return { status: sensitive ? "sensitive" : "invalid", body };
  }
  const found = await caseIdFor(reference);
  if (!found) return { status: "failed", body };

  const supabase = await portalClient();
  const { error } = await supabase.rpc("post_family_message", { p_case_id: found.id, p_body: parsed.data });
  const code = dbCode(error);
  if (code === "case-closed") return { status: "closed", body };
  if (code === "too-many-messages") return { status: "tooMany", body };
  if (code === "check-failed") return { status: "sensitive", body };
  if (error) return { status: "failed", body };

  const origin = await requestOrigin();
  after(() => notifyStaff("activity", reference, origin));
  revalidatePath(`/portal/cases/${reference}`);
  return { status: "sent" };
}

// ---------------------------------------------------------------------------
// The service member's answer to a consent link

export type ConsentState =
  { status: "idle" } | { status: "done"; answer: "confirmed" | "declined" } | { status: "failed" };

export async function answerConsentAction(token: string, _: ConsentState, data: FormData): Promise<ConsentState> {
  const answer = text(data, "answer");
  if (!/^[0-9a-f]{64}$/.test(token) || (answer !== "confirmed" && answer !== "declined")) return { status: "failed" };
  if (!familyPortalConfigured()) return { status: "failed" };
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath(`/portal/confirm/${token}`));

  const supabase = await portalClient();
  const { data: reference, error } = await supabase.rpc("answer_family_consent", { p_token: token, p_answer: answer });
  if (error || !reference) return { status: "failed" };

  const origin = await requestOrigin();
  after(() => notifyStaff("activity", reference, origin));
  revalidatePath(accountRoutes.portal.path);
  return { status: "done", answer };
}

// ---------------------------------------------------------------------------
// The service member withdraws their agreement

export type WithdrawState = { status: "idle" } | { status: "error"; code: "confirm" | "failed" };

export async function withdrawConsentAction(
  reference: string,
  _: WithdrawState,
  data: FormData,
): Promise<WithdrawState> {
  if (!referencePattern.test(reference) || !familyPortalConfigured()) return { status: "error", code: "failed" };
  if (data.get("confirm") !== "on") return { status: "error", code: "confirm" };
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath(`/portal/cases/${reference}`));

  const found = await caseIdFor(reference);
  if (!found) return { status: "error", code: "failed" };
  const supabase = await portalClient();
  const { data: withdrawn, error } = await supabase.rpc("withdraw_family_consent", { p_case_id: found.id });
  if (error || !withdrawn) return { status: "error", code: "failed" };

  const origin = await requestOrigin();
  after(() => notifyStaff("activity", withdrawn, origin));
  revalidatePath(accountRoutes.portal.path);
  // The request is no longer theirs to see, so go back to the list.
  redirect(`${accountRoutes.portal.path}?withdrawn=1` as Route);
}
