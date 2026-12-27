import "server-only";
import { createClient } from "@supabase/supabase-js";
import { serverEnv } from "@/lib/env/server";
import type { Database } from "./database.types";

/**
 * The service role key passes every access rule, so only two files use this:
 * src/lib/portal/accounts.ts (making the links in account emails) and
 * src/lib/portal/documents/storage.ts (moving files after the database has
 * said yes). Nothing here may take a decision about who sees what.
 */
export function serviceConfigured(): boolean {
  const env = serverEnv();
  return !!env.SUPABASE_URL && !!env.SUPABASE_PUBLISHABLE_KEY && !!env.SUPABASE_SERVICE_ROLE_KEY;
}

export function serviceClient() {
  const env = serverEnv();
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("The service key is not configured (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).");
  }
  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
