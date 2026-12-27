import "server-only";
import { emails } from "@/copy/portal";
import { sendEmail } from "@/lib/email/send";
import { serverEnv } from "@/lib/env/server";
import { portalClient } from "@/lib/supabase/server";

/**
 * Emails about cases. They carry the case number and a link, never what was
 * written: the details stay behind the sign-in. In-app notifications don't
 * depend on any of this; the database writes those itself.
 */
export function teamInbox(): string | undefined {
  const env = serverEnv();
  return env.PORTAL_NOTIFY_TO ?? env.FAMILY_NOTIFY_TO;
}

export async function emailTeam(kind: "application" | "message", reference: string, origin: string): Promise<boolean> {
  const to = teamInbox();
  if (!to) return false;
  const url = `${origin}/admin/${kind === "application" ? "cases" : "messages"}/${reference}`;
  return sendEmail({
    to,
    ...(kind === "application" ? emails.adminNewApplication : emails.adminMessage)(reference, url),
  });
}

type ApplicantNews = { kind: "message" | "information-request" } | { kind: "status"; status: string };

/** Called by an administrator's action, so the address is read as that administrator. */
export async function emailApplicant(
  caseId: string,
  reference: string,
  news: ApplicantNews,
  origin: string,
): Promise<boolean> {
  const supabase = await portalClient();
  const { data: to } = await supabase.rpc("case_applicant_email", { p_case_id: caseId });
  if (!to) return false;
  const mail =
    news.kind === "status"
      ? emails.status(reference, news.status, `${origin}/portal/cases/${reference}`)
      : news.kind === "information-request"
        ? emails.informationRequest(reference, `${origin}/portal/messages/${reference}`)
        : emails.message(reference, `${origin}/portal/messages/${reference}`);
  return sendEmail({ to, ...mail });
}

/**
 * Someone writing three lines in a row sends one email, not three: skip it
 * when an earlier message from the same side is unread and under 15 minutes old.
 */
export async function alreadyTold(caseId: string, side: "applicant" | "admin", messageId: number): Promise<boolean> {
  const supabase = await portalClient();
  const { count } = await supabase
    .from("case_messages")
    .select("id", { count: "exact", head: true })
    .eq("case_id", caseId)
    .eq("sender_kind", side)
    .is("read_at", null)
    .lt("id", messageId)
    .gt("created_at", new Date(Date.now() - 15 * 60_000).toISOString());
  return (count ?? 0) > 0;
}
