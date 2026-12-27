import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isOpenPath, safeNext } from "@/lib/portal/paths";
import { portalCookieOptions } from "@/lib/supabase/cookies";

/**
 * Runs only for the applicant portal and the administrator pages. Public
 * pages never pass through here and stay fully static.
 *
 * Two jobs:
 * 1. Refresh the visitor's session before the page renders, because Server
 *    Components can read cookies but can't write them.
 * 2. Send signed-out visitors to sign-in before anything renders.
 *
 * The redirect is a courtesy, not the lock. Every page and action checks the
 * session itself (src/lib/portal/session.ts), and the database checks every row.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  // Not connected yet: the pages explain that themselves.
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookieOptions: portalCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(toSet, headers) {
        for (const { name, value } of toSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of toSet) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });

  // Validates the token and refreshes it when it's close to expiring.
  // Nothing may run between creating the client and this call.
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims?.sub;
  const path = request.nextUrl.pathname;
  // The polling address answers signed-out callers itself, with a 401.
  if (path === "/live") return response;

  const redirectTo = (target: URL) => {
    const redirect = NextResponse.redirect(target);
    // Keep any refreshed or cleared session cookies.
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    redirect.headers.set("Cache-Control", "private, no-store, max-age=0");
    return redirect;
  };

  if (!signedIn && !isOpenPath(path)) {
    const target = new URL("/portal/sign-in", request.url);
    const next = safeNext(path);
    if (next && next !== "/portal") target.searchParams.set("next", next);
    return redirectTo(target);
  }
  const bounce =
    path === "/portal/register" || (path === "/portal/sign-in" && !request.nextUrl.searchParams.has("ended"));
  if (signedIn && request.method === "GET" && bounce) {
    return redirectTo(new URL(safeNext(request.nextUrl.searchParams.get("next")) ?? "/portal", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/portal/:path*", "/admin/:path*", "/live"],
};
