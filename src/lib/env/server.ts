/**
 * Server-only environment access. Importing this from a Client Component
 * fails the build (`server-only`), so secrets cannot reach the browser.
 *
 * Features that need a group of variables call `requireEnv(group)`, which
 * reports every missing name at once.
 */
import "server-only";
import { parseServerEnv, type ServerEnv } from "./schema";

let cached: ServerEnv | undefined;

export function serverEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}

export const envGroups = {
  contact: [
    "SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY",
    "TURNSTILE_SECRET_KEY",
    "RATE_LIMIT_SALT",
    "CONTACT_NOTIFY_TO",
    "EMAIL_PROVIDER_API_KEY",
  ],
  /** Sign-in and reading cases. Without these the portal says it isn't connected. */
  familyPortal: ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"],
  /** Family documents: storage on the server, and the hourly file sweep. */
  familyDocuments: ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SERVICE_ROLE_KEY", "CRON_SECRET"],
  /** Consent requests and update notices. */
  familyEmail: ["RESEND_API_KEY", "FAMILY_EMAIL_FROM", "FAMILY_NOTIFY_TO"],
} as const satisfies Record<string, ReadonlyArray<keyof ServerEnv>>;

type Group = keyof typeof envGroups;
type GroupEnv<G extends Group> = { [K in (typeof envGroups)[G][number]]-?: NonNullable<ServerEnv[K]> };

export function requireEnv<G extends Group>(group: G): GroupEnv<G> {
  const env = serverEnv();
  const missing = envGroups[group].filter((name) => !env[name]);
  if (missing.length) {
    throw new Error(`Missing environment variables for ${group}: ${missing.join(", ")}`);
  }
  return Object.fromEntries(envGroups[group].map((name) => [name, env[name]])) as GroupEnv<G>;
}
