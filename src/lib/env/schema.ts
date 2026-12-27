/**
 * Environment variable schemas. No `server-only` import here, so next.config
 * can validate the environment when a build starts.
 *
 * Rules:
 * - Secrets live only in ServerEnvSchema and are read through ./server.ts.
 * - NEXT_PUBLIC_* values end up in the browser bundle. Never put a secret
 *   in one.
 */
import { z } from "zod";

export const PublicEnvSchema = z.object({
  /** Canonical origin, e.g. https://www.example.com. Required for production. */
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
  /** "true" lets search engines index a production deployment. */
  NEXT_PUBLIC_ALLOW_INDEXING: z.enum(["true", "false"]).optional(),
  /** Cloudflare Turnstile site key (public by design). */
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(10).optional(),
});

export const ServerEnvSchema = z.object({
  // Applicant portal: accounts, cases and messages (docs/applicant-portal.md).
  SUPABASE_URL: z.url().optional(),
  // Safe in a browser by design, but only the server uses it, so it stays out
  // of NEXT_PUBLIC_. Row level security decides what each person can read.
  SUPABASE_PUBLISHABLE_KEY: z.string().min(20).optional(),
  // Passes every access rule. Used for documents and for the links in account emails.
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20).optional(),
  // Email through Resend. The sender's domain must be verified there,
  // e.g. PORTAL_EMAIL_FROM="MISSION 20 <portal@example.com>".
  RESEND_API_KEY: z.string().min(10).optional(),
  PORTAL_EMAIL_FROM: z.string().min(3).max(200).optional(),
  // Tests only: where to send email instead of Resend.
  RESEND_API_URL: z.url().optional(),
  // The team's inbox for new applications and messages. FAMILY_NOTIFY_TO is
  // the older name for the same thing and is used when this one is empty.
  PORTAL_NOTIFY_TO: z.email().optional(),
  FAMILY_NOTIFY_TO: z.email().optional(),
  // Vercel sends this as a bearer token when it runs the hourly file sweep.
  CRON_SECRET: z.string().min(32).optional(),
  // Form abuse protection.
  TURNSTILE_SECRET_KEY: z.string().min(10).optional(),
  // Salt for hashing IP addresses in rate limiting (never stored in clear).
  RATE_LIMIT_SALT: z.string().min(32).optional(),
  // Notification email for new contact requests.
  CONTACT_NOTIFY_TO: z.email().optional(),
  EMAIL_PROVIDER_API_KEY: z.string().min(10).optional(),
  // Launch gate mode: "strict" fails the build on any blocker.
  LAUNCH_GATE: z.enum(["strict", "report"]).optional(),
});

export type ServerEnv = z.infer<typeof ServerEnvSchema>;

/** Empty strings count as unset, which is how most dashboards clear a value. */
function withoutEmpty(env: Record<string, string | undefined>) {
  return Object.fromEntries(Object.entries(env).filter(([, v]) => v !== undefined && v !== ""));
}

/** Returns a readable problem for each invalid variable. Never prints values. */
export function validateEnv(env: Record<string, string | undefined>): string[] {
  const clean = withoutEmpty(env);
  const problems: string[] = [];
  for (const schema of [PublicEnvSchema, ServerEnvSchema]) {
    const result = schema.safeParse(clean);
    if (!result.success) {
      for (const issue of result.error.issues) problems.push(`${issue.path.join(".")}: ${issue.message}`);
    }
  }
  const secretLooking = Object.keys(clean).filter(
    (k) => k.startsWith("NEXT_PUBLIC_") && /(SECRET|SERVICE_ROLE|PASSWORD|PRIVATE|API_KEY)/.test(k),
  );
  for (const k of secretLooking) problems.push(`${k}: looks like a secret but is public (NEXT_PUBLIC_)`);
  return problems;
}

export function parseServerEnv(env: Record<string, string | undefined>): ServerEnv {
  return ServerEnvSchema.parse(withoutEmpty(env));
}
