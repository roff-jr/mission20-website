import "server-only";
import type { Route } from "next";
import { redirect } from "next/navigation";
import { cache } from "react";
import { accountRoutes } from "@/config/routes";
import { portalClient } from "@/lib/supabase/server";

/**
 * Who is looking at the portal. Pages and actions call these helpers, never
 * the Supabase auth API directly, so the check is the same everywhere.
 *
 * The session read happens per request and must sit inside <Suspense>
 * (Cache Components). Nothing here is cached across requests.
 */

export type Role = "applicant" | "staff" | "admin";

export type Viewer = {
  id: string;
  email: string;
  role: Role;
  isStaff: boolean;
};

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await portalClient();
  // getClaims verifies the token's signature; getSession alone would trust
  // whatever is in the cookie.
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  const id = data.claims.sub;
  const email = typeof data.claims.email === "string" ? data.claims.email : "";

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", id).maybeSingle();
  const role: Role = profile?.role === "staff" || profile?.role === "admin" ? profile.role : "applicant";
  return { id, email, role, isStaff: role !== "applicant" };
});

/** Only paths inside the portal or console are honoured, so `next` can't send someone off-site. */
export function safeNext(next: unknown): string | undefined {
  if (typeof next !== "string") return undefined;
  if (!/^\/(portal|staff)(\/[A-Za-z0-9\-/]*)?$/.test(next)) return undefined;
  if (next.startsWith(accountRoutes.portalSignIn.path)) return undefined;
  return next;
}

export function signInPath(next?: string): Route {
  const safe = safeNext(next);
  return (
    safe ? `${accountRoutes.portalSignIn.path}?next=${encodeURIComponent(safe)}` : accountRoutes.portalSignIn.path
  ) as Route;
}

export async function requireViewer(next: string): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath(next));
  return viewer;
}

export async function requireStaff(next: string): Promise<Viewer> {
  const viewer = await requireViewer(next);
  // A family member who finds the console's address sees the portal instead,
  // with no hint that the console exists.
  if (!viewer.isStaff) redirect(accountRoutes.portal.path);
  return viewer;
}
