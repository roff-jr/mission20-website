"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { emails } from "@/copy/portal";
import { sendEmail } from "@/lib/email/send";
import { dbMessage } from "@/lib/portal/db-errors";
import { emailTeam } from "@/lib/portal/notify";
import { getViewer, signInPath } from "@/lib/portal/session";
import { applicationPayload, applicationSchema, fieldErrors, type FieldErrors } from "@/lib/portal/validate";
import { requestOrigin } from "@/lib/security/rate-limit";
import { portalClient } from "@/lib/supabase/server";

export type SubmitResult =
  | { status: "done"; reference: string; emailedTo: string | null }
  | { status: "error"; errors?: FieldErrors; message?: string };

/**
 * Sends an application. The database makes the application, the service
 * member's details, the case and its reference together, or none of them, and
 * the same form sent twice makes one case.
 */
export async function submitApplicationAction(form: FormData): Promise<SubmitResult> {
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath("/portal/apply"));
  const parsed = applicationSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error) };

  const supabase = await portalClient();
  const { data, error } = await supabase.rpc("submit_application", { p: applicationPayload(parsed.data) });
  const made = data?.[0];
  if (error || !made) return { status: "error", message: dbMessage(error) };
  if (!made.is_new) return { status: "done", reference: made.reference, emailedTo: null };

  const origin = await requestOrigin();
  after(() => emailTeam("application", made.reference, origin));
  // Sent before answering, so the page only says an email went out if it did.
  // It goes to the confirmed account address, never to one typed in the form.
  const mail = emails.applicationReceived(made.reference, `${origin}/portal/cases/${made.reference}`);
  const emailed = await sendEmail({ to: viewer.email, ...mail });
  return { status: "done", reference: made.reference, emailedTo: emailed ? viewer.email : null };
}
