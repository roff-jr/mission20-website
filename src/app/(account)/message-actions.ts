"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { referencePattern, type MessageKind } from "@/config/portal";
import { actionErrors } from "@/copy/portal";
import { caseByReference, type MessageRow } from "@/lib/portal/data";
import { dbMessage } from "@/lib/portal/db-errors";
import { alreadyTold, emailApplicant, emailTeam } from "@/lib/portal/notify";
import { getViewer } from "@/lib/portal/session";
import { requestOrigin } from "@/lib/security/rate-limit";
import { portalClient } from "@/lib/supabase/server";

/** Sending and reading messages, for both sides of a case. The database decides which side the caller is on. */

export type SendMessageResult = { status: "sent"; message: MessageRow } | { status: "error"; message: string };

const kinds: readonly string[] = ["message", "update", "information-request"];

export async function sendMessageAction(
  reference: string,
  input: { body: string; kind?: MessageKind; dueOn?: string },
): Promise<SendMessageResult> {
  const viewer = await getViewer();
  if (!viewer) return { status: "error", message: "You've been signed out. Sign in again to send this." };
  const kind = input.kind ?? "message";
  if (!referencePattern.test(reference) || typeof input.body !== "string" || !kinds.includes(kind))
    return { status: "error", message: actionErrors.failed };
  const dueOn = input.dueOn && /^\d{4}-\d{2}-\d{2}$/.test(input.dueOn) ? input.dueOn : undefined;

  const found = await caseByReference(reference);
  if (!found) return { status: "error", message: actionErrors["not-found"] };
  const supabase = await portalClient();
  const { data: id, error } = await supabase.rpc("send_case_message", {
    p_case_id: found.id,
    p_body: input.body,
    p_kind: kind,
    p_due_on: kind === "information-request" ? dueOn : undefined,
  });
  if (error || !id) return { status: "error", message: dbMessage(error) };

  const side = found.applicant_id === viewer.id ? "applicant" : "admin";
  const origin = await requestOrigin();
  if (kind === "information-request" || !(await alreadyTold(found.id, side, id))) {
    after(async () => {
      if (side === "applicant") await emailTeam("message", reference, origin);
      else
        await emailApplicant(found.id, reference, { kind: kind === "information-request" ? kind : "message" }, origin);
    });
  }
  const { data: message } = await supabase
    .from("case_messages")
    .select("id, sender_kind, sender_name, kind, body, created_at, read_at")
    .eq("id", id)
    .single();
  // Sent either way: if reading it back failed, show what was typed.
  return {
    status: "sent",
    message: message ?? {
      id,
      sender_kind: side,
      sender_name: "You",
      kind,
      body: input.body.trim(),
      created_at: new Date().toISOString(),
      read_at: null,
    },
  };
}

/** Marks the other side's messages on a case as read. */
export async function markReadAction(reference: string): Promise<void> {
  if (!(await getViewer())) return;
  const found = await caseByReference(reference);
  if (!found) return;
  const supabase = await portalClient();
  await supabase.rpc("mark_case_read", { p_case_id: found.id });
}

export async function markNotificationsReadAction(form: FormData): Promise<void> {
  if (!(await getViewer())) return;
  const raw = form.get("notification");
  const id = typeof raw === "string" && /^\d{1,15}$/.test(raw) ? Number(raw) : null;
  if (raw !== null && id === null) return;
  const supabase = await portalClient();
  await supabase.rpc("mark_notifications_read", id === null ? {} : { p_ids: [id] });
  refresh();
}
