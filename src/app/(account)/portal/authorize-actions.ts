"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import type { FormState } from "@/lib/portal/forms";
import { dbCode } from "@/lib/portal/db-errors";
import { emailTeam } from "@/lib/portal/notify";
import { clientIp, createLimiter, requestOrigin } from "@/lib/security/rate-limit";
import { portalConfigured, visitorClient } from "@/lib/supabase/server";

const limited = createLimiter({ limit: 20, windowMs: 10 * 60_000 });

const problems: Record<string, string> = {
  "name-required": "Type your full name to agree.",
  "already-answered": "This has already been answered.",
  expired: "This link has expired, or the case is closed.",
  "not-confirmed": "There's nothing to take back.",
};

/** The service member's answer. The link itself is what proves who they are, so nobody signs in here. */
export async function answerAuthorizationAction(_prev: FormState, form: FormData): Promise<FormState> {
  const token = form.get("token");
  const answer = form.get("answer");
  const name = form.get("name");
  const failed: FormState = { status: "error", message: "That didn't work. Please try again." };
  if (!portalConfigured() || typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return failed;
  if (answer !== "confirmed" && answer !== "declined" && answer !== "withdrawn") return failed;
  if (limited(`authorize:${await clientIp()}`))
    return { status: "error", message: "Too many tries. Please wait ten minutes." };
  if (answer === "confirmed" && (typeof name !== "string" || name.trim().length < 2))
    return { status: "error", errors: { name: problems["name-required"] } };

  const { data, error } = await visitorClient().rpc("answer_case_authorization", {
    p_token: token,
    p_answer: answer,
    p_name: typeof name === "string" ? name.slice(0, 100) : undefined,
  });
  if (error) return { ...failed, message: problems[dbCode(error)] ?? failed.message };
  const reference = data?.[0]?.reference;
  if (reference) {
    const origin = await requestOrigin();
    after(() => emailTeam("message", reference, origin));
  }
  refresh();
  return { status: "done" };
}
