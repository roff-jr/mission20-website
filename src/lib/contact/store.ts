import "server-only";
import { createHash } from "node:crypto";
import { serverEnv } from "@/lib/env/server";
import type { ContactRequest } from "./schema";

/**
 * Where contact requests go: one table in Supabase, written through its REST
 * API with the service key on the server. The browser never talks to
 * Supabase and never sees a key. Without the two variables the form says
 * the service isn't connected; it never pretends a message was sent.
 */
export function contactServiceConfigured(): boolean {
  const env = serverEnv();
  return !!env.SUPABASE_URL && !!env.SUPABASE_SERVICE_ROLE_KEY;
}

export async function storeContactRequest(request: ContactRequest): Promise<"stored" | "failed"> {
  const env = serverEnv();
  try {
    const res = await fetch(`${env.SUPABASE_URL}/rest/v1/contact_requests`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        name: request.name,
        email: request.email,
        phone: request.phone,
        background: request.background,
        timeline: request.timeline,
        message: request.message,
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    return res.ok ? "stored" : "failed";
  } catch {
    return "failed";
  }
}

/**
 * A simple per-instance limit: five messages per hour per visitor. The
 * address is hashed with a secret salt and never stored or logged in clear.
 * (Per serverless instance only; a shared store would make it global.)
 */
const hits = new Map<string, number[]>();
const WINDOW = 60 * 60 * 1000;
const LIMIT = 5;

export function rateLimited(ip: string, now = Date.now()): boolean {
  const salt = serverEnv().RATE_LIMIT_SALT ?? "development-only-salt";
  const key = createHash("sha256").update(`${salt}:${ip}`).digest("hex");
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) hits.clear();
  return false;
}
