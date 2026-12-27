import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { serverEnv } from "@/lib/env/server";
import { resolveSiteUrl } from "@/config/site";

/**
 * A sliding-window limit held in memory. It only sees one server instance,
 * so it slows a script down rather than stopping a determined one; the
 * database and Supabase Auth enforce the limits that matter. Addresses are
 * hashed with a secret salt and never kept or logged in clear.
 */
export function createLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();
  return function limited(key: string, now = Date.now()): boolean {
    const salt = serverEnv().RATE_LIMIT_SALT ?? "development-only-salt";
    const hashed = createHash("sha256").update(`${salt}:${key}`).digest("hex");
    const recent = (hits.get(hashed) ?? []).filter((t) => now - t < windowMs);
    const over = recent.length >= limit;
    if (!over) recent.push(now);
    hits.set(hashed, recent);
    if (hits.size > 10_000) hits.clear();
    return over;
  };
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/**
 * The origin the visitor is using, for links in email (so a preview sends
 * preview links). Server Actions already reject posts whose Origin doesn't
 * match the host; Supabase separately refuses redirects that aren't on its
 * allow list.
 */
export async function requestOrigin(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin && /^https?:\/\/[A-Za-z0-9.\-:]+$/.test(origin)) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host && /^[A-Za-z0-9.\-:]+$/.test(host)) {
    const proto = h.get("x-forwarded-proto") === "http" || host.startsWith("localhost") ? "http" : "https";
    return `${proto}://${host}`;
  }
  return resolveSiteUrl().origin;
}
