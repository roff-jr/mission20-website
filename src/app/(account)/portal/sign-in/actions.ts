"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { z } from "zod";
import { accountRoutes } from "@/config/routes";
import { safeNext } from "@/lib/family/session";
import { clientIp, createLimiter, requestOrigin } from "@/lib/security/rate-limit";
import { familyPortalConfigured, portalClient } from "@/lib/supabase/server";

export type SignInState =
  | { step: "email"; email?: string; next?: string; error?: "email" | "tooSoon" | "failed" | "unavailable" }
  | {
      step: "code";
      email: string;
      next?: string;
      error?: "code" | "wrongCode" | "tooSoon" | "failed";
      resent?: boolean;
    };

const emailSchema = z.email().max(200);
const codeSchema = z.string().regex(/^\d{6,10}$/);

// Supabase Auth has its own limits per address and per project. These stop
// one visitor from using the form to send mail to many addresses.
const requestsPerIp = createLimiter({ limit: 8, windowMs: 60 * 60 * 1000 });
const requestsPerEmail = createLimiter({ limit: 4, windowMs: 60 * 60 * 1000 });
const verifiesPerIp = createLimiter({ limit: 30, windowMs: 60 * 60 * 1000 });

const text = (data: FormData, name: string) => {
  const v = data.get(name);
  return typeof v === "string" ? v.trim() : "";
};

export async function signInAction(_: SignInState, data: FormData): Promise<SignInState> {
  const intent = text(data, "intent");
  const next = safeNext(text(data, "next"));
  const email = text(data, "email").toLowerCase();

  if (intent === "restart") return { step: "email", next };
  if (!familyPortalConfigured()) return { step: "email", email, next, error: "unavailable" };

  if (intent === "verify") {
    const token = text(data, "code").replace(/\s+/g, "");
    if (!emailSchema.safeParse(email).success) return { step: "email", next, error: "email" };
    if (!codeSchema.safeParse(token).success) return { step: "code", email, next, error: "code" };
    if (verifiesPerIp(await clientIp())) return { step: "code", email, next, error: "tooSoon" };

    const supabase = await portalClient();
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    if (error) return { step: "code", email, next, error: "wrongCode" };
    redirect((next ?? accountRoutes.portal.path) as Route);
  }

  // intent "request" or "resend"
  const resend = intent === "resend";
  if (!emailSchema.safeParse(email).success) return { step: "email", email, next, error: "email" };

  // Left empty by people, filled in by bots. A bot gets the normal answer and no email goes out.
  if (text(data, "website")) return { step: "code", email, next };

  if (requestsPerIp(await clientIp()) || requestsPerEmail(email)) {
    return resend ? { step: "code", email, next, error: "tooSoon" } : { step: "email", email, next, error: "tooSoon" };
  }

  const confirm = new URL("/portal/auth/confirm", await requestOrigin());
  if (next) confirm.searchParams.set("next", next);

  const supabase = await portalClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, emailRedirectTo: confirm.toString() },
  });
  if (error) {
    const kind = error.status === 429 ? "tooSoon" : "failed";
    return resend ? { step: "code", email, next, error: kind } : { step: "email", email, next, error: kind };
  }
  return { step: "code", email, next, resent: resend };
}

export async function signOutAction(): Promise<void> {
  if (familyPortalConfigured()) {
    const supabase = await portalClient();
    await supabase.auth.signOut();
  }
  redirect(accountRoutes.portalSignIn.path);
}
