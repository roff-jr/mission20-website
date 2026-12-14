"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { caseLimits, referencePattern, type DocumentRejectReason } from "@/config/family-cases";
import { caseIdFor } from "@/lib/family/cases";
import { BUCKETS, documentPath, incomingPath, isId } from "@/lib/family/documents/paths";
import { rebuildDocument, type DeclaredMime } from "@/lib/family/documents/rebuild";
import {
  completeDocument,
  createUploadLink,
  documentsConfigured,
  downloadIncoming,
  rejectDocument,
  removeDocumentFiles,
  removePaths,
  saveDocument,
} from "@/lib/family/documents/storage";
import { messageSchema } from "@/lib/family/intake";
import { notifyStaff } from "@/lib/family/notify";
import { getViewer, signInPath } from "@/lib/family/session";
import { requestOrigin } from "@/lib/security/rate-limit";
import { portalClient, type PortalClient } from "@/lib/supabase/server";

/**
 * Adding, checking and deleting a family's documents. Each step asks a
 * database function first, as the signed-in person (who may add, whose
 * document it is, whether the request is open and agreed to). Only after it
 * says yes does storage.ts move a file with the service role key.
 *
 * The browser sends the original straight to storage on a one-time link, so
 * the file never passes through these functions' 4.5 MB request limit. It
 * then calls finishDocumentAction, which rebuilds the file on the server.
 */

const declaredMimes: readonly string[] = ["application/pdf", "image/jpeg", "image/png"];
const isDeclaredMime = (m: unknown): m is DeclaredMime => typeof m === "string" && declaredMimes.includes(m);

function dbCode(error: { message?: string; code?: string } | null): string {
  if (!error) return "";
  if (error.code === "23514") return "check-failed"; // the label's length or identifier check
  return error.message ?? "";
}

function casePage(reference: string) {
  revalidatePath(`/portal/cases/${reference}`);
  revalidatePath(`/staff/cases/${reference}`);
}

// ---------------------------------------------------------------------------
// 1. Ask to add a document, and get a link to upload it to

export type BeginError =
  | "covered"
  | "not-allowed"
  | "case-closed"
  | "consent-required"
  | "too-many-documents"
  | "too-many-uploads"
  | "not-supported"
  | "too-large"
  | "label"
  | "unavailable"
  | "failed";
export type BeginResult =
  { status: "upload"; docId: string; uploadUrl: string } | { status: "error"; code: BeginError };

const passThrough = new Set<string>([
  "case-closed",
  "consent-required",
  "too-many-documents",
  "too-many-uploads",
  "not-supported",
  "too-large",
]);

export async function beginDocumentAction(
  reference: string,
  input: { label: string; mime: string; bytes: number; covered: boolean },
): Promise<BeginResult> {
  // The tick that says ID numbers are covered. Without it nothing is asked of the database.
  if (input?.covered !== true) return { status: "error", code: "covered" };
  if (!referencePattern.test(reference)) return { status: "error", code: "not-allowed" };
  if (!documentsConfigured()) return { status: "error", code: "unavailable" };
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath(`/portal/cases/${reference}`));

  const label = messageSchema.safeParse(input.label);
  if (!label.success || label.data.length > caseLimits.documentLabelMax) return { status: "error", code: "label" };
  if (!isDeclaredMime(input.mime) || !Number.isInteger(input.bytes) || input.bytes < 1) {
    return { status: "error", code: "not-supported" };
  }
  if (input.bytes > caseLimits.documentBytes) return { status: "error", code: "too-large" };

  const found = await caseIdFor(reference);
  if (!found) return { status: "error", code: "not-allowed" };
  const supabase = await portalClient();
  const { data: docId, error } = await supabase.rpc("begin_family_document", {
    p_case_id: found.id,
    p_label: label.data,
    p_mime: input.mime,
    p_bytes: input.bytes,
  });
  const code = dbCode(error);
  if (code === "check-failed") return { status: "error", code: "label" };
  if (passThrough.has(code)) return { status: "error", code: code as BeginError };
  if (code === "not-found") return { status: "error", code: "not-allowed" };
  if (error || !docId) return { status: "error", code: "failed" };

  const link = await createUploadLink(incomingPath(found.id, docId));
  if (!link) {
    // Don't leave a row that counts towards the 5 and can never finish.
    await rejectDocument(docId, "interrupted");
    return { status: "error", code: "failed" };
  }
  return { status: "upload", docId, uploadUrl: link.signedUrl };
}

// ---------------------------------------------------------------------------
// 2. The upload has landed: rebuild it, or refuse it

export type FinishResult =
  { status: "ready" } | { status: "rejected"; reason: DocumentRejectReason } | { status: "failed" };

async function referenceOf(supabase: PortalClient, caseId: string): Promise<string | null> {
  const { data } = await supabase.from("family_cases").select("reference").eq("id", caseId).maybeSingle();
  return data?.reference ?? null;
}

export async function finishDocumentAction(docId: string): Promise<FinishResult> {
  if (!isId(docId) || !documentsConfigured()) return { status: "failed" };
  const viewer = await getViewer();
  if (!viewer) return { status: "failed" };

  // Only the person who added it, once, and only while it's waiting.
  const supabase = await portalClient();
  const { data: rows, error } = await supabase.rpc("start_family_document_check", { p_id: docId });
  const started = rows?.[0];
  if (error || !started) return { status: "failed" };
  const reference = await referenceOf(supabase, started.case_id);
  const original = incomingPath(started.case_id, docId);

  const refuse = async (reason: DocumentRejectReason): Promise<FinishResult> => {
    // The refusal queues every file the document could have; deleting the original now is a head start.
    await rejectDocument(docId, reason);
    await removePaths(BUCKETS.incoming, [original]);
    if (reference) casePage(reference);
    return { status: "rejected", reason };
  };

  const input = await downloadIncoming(original);
  if (!input) return refuse("interrupted");
  if (!isDeclaredMime(started.mime)) return refuse("not-supported");
  const rebuilt = await rebuildDocument(input, started.mime);
  if (!rebuilt.ok) return refuse(rebuilt.reason);

  const saved = await saveDocument(documentPath(started.case_id, docId, rebuilt.mime), rebuilt.bytes, rebuilt.mime);
  if (!saved || !(await completeDocument(docId, rebuilt.mime, rebuilt.bytes.byteLength, rebuilt.pages))) {
    return refuse("interrupted");
  }
  await removePaths(BUCKETS.incoming, [original]);

  if (reference) {
    const origin = await requestOrigin();
    after(() => notifyStaff("activity", reference, origin));
    casePage(reference);
  }
  return { status: "ready" };
}

// ---------------------------------------------------------------------------
// 3. The person who added a document deletes it (also after the request closes)

export async function deleteDocumentAction(reference: string, docId: string): Promise<{ status: "done" | "failed" }> {
  if (!referencePattern.test(reference) || !isId(docId) || !documentsConfigured()) return { status: "failed" };
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath(`/portal/cases/${reference}`));
  const found = await caseIdFor(reference);
  if (!found) return { status: "failed" };

  const supabase = await portalClient();
  const { error } = await supabase.rpc("delete_family_document", { p_id: docId });
  if (error) return { status: "failed" };
  await removeDocumentFiles(found.id, docId);
  casePage(reference);
  return { status: "done" };
}
