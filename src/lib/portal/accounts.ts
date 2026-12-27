import "server-only";
import { emails } from "@/copy/portal";
import { emailConfigured, sendEmail } from "@/lib/email/send";
import { portalClient, portalConfigured, visitorClient } from "@/lib/supabase/server";
import { serviceClient, serviceConfigured } from "@/lib/supabase/service";

/**
 * Opening accounts and resetting passwords.
 *
 * The site makes the links itself with the service key and sends them through
 * its own email provider, so it knows whether an email was accepted and never
 * claims one went out when it didn't.
 *
 * Without those two keys a preview falls back to Supabase's built-in mail,
 * which only delivers to people on the Supabase project's team. That's enough
 * for the owner to try the portal, and the pages say so. A production site
 * without the keys keeps registration closed.
 */
export type AccountMail = "site" | "team-only" | "closed";

export function accountMail(): AccountMail {
  if (!portalConfigured()) return "closed";
  if (serviceConfigured() && emailConfigured()) return "site";
  return process.env.VERCEL_ENV === "production" ? "closed" : "team-only";
}

export type SendResult = "sent" | "not-sent" | "weak-password" | "slow-down";

const link = (origin: string, path: string, params: Record<string, string>) =>
  `${origin}${path}?${new URLSearchParams(params)}`;

/**
 * Opens an account, or answers as if it had when the address already has one:
 * the person at the screen learns nothing, and the owner of the address gets
 * an email that says what happened.
 */
export async function openAccount(
  { email, password, fullName }: { email: string; password: string; fullName?: string },
  origin: string,
): Promise<SendResult> {
  if (accountMail() === "team-only") {
    const supabase = await portalClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName }, emailRedirectTo: `${origin}/portal/confirm-email` },
    });
    if (error?.code === "weak_password") return "weak-password";
    if (error?.status === 429) return "slow-down";
    return error ? "not-sent" : "sent";
  }

  const admin = serviceClient().auth.admin;
  const signupLink = () =>
    admin.generateLink({ type: "signup", email, password, options: { data: { full_name: fullName } } });
  const { data, error } = await signupLink();
  if (error?.code === "email_exists" || error?.code === "user_already_exists") {
    const mail = emails.alreadyRegistered(`${origin}/portal/sign-in`, `${origin}/portal/forgot-password`);
    return (await sendEmail({ to: email, ...mail })) ? "sent" : "not-sent";
  }
  if (error?.code === "weak_password") return "weak-password";
  if (error || !data.user) return "not-sent";

  // An address that registered before but never confirmed keeps its first
  // password and name. Use the ones just typed, so nobody can plant a password
  // by registering someone else's address ahead of them. Changing the password
  // cancels the link above, so the one that's sent is made afterwards.
  const { error: updateError } = await admin.updateUserById(data.user.id, {
    password,
    ...(fullName && { user_metadata: { full_name: fullName } }),
  });
  if (updateError) return updateError.code === "weak_password" ? "weak-password" : "not-sent";
  const { data: fresh, error: linkError } = await signupLink();
  if (linkError || !fresh.properties?.hashed_token) return "not-sent";

  const url = link(origin, "/portal/confirm-email", { token: fresh.properties.hashed_token });
  return (await sendEmail({ to: email, ...emails.confirmEmail(url) })) ? "sent" : "not-sent";
}

/** Sends a reset link if the address has an account. The answer is the same either way. */
export async function sendPasswordReset(email: string, origin: string): Promise<SendResult> {
  if (accountMail() === "team-only") {
    const supabase = await portalClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/portal/reset-password`,
    });
    if (error?.status === 429) return "slow-down";
    return error ? "not-sent" : "sent";
  }
  const { data, error } = await serviceClient().auth.admin.generateLink({ type: "recovery", email });
  if (error?.code === "user_not_found") return "sent";
  if (error || !data.properties?.hashed_token) return "not-sent";
  const url = link(origin, "/portal/reset-password", { token: data.properties.hashed_token });
  return (await sendEmail({ to: email, ...emails.resetPassword(url) })) ? "sent" : "not-sent";
}

/** Uses a confirmation link. It doesn't sign anyone in: that takes the password. */
export async function confirmEmail(token: string): Promise<{ email: string; accountNumber: string } | null> {
  const visitor = visitorClient();
  const { data, error } = await visitor.auth.verifyOtp({ token_hash: token, type: "signup" });
  if (error || !data.user) return null;
  const { data: profile } = await visitor
    .from("applicant_profiles")
    .select("email, account_number")
    .eq("id", data.user.id)
    .maybeSingle();
  await visitor.auth.signOut({ scope: "local" });
  return profile ? { email: profile.email, accountNumber: profile.account_number } : null;
}

export type ResetResult = "done" | "link" | "weak-password" | "failed";

/** Uses a reset link and sets the new password in one step, then ends every session on the account. */
export async function resetPassword(
  proof: { token: string } | { code: string },
  password: string,
): Promise<ResetResult> {
  // A Supabase link comes back with a code that only works in the browser that asked for it.
  const client = "token" in proof ? visitorClient() : await portalClient();
  const { error } =
    "token" in proof
      ? await client.auth.verifyOtp({ token_hash: proof.token, type: "recovery" })
      : await client.auth.exchangeCodeForSession(proof.code);
  if (error) return "link";
  const { error: updateError } = await client.auth.updateUser({ password });
  // The password they already had: nothing to change, and they now know it.
  if (updateError && updateError.code !== "same_password") {
    await client.auth.signOut({ scope: "local" });
    return updateError.code === "weak_password" ? "weak-password" : "failed";
  }
  await client.rpc("record_account_event", { p_event: "password-reset" });
  await client.auth.signOut({ scope: "global" });
  return "done";
}

export type ChangeResult = "done" | "wrong-password" | "weak-password" | "same-password" | "failed";

/** Changes the signed-in person's password and signs out their other devices. */
export async function changePassword(email: string, current: string, next: string): Promise<ChangeResult> {
  const visitor = visitorClient();
  const { error: wrong } = await visitor.auth.signInWithPassword({ email, password: current });
  if (wrong) return wrong.code === "invalid_credentials" ? "wrong-password" : "failed";
  await visitor.auth.signOut({ scope: "local" });
  const supabase = await portalClient();
  const { error } = await supabase.auth.updateUser({ password: next, current_password: current });
  if (error?.code === "weak_password") return "weak-password";
  if (error?.code === "same_password") return "same-password";
  if (error) return "failed";
  await supabase.auth.signOut({ scope: "others" });
  await supabase.rpc("record_account_event", { p_event: "password-changed" });
  return "done";
}
