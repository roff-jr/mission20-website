import "server-only";
import { serverEnv } from "@/lib/env/server";
import { emailFooter } from "@/copy/portal";

/**
 * Plain-text transactional email through Resend's HTTP API. One provider, one
 * function: swapping providers means changing this file only.
 *
 * Messages are plain text on purpose. No tracking pixels, no rewritten links,
 * and nothing that looks like a bank or a government notice.
 *
 * Returns true only when the provider accepted the message. Callers must not
 * tell anyone that an email went out unless this said so.
 */
export type Email = { to: string; subject: string; text: string };

export function emailConfigured(): boolean {
  const env = serverEnv();
  return !!env.RESEND_API_KEY && !!env.PORTAL_EMAIL_FROM;
}

export async function sendEmail({ to, subject, text }: Email): Promise<boolean> {
  const env = serverEnv();
  if (!env.RESEND_API_KEY || !env.PORTAL_EMAIL_FROM) {
    console.warn("email: not configured (RESEND_API_KEY, PORTAL_EMAIL_FROM); nothing was sent");
    return false;
  }
  try {
    const res = await fetch(`${env.RESEND_API_URL ?? "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.PORTAL_EMAIL_FROM,
        to: [to],
        subject,
        text: `${text}\n\n--\n${emailFooter}\n`,
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) {
      // Status only: the response body can echo the recipient's address.
      console.error(`email: provider returned ${res.status}`);
      return false;
    }
    return true;
  } catch {
    console.error("email: request failed");
    return false;
  }
}
