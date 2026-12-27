import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { serverEnv } from "@/lib/env/server";
import { portalCookieOptions } from "./cookies";
import type { Database } from "./database.types";

/**
 * The applicant portal's way into the database. It runs on the server with
 * the publishable key and the visitor's own session cookie, so every read and
 * write goes through row level security as that person. A bug in this app
 * can't widen what someone sees, because the database decides.
 *
 * The browser never talks to Supabase, with one exception: a document upload
 * goes straight to storage on a one-time signed link.
 */

export function portalConfigured(): boolean {
  const env = serverEnv();
  return !!env.SUPABASE_URL && !!env.SUPABASE_PUBLISHABLE_KEY;
}

function credentials(): [url: string, key: string] {
  const env = serverEnv();
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("The portal is not configured (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY).");
  }
  return [env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY];
}

const uncached: typeof fetch = (input, init) => fetch(input, { ...init, cache: "no-store" });

export type PortalClient = ReturnType<typeof createServerClient<Database>>;

/** A new client for each request. Never share one between requests. */
export async function portalClient(): Promise<PortalClient> {
  // Only for a real visit, never for a prefetch of a link on screen.
  await connection();
  const store = await cookies();
  return createServerClient<Database>(...credentials(), {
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
    global: { fetch: uncached },
  });
}

/** A client with no session and no cookies: checking a password or an emailed link. */
export function visitorClient() {
  return createClient<Database>(...credentials(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: uncached },
  });
}
