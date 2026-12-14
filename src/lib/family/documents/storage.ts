import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { DocumentRejectReason } from "@/config/family-cases";
import { serverEnv } from "@/lib/env/server";
import type { Database } from "@/lib/supabase/database.types";
import { BUCKETS, documentPath, incomingPath } from "./paths";

/**
 * The one place the service role key is used for family documents. Storage
 * has no idea who a family is, so every call here must come after a database
 * function, called as the signed-in person through the portal client, has
 * already said yes (begin, start check, open, delete, staff remove). This file
 * decides nothing about who may do what; it only moves files.
 *
 * Errors come back as null or false, never as a thrown storage message, so
 * nothing about a path or bucket can reach a page.
 */

export function documentsConfigured(): boolean {
  const env = serverEnv();
  return !!env.SUPABASE_URL && !!env.SUPABASE_PUBLISHABLE_KEY && !!env.SUPABASE_SERVICE_ROLE_KEY;
}

function service() {
  const env = serverEnv();
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Family documents are not configured (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).");
  }
  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

/** A one-time link the browser uploads the original to. Signed upload links last 2 hours. */
export async function createUploadLink(path: string): Promise<{ signedUrl: string } | null> {
  const { data, error } = await service().storage.from(BUCKETS.incoming).createSignedUploadUrl(path, { upsert: false });
  return error ? null : { signedUrl: data.signedUrl };
}

export async function downloadIncoming(path: string): Promise<Uint8Array | null> {
  const { data, error } = await service().storage.from(BUCKETS.incoming).download(path);
  return error ? null : new Uint8Array(await data.arrayBuffer());
}

export async function saveDocument(path: string, bytes: Uint8Array, mime: string): Promise<boolean> {
  const { error } = await service()
    .storage.from(BUCKETS.documents)
    .upload(path, bytes, { contentType: mime, upsert: false, cacheControl: "0" });
  return !error;
}

/** Removing a path that isn't there counts as done, so a retry is harmless. */
export async function removePaths(bucket: string, paths: string[]): Promise<boolean> {
  if (!paths.length) return true;
  const { error } = await service().storage.from(bucket).remove(paths);
  return !error;
}

/**
 * Removes every file a document can have, straight away. The database has
 * queued the same paths, so the hourly sweep finishes the job if this fails.
 */
export async function removeDocumentFiles(caseId: string, docId: string): Promise<void> {
  await Promise.all([
    removePaths(BUCKETS.incoming, [incomingPath(caseId, docId)]),
    removePaths(BUCKETS.documents, [
      documentPath(caseId, docId, "application/pdf"),
      documentPath(caseId, docId, "image/jpeg"),
    ]),
  ]);
}

/**
 * Originals in the incoming bucket older than the given age. Nothing should
 * be there for long: a finished check deletes its original, and a refusal or
 * the sweep queues it. One can still land late, because an upload link lasts
 * 2 hours and the sweep may have given up on its row after 1, so the hourly
 * sweep looks for leftovers. Paths are <case>/<doc>: one folder level.
 */
export async function staleIncoming(olderThanMs: number, now = Date.now()): Promise<string[] | null> {
  const bucket = service().storage.from(BUCKETS.incoming);
  const folders = await bucket.list("", { limit: 1000 });
  if (folders.error) return null;
  const stale: string[] = [];
  for (const folder of folders.data.filter((f) => f.id === null)) {
    const files = await bucket.list(folder.name, { limit: 1000 });
    if (files.error) return null;
    for (const file of files.data) {
      if (file.id && file.created_at && now - Date.parse(file.created_at) > olderThanMs) {
        stale.push(`${folder.name}/${file.name}`);
      }
    }
  }
  return stale;
}

export async function viewLink(path: string, seconds: number): Promise<string | null> {
  const { data, error } = await service().storage.from(BUCKETS.documents).createSignedUrl(path, seconds);
  return error ? null : data.signedUrl;
}

// Database functions only the server may call (migration 0008). ---------------------------

export async function completeDocument(
  id: string,
  mime: "application/pdf" | "image/jpeg",
  bytes: number,
  pages: number,
): Promise<boolean> {
  const { error } = await service().rpc("complete_family_document", {
    p_id: id,
    p_mime: mime,
    p_bytes: bytes,
    p_pages: pages,
  });
  return !error;
}

/** "interrupted" is for an upload whose file never arrived or couldn't be saved. */
export async function rejectDocument(id: string, reason: DocumentRejectReason): Promise<boolean> {
  const { error } = await service().rpc("reject_family_document", { p_id: id, p_reason: reason });
  return !error;
}

export type QueuedDeletion = { id: number; bucket: string; path: string };

export async function queuedDeletions(limit: number): Promise<QueuedDeletion[] | null> {
  const { data, error } = await service().rpc("family_document_deletions", { p_limit: limit });
  return error ? null : data;
}

export async function deletionsDone(ids: number[]): Promise<boolean> {
  if (!ids.length) return true;
  const { error } = await service().rpc("family_document_deletions_done", { p_ids: ids });
  return !error;
}

/** Marks interrupted uploads and drops day-old refusals; returns how many rows changed. */
export async function sweepStaleDocuments(): Promise<number | null> {
  const { data, error } = await service().rpc("sweep_stale_family_documents");
  return error ? null : data;
}
