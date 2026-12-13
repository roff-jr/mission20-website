import type { EmailOtpType } from "@supabase/supabase-js";
import type { Route } from "next";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { accountRoutes } from "@/config/routes";
import { safeNext } from "@/lib/family/session";
import { familyPortalConfigured, portalClient } from "@/lib/supabase/server";

/**
 * Where the link in a sign-in email lands. Handles both shapes Supabase can
 * send: `token_hash` + `type` (works on any device; set in the email
 * template, see docs/family-portal.md) and `code` (the default PKCE link,
 * which only works in the browser that asked for it).
 */
const types: readonly EmailOtpType[] = ["email", "magiclink", "signup", "invite", "email_change"];

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = (safeNext(params.get("next")) ?? accountRoutes.portal.path) as Route;
  const failed = `${accountRoutes.portalSignIn.path}?error=link` as Route;
  if (!familyPortalConfigured()) redirect(accountRoutes.portalSignIn.path);

  const supabase = await portalClient();
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const code = params.get("code");

  let ok = false;
  if (tokenHash && type && types.includes(type)) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  } else if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  }
  redirect(ok ? next : failed);
}
