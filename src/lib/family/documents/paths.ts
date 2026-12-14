/**
 * Where a document's files live in storage. The database builds the same
 * paths when it queues files for deletion (private.queue_family_document_files
 * in migration 0007), so the two must agree: lower-case ids, the original as
 * <case>/<doc>, the rebuilt file as <case>/<doc>.pdf or .jpg.
 */

export const BUCKETS = { incoming: "family-uploads-incoming", documents: "family-documents" } as const;

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isId(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

/** Only a real id can become part of a path: no slashes, no "..". */
function id(value: string): string {
  if (!uuid.test(value)) throw new Error("storage path: not an id");
  return value.toLowerCase();
}

export function incomingPath(caseId: string, docId: string): string {
  return `${id(caseId)}/${id(docId)}`;
}

export function documentPath(caseId: string, docId: string, mime: "application/pdf" | "image/jpeg"): string {
  return `${incomingPath(caseId, docId)}${mime === "application/pdf" ? ".pdf" : ".jpg"}`;
}
