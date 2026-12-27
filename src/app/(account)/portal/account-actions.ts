"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { emails } from "@/copy/portal";
import { sendEmail } from "@/lib/email/send";
import {
  accountMail,
  changePassword,
  confirmEmail,
  openAccount,
  resetPassword,
  sendPasswordReset,
  type SendResult,
} from "@/lib/portal/accounts";
import { dbMessage } from "@/lib/portal/db-errors";
import { textValues, type FormState } from "@/lib/portal/forms";
import { safeNext } from "@/lib/portal/paths";
import { getViewer, signInPath } from "@/lib/portal/session";
import {
  email as emailRule,
  fieldErrors,
  newPassword,
  profileSchema,
  registerSchema,
  signInSchema,
} from "@/lib/portal/validate";
import { clientIp, createLimiter, requestOrigin } from "@/lib/security/rate-limit";
import { portalClient, portalConfigured } from "@/lib/supabase/server";

/** Registration, sign-in and passwords. Every action checks its own input and session. */

const minutes = 60_000;
const byAddress = createLimiter({ limit: 10, windowMs: 10 * minutes });
const signInsByAddress = createLimiter({ limit: 30, windowMs: 10 * minutes });
const signInsByEmail = createLimiter({ limit: 10, windowMs: 10 * minutes });
const mailsByEmail = createLimiter({ limit: 4, windowMs: 30 * minutes });

const closed: FormState = {
  status: "error",
  message: "Accounts aren't open on this site yet. Please email our team for now.",
};
const tooMany = "Too many tries in a short time. Please wait ten minutes and try again.";
const notSent = "We couldn't send the email just now, so nothing is on its way. Please try again in a few minutes.";

function mailProblem(result: SendResult): FormState | null {
  if (result === "sent") return null;
  if (result === "weak-password")
    return {
      status: "error",
      errors: { password: "That password is too easy to guess. Try a longer phrase." },
    };
  return { status: "error", message: result === "slow-down" ? tooMany : notSent };
}

export async function registerAction(_prev: FormState, form: FormData): Promise<FormState> {
  const values = textValues(form, ["fullName", "email"]);
  if (accountMail() === "closed") return { ...closed, values };
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };
  if (byAddress(await clientIp()) || mailsByEmail(parsed.data.email))
    return { status: "error", message: tooMany, values };

  const problem = mailProblem(await openAccount(parsed.data, await requestOrigin()));
  return problem ? { ...problem, values } : { status: "done", values: { email: parsed.data.email } };
}

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  const values = textValues(form, ["email"]);
  if (!portalConfigured()) return { ...closed, values };
  const parsed = signInSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };
  const { email, password } = parsed.data;
  if (signInsByAddress(await clientIp()) || signInsByEmail(email)) return { status: "error", message: tooMany, values };

  const supabase = await portalClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  // Supabase checks the password first, so this answer only reaches someone who knows it.
  if (error?.code === "email_not_confirmed") {
    if (form.get("intent") === "resend" && accountMail() !== "closed") {
      if (mailsByEmail(email)) return { status: "error", message: tooMany, values };
      const problem = mailProblem(await openAccount({ email, password }, await requestOrigin()));
      return problem ? { ...problem, values } : { status: "done", values };
    }
    return {
      status: "error",
      message: "This email address isn't confirmed yet. Open the link we sent you, or ask for a new one.",
      offer: "resend",
      values,
    };
  }
  if (error?.code === "invalid_credentials")
    return { status: "error", message: "That email address and password don't match an account.", values };
  if (error || !data.user)
    return {
      status: "error",
      message: error?.status === 429 ? tooMany : "We couldn't sign you in just now. Please try again.",
      values,
    };

  const next = safeNext(form.get("next"));
  if (next) redirect(next as Route);
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profile?.role === "admin" || profile?.role === "staff") redirect("/admin");
  redirect("/portal");
}

/** The button on the confirmation page. A page load alone never uses the link, because mail scanners open links too. */
export async function confirmEmailAction(_prev: FormState, form: FormData): Promise<FormState> {
  const token = form.get("token");
  const failed: FormState = {
    status: "error",
    message: "This link has expired or was already used. If you've confirmed before, just sign in.",
  };
  if (!portalConfigured()) return closed;
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{20,200}$/.test(token)) return failed;
  if (byAddress(`confirm:${await clientIp()}`)) return { status: "error", message: tooMany };
  const confirmed = await confirmEmail(token);
  if (!confirmed) return failed;
  const origin = await requestOrigin();
  after(() =>
    sendEmail({ to: confirmed.email, ...emails.accountCreated(confirmed.accountNumber, `${origin}/portal`) }),
  );
  redirect("/portal/sign-in?confirmed=1");
}

export async function forgotPasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const values = textValues(form, ["email"]);
  if (accountMail() === "closed") return { ...closed, values };
  const parsed = emailRule.safeParse(form.get("email"));
  if (!parsed.success) return { status: "error", errors: { email: parsed.error.issues[0].message }, values };
  if (byAddress(await clientIp()) || mailsByEmail(parsed.data)) return { status: "error", message: tooMany, values };
  const problem = mailProblem(await sendPasswordReset(parsed.data, await requestOrigin()));
  return problem ? { ...problem, values } : { status: "done", values: { email: parsed.data } };
}

export async function resetPasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (!portalConfigured()) return closed;
  const parsed = newPassword.safeParse(form.get("password"));
  if (!parsed.success) return { status: "error", errors: { password: parsed.error.issues[0].message } };
  if (byAddress(`reset:${await clientIp()}`)) return { status: "error", message: tooMany };
  const token = form.get("token");
  const code = form.get("code");
  const valid = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{20,200}$/.test(v);
  const proof = valid(token) ? { token } : valid(code) ? { code } : null;
  const result = proof ? await resetPassword(proof, parsed.data) : "link";
  if (result === "done") redirect("/portal/sign-in?password=changed");
  if (result === "link")
    return { status: "error", message: "This link has expired or was already used. Ask for a new one below." };
  if (result === "weak-password")
    return {
      status: "error",
      message:
        "That password is too easy to guess, and the link is now used up. Ask for a new one and pick a longer phrase.",
    };
  return { status: "error", message: "We couldn't change the password. Please ask for a new link and try again." };
}

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath());
  const current = form.get("current");
  const errors: Record<string, string> = {};
  if (typeof current !== "string" || !current) errors.current = "Enter your current password.";
  const next = newPassword.safeParse(form.get("password"));
  if (!next.success) errors.password = next.error.issues[0].message;
  if (Object.keys(errors).length || typeof current !== "string" || !next.success) return { status: "error", errors };
  if (signInsByEmail(`change:${viewer.id}`)) return { status: "error", message: tooMany };
  switch (await changePassword(viewer.email, current, next.data)) {
    case "done":
      return { status: "done", message: "Your password is changed. Any other device was signed out." };
    case "wrong-password":
      return { status: "error", errors: { current: "That isn't your current password." } };
    case "same-password":
      return { status: "error", errors: { password: "That's the password you already have." } };
    case "weak-password":
      return { status: "error", errors: { password: "That password is too easy to guess. Try a longer phrase." } };
    default:
      return { status: "error", message: "We couldn't change your password just now. Please try again." };
  }
}

export async function updateProfileAction(_prev: FormState, form: FormData): Promise<FormState> {
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath());
  const values = textValues(form, ["fullName", "phone", "country"]);
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };
  const supabase = await portalClient();
  const { error } = await supabase.rpc("update_my_profile", {
    p_full_name: parsed.data.fullName,
    p_phone: parsed.data.phone,
    p_country: parsed.data.country,
  });
  if (error) return { status: "error", message: dbMessage(error), values };
  return { status: "done", message: "Saved.", values };
}
