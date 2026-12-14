import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { serverEnv } from "@/lib/env/server";
import { portalCookieOptions } from "./cookies";
import type { Database } from "./database.types";

/**
 * The family portal's way into the database. It runs on the server with the
 * publishable key and the visitor's own session cookie, so every read and
 * write goes through row level security as that person, and a bug in this
 * app can't widen what someone sees, because the database decides.
 *
 * The one exception is document files (F3): Supabase Storage can't check a
 * family's access itself, so src/lib/family/documents/storage.ts moves files
 * with the service role key, and only after a database function called
 * through this client has said yes.
 *
 * The browser talks to Supabase once: a family's document upload goes
 * straight to storage on a one-time signed link, and the content security
 * policy allows the storage host on that one page. Sign-in, reads and writes
 * all happen in Server Components and Server Actions.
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
