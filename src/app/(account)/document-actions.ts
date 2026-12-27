"use server";

import { redirect } from "next/navigation";
import { portalLimits, referencePattern, type DocumentRejectReason } from "@/config/portal";
import { actionErrors, type UploadError } from "@/copy/portal";
import { caseByReference } from "@/lib/portal/data";
import { dbCode, dbMessage } from "@/lib/portal/db-errors";
import { BUCKETS, documentPath, incomingPath, isId } from "@/lib/portal/documents/paths";
import { rebuildDocument, type DeclaredMime } from "@/lib/portal/documents/rebuild";
import {
  completeDocument,
  createUploadLink,
  documentsConfigured,
  downloadIncoming,
  rejectDocument,
  removeDocumentFiles,
  removePaths,
  saveDocument,
} from "@/lib/portal/documents/storage";
import { getViewer, signInPath } from "@/lib/portal/session";
import { boundedText } from "@/lib/portal/validate";
import { portalClient } from "@/lib/supabase/server";

/**
 * Adding, checking and deleting documents. Each step asks a database function
 * first, as the signed-in person (whose case it is, whether it's open, whether
 * the service member agreed). Only after it says yes does storage.ts move a
 * file with the service key.
 *
 * The browser sends the original straight to storage on a one-time link, so
 * the file never passes through a function's request limit. It then calls
 * finishDocumentAction, which rebuilds the file on the server.
 */

const declaredMimes: readonly string[] = ["application/pdf", "image/jpeg", "image/png"];
const isDeclaredMime = (m: unknown): m is DeclaredMime => typeof m === "string" && declaredMimes.includes(m);

export type BeginResult =
  { status: "upload"; docId: string; uploadUrl: string } | { status: "error"; code: UploadError };

const passThrough: ReadonlySet<string> = new Set([
  "case-closed",
  "authorization-required",
  "too-many-documents",
  "too-many-uploads",
  "not-supported",
  "too-large",
]);

const labelRule = boundedText(portalLimits.documentLabelMax, "label");

export async function beginDocumentAction(
  reference: string,
  input: { label: string; about: "applicant" | "service-member"; mime: string; bytes: number; covered: boolean },
): Promise<BeginResult> {
  // The tick that says ID numbers are covered. Without it nothing is asked of the database.
  if (input?.covered !== true) return { status: "error", code: "covered" };
  if (!referencePattern.test(reference)) return { status: "error", code: "not-allowed" };
  if (!documentsConfigured()) return { status: "error", code: "unavailable" };
  const viewer = await getViewer();
  if (!viewer) redirect(signInPath(`/portal/cases/${reference}`));

  const label = labelRule.safeParse(input.label);
  if (!label.success) return { status: "error", code: "label" };
  if (input.about !== "applicant" && input.about !== "service-member") return { status: "error", code: "failed" };
  if (!isDeclaredMime(input.mime) || !Number.isInteger(input.bytes) || input.bytes < 1)
    return { status: "error", code: "not-supported" };
  if (input.bytes > portalLimits.documentBytes) return { status: "error", code: "too-large" };

  const found = await caseByReference(reference);
  if (!found) return { status: "error", code: "not-allowed" };
  const supabase = await portalClient();
  const { data: docId, error } = await supabase.rpc("begin_case_document", {
    p_case_id: found.id,
    p_label: label.data,
    p_about: input.about,
    p_mime: input.mime,
    p_bytes: input.bytes,
  });
  const code = dbCode(error);
  if (code === "check-failed") return { status: "error", code: "label" };
  if (passThrough.has(code)) return { status: "error", code: code as UploadError };
  if (code === "not-found") return { status: "error", code: "not-allowed" };
  if (error || !docId) return { status: "error", code: "failed" };

  const link = await createUploadLink(incomingPath(found.id, docId));
  if (!link) {
    // Don't leave a row that counts towards the limit and can never finish.
    await rejectDocument(docId, "interrupted");
    return { status: "error", code: "failed" };
  }
  return { status: "upload", docId, uploadUrl: link.signedUrl };
}

export type FinishResult =
  { status: "ready" } | { status: "rejected"; reason: DocumentRejectReason } | { status: "failed" };

export async function finishDocumentAction(docId: string): Promise<FinishResult> {
  if (!isId(docId) || !documentsConfigured()) return { status: "failed" };
  if (!(await getViewer())) return { status: "failed" };

  // Only the person who added it, once, and only while it's waiting.
  const supabase = await portalClient();
  const { data: rows, error } = await supabase.rpc("start_case_document_check", { p_id: docId });
  const started = rows?.[0];
  if (error || !started) return { status: "failed" };
  const original = incomingPath(started.case_id, docId);

  const refuse = async (reason: DocumentRejectReason): Promise<FinishResult> => {
    // The refusal queues every file the document could have; deleting the original now is a head start.
    await rejectDocument(docId, reason);
    await removePaths(BUCKETS.incoming, [original]);
    return { status: "rejected", reason };
  };

  const input = await downloadIncoming(original);
  if (!input) return refuse("interrupted");
  if (!isDeclaredMime(started.mime)) return refuse("not-supported");
  const rebuilt = await rebuildDocument(input, started.mime);
  if (!rebuilt.ok) return refuse(rebuilt.reason);

  const saved = await saveDocument(documentPath(started.case_id, docId, rebuilt.mime), rebuilt.bytes, rebuilt.mime);
  if (!saved || !(await completeDocument(docId, rebuilt.mime, rebuilt.bytes.byteLength, rebuilt.pages)))
    return refuse("interrupted");
  await removePaths(BUCKETS.incoming, [original]);
  return { status: "ready" };
}

export type DeleteResult = { status: "done" } | { status: "error"; message: string };

/** The applicant deletes a document they added, also after the case closes. */
export async function deleteDocumentAction(docId: string): Promise<DeleteResult> {
  if (!isId(docId) || !(await getViewer())) return { status: "error", message: actionErrors.failed };
  const supabase = await portalClient();
  const { data: caseId, error } = await supabase.rpc("delete_case_document", { p_id: docId });
  if (error) return { status: "error", message: dbMessage(error) };
  // The database queued the files; this deletes them now if it can.
  if (caseId && documentsConfigured()) await removeDocumentFiles(caseId, docId);
  return { status: "done" };
}

/** An administrator removes a document that shouldn't be on the case. The applicant is told. */
export async function removeDocumentAction(docId: string, reason: string): Promise<DeleteResult> {
  if (!isId(docId) || !(await getViewer())) return { status: "error", message: actionErrors.failed };
  if (typeof reason !== "string" || reason.trim().length < 3 || reason.trim().length > 100)
    return { status: "error", message: actionErrors["reason-required"] };
  const supabase = await portalClient();
  const { data: caseId, error } = await supabase.rpc("remove_case_document", { p_id: docId, p_reason: reason.trim() });
  if (error) return { status: "error", message: dbMessage(error) };
  if (caseId && documentsConfigured()) await removeDocumentFiles(caseId, docId);
  return { status: "done" };
}
