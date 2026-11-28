import { z } from "zod";
import { detectSensitive } from "@/lib/sensitive";

/**
 * The contact form, validated on the server (and only there: the browser's
 * checks are a convenience). Asks for the minimum needed to reply. Never
 * accepts text that looks like a Social Security, ID, card or account number.
 */
export const backgrounds = ["active", "guard-reserve", "retired-veteran", "family", "other"] as const;
export const timelines = ["over-2-years", "1-2-years", "under-1-year", "left", "not-applicable"] as const;

const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
const noSensitive = (s: string) => detectSensitive(s) === null;

export const contactSchema = z.object({
  name: z.string().transform(clean).pipe(z.string().min(1, "name").max(100, "name").refine(noSensitive, "sensitive")),
  email: z.string().transform(clean).pipe(z.email("email").max(200, "email")),
  phone: z
    .string()
    .transform(clean)
    .pipe(
      z
        .string()
        .max(30, "phone")
        .regex(/^[\d\s()+.-]*$/, "phone"),
    )
    .transform((s) => s || null),
  background: z.enum(backgrounds, "background"),
  timeline: z
    .string()
    .transform((s) => s || null)
    .pipe(z.enum(timelines, "timeline").nullable()),
  message: z
    .string()
    .transform(clean)
    .pipe(z.string().min(10, "message").max(2000, "message").refine(noSensitive, "sensitive")),
  consent: z.literal("on", "consent"),
});

export type ContactRequest = z.infer<typeof contactSchema>;
export type ContactField = "name" | "email" | "phone" | "background" | "message" | "consent";

/** Maps validation issues to the field and the kind of problem (messages live in the copy deck). */
export function contactErrors(error: z.ZodError): Partial<Record<ContactField, "invalid" | "sensitive">> {
  const out: Partial<Record<ContactField, "invalid" | "sensitive">> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]) as ContactField;
    if (field === ("timeline" as ContactField)) continue;
    out[field] ??= issue.message === "sensitive" ? "sensitive" : "invalid";
  }
  return out;
}

/**
 * Spam signals that need no third party: a filled honeypot, or a form sent
 * within seconds of loading. Without JavaScript there is no load time, so
 * only the honeypot applies (and the rate limit, on the server).
 */
export function looksAutomated(honeypot: string, renderedAt: number | null, now: number): boolean {
  if (honeypot.trim() !== "") return true;
  return renderedAt !== null && Number.isFinite(renderedAt) && now - renderedAt < 3000;
}
