import { beginDocumentAction, finishDocumentAction } from "@/app/(account)/document-actions";
import { portalLimits } from "@/config/portal";
import { rejectReasons, uploadErrors } from "@/copy/portal";

export const acceptedTypes = ["application/pdf", "image/jpeg", "image/png"];
export const acceptAttribute = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";

/** What's wrong with a file before it's sent, or null. */
export function fileProblem(file: File): string | null {
  if (!acceptedTypes.includes(file.type)) return uploadErrors["not-supported"];
  if (file.size === 0) return uploadErrors.file;
  if (file.size > portalLimits.documentBytes) return uploadErrors["too-large"];
  return null;
}

/** A starting name for a document: the file's own name without its ending. */
export function labelFromFile(name: string): string {
  return name
    .replace(/\.[A-Za-z0-9]{2,5}$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\d{6,}/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, portalLimits.documentLabelMax);
}

export type UploadPhase = { step: "uploading"; percent: number } | { step: "checking" };

function put(url: string, file: File, onProgress: (percent: number) => void): Promise<void> {
  return new Promise((resolve) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("content-type", file.type);
    request.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    // Failures end here too: the check that follows finds no file and says the upload was interrupted.
    request.onloadend = () => resolve();
    request.send(file);
  });
}

/**
 * Adds one document: ask for a one-time link, send the file straight to
 * storage, then have the server check it. Resolves to null when it's in, or
 * to a sentence about what went wrong.
 */
export async function uploadDocument(
  reference: string,
  { file, label, about }: { file: File; label: string; about: "applicant" | "service-member" },
  onPhase: (phase: UploadPhase) => void = () => {},
): Promise<string | null> {
  const problem = fileProblem(file);
  if (problem) return problem;
  try {
    onPhase({ step: "uploading", percent: 0 });
    const begun = await beginDocumentAction(reference, {
      label,
      about,
      mime: file.type,
      bytes: file.size,
      covered: true,
    });
    if (begun.status === "error") return uploadErrors[begun.code];
    await put(begun.uploadUrl, file, (percent) => onPhase({ step: "uploading", percent }));
    onPhase({ step: "checking" });
    const finished = await finishDocumentAction(begun.docId);
    if (finished.status === "rejected") return rejectReasons[finished.reason];
    return finished.status === "ready" ? null : uploadErrors.failed;
  } catch {
    return uploadErrors.failed;
  }
}
