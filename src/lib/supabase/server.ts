import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { serverEnv } from "@/lib/env/server";
import { portalCookieOptions } from "./cookies";
import type { Database } from "./database.types";

/**
 * The family portal's only way into Supabase. It runs on the server with the
 * publishable key and the visitor's own session cookie, so every read and
 * write goes through row level security as that person. There is no service
 * role key anywhere in the portal: a bug in this app can't widen what someone
 * sees, because the database decides.
 *
 * The browser never talks to Supabase. Sign-in, reads and writes all happen
 * in Server Components and Server Actions, which keeps the content security
 * policy closed to third-party origins.
 */

export function familyPortalConfigured(): boolean {
  const env = serverEnv();
  return !!env.SUPABASE_URL && !!env.SUPABASE_PUBLISHABLE_KEY;
}

export type PortalClient = ReturnType<typeof createServerClient<Database>>;

/** A new client for each request. Never share one between requests. */
export async function portalClient(): Promise<PortalClient> {
  const env = serverEnv();
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Family portal is not configured (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY).");
  }
  const store = await cookies();
  return createServerClient<Database>(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(toSet) {
        // Server Components can't write cookies; the proxy refreshes the
        // session on every portal request, so a failed write here is fine.
        // Server Actions and route handlers can, and do.
        try {
          for (const { name, value, options } of toSet) store.set(name, value, options);
        } catch {
          /* rendering a Server Component */
        }
      },
    },
    cookieOptions: portalCookieOptions,
    auth: { flowType: "pkce" },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
