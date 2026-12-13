"use server";

import { headers } from "next/headers";
import { contactErrors, contactSchema, looksAutomated, type ContactField } from "@/lib/contact/schema";
import { contactServiceConfigured, rateLimited, storeContactRequest } from "@/lib/contact/store";

/** What the visitor typed, returned so the form can show it again (React resets forms after an action). */
export type ContactValues = Record<
  "name" | "email" | "phone" | "background" | "timeline" | "message" | "consent",
  string
>;

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; errors: Partial<Record<ContactField, "invalid" | "sensitive">>; values: ContactValues }
  | { status: "unavailable" | "failed" | "limited"; values: ContactValues };

const field = (data: FormData, name: string) => {
  const v = data.get(name);
  return typeof v === "string" ? v : "";
};

export async function submitContact(_: ContactState, data: FormData): Promise<ContactState> {
  const values: ContactValues = {
    name: field(data, "name"),
    email: field(data, "email"),
    phone: field(data, "phone"),
    background: field(data, "background"),
    timeline: field(data, "timeline"),
    message: field(data, "message"),
    consent: field(data, "consent"),
  };
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { status: "invalid", errors: contactErrors(parsed.error), values };

  // A valid form sent by a script gets the same answer a person would, and nothing is stored.
  const rendered = field(data, "renderedAt");
  if (looksAutomated(field(data, "website"), rendered ? Number(rendered) : null, Date.now())) {
    return { status: "sent" };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) return { status: "limited", values };

  if (!contactServiceConfigured()) return { status: "unavailable", values };
  return (await storeContactRequest(parsed.data)) === "stored" ? { status: "sent" } : { status: "failed", values };
}
