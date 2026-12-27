import "server-only";
import type { Route } from "next";
import { redirect } from "next/navigation";
import { cache } from "react";
import { portalClient } from "@/lib/supabase/server";
import { safeNext } from "./paths";

/**
 * Who is looking at the portal. Pages, actions and route handlers call these
 * helpers, never the auth API directly, so the check is the same everywhere.
 * Nothing here is cached from one request to the next.
 */
export type Role = "applicant" | "staff" | "admin";

export type Viewer = {
  id: string;
  email: string;
  role: Role;
  /** Works on cases: role "staff" or "admin". */
  isTeam: boolean;
  /** What applicants see on a team member's replies. */
  displayName: string | null;
  fullName: string | null;
  accountNumber: string;
};

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await portalClient();
  // getClaims verifies the token's signature; getSession alone would trust
  // whatever is in the cookie.
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  const id = data.claims.sub;
  const [account, applicant] = await Promise.all([
    supabase.from("profiles").select("role, display_name").eq("id", id).maybeSingle(),
    supabase.from("applicant_profiles").select("full_name, email, account_number").eq("id", id).maybeSingle(),
  ]);
  // A token for an account that no longer exists.
  if (!account.data || !applicant.data) return null;
  const role: Role = account.data.role === "staff" || account.data.role === "admin" ? account.data.role : "applicant";
  return {
    id,
    email: applicant.data.email,
    role,
    isTeam: role !== "applicant",
    displayName: account.data.display_name,
    fullName: applicant.data.full_name,
    accountNumber: applicant.data.account_number,
  };
});

export function signInPath(next?: string): Route {
  const safe = safeNext(next);
  return (safe ? `/portal/sign-in?next=${encodeURIComponent(safe)}` : "/portal/sign-in") as Route;
}

export async function requireViewer(next: string): Promise<Viewer> {
  const viewer = await getViewer();
  // "ended" tells the proxy to let a session through to the sign-in page even
  // if its token still looks fine, as it does when an account was deleted.
  if (!viewer) redirect(`${signInPath(next)}${safeNext(next) ? "&" : "?"}ended=1` as Route);
  return viewer;
}

/** An applicant who finds an administrator address lands on their own dashboard. */
export async function requireTeam(next: string): Promise<Viewer> {
  const viewer = await requireViewer(next);
  if (!viewer.isTeam) redirect("/portal");
  return viewer;
}
