import "server-only";
import { serverEnv } from "@/lib/env/server";
import { emailCopy } from "@/copy/portal";
import { sendEmail } from "@/lib/email/send";
import type { PortalClient } from "@/lib/supabase/server";

/**
 * Who hears about what. Every email says only that there is something to
 * read and links to the portal; the case itself never leaves the database.
 * A failed email never fails the action that caused it.
 */

const portalUrl = (origin: string, path: string) => new URL(path, origin).toString();

export async function sendConsentRequest(opts: {
  to: string;
  applicantName: string;
  token: string;
  origin: string;
}): Promise<boolean> {
  const url = portalUrl(opts.origin, `/portal/confirm/${opts.token}`);
  return sendEmail({
    to: opts.to,
    subject: emailCopy.consent.subject,
    text: emailCopy.consent.body(opts.applicantName, url),
  });
}

/** Tells the staff inbox about a new case or new activity from a family. */
export async function notifyStaff(kind: "new-case" | "activity", reference: string, origin: string) {
  const to = serverEnv().FAMILY_NOTIFY_TO;
  if (!to) return;
  const url = portalUrl(origin, `/staff/cases/${reference}`);
  const copy = kind === "new-case" ? emailCopy.staffNewCase : emailCopy.staffActivity;
  await sendEmail({ to, subject: copy.subject, text: copy.body(reference, url) });
}

/**
 * Looks up the family's addresses (staff only, through the database) and
 * returns a function that emails them. Look up first, inside the action, and
 * send afterwards: the lookup needs the session, the sending doesn't.
 */
export async function familyRecipients(supabase: PortalClient, caseId: string): Promise<string[]> {
  const { data, error } = await supabase.rpc("family_case_recipients", { p_case_id: caseId });
  if (error || !data) return [];
  return [...new Set(data.map((r) => r.email).filter(Boolean))];
}

/** Emails the family that something changed; `closed` when the change closed the request. */
export async function notifyFamily(recipients: string[], reference: string, origin: string, closed = false) {
  const url = portalUrl(origin, `/portal/cases/${reference}`);
  const copy = closed ? emailCopy.closed : emailCopy.update;
  await Promise.all(recipients.map((to) => sendEmail({ to, subject: copy.subject, text: copy.body(reference, url) })));
}
