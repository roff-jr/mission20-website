import type { ReactNode } from "react";
import { isDocumentRejectReason } from "@/config/family-cases";
import { documentsCopy as d } from "@/copy/portal";
import type { DocumentRow } from "@/lib/family/documents/queries";
import { Timestamp } from "./CaseParts";
import { DeleteDocumentButton } from "./DocumentUpload";

/**
 * A request's documents. "Open" is a plain link, never prefetched: following
 * it writes an opening into the request's history, so only a real click may.
 * No previews or thumbnails, by design.
 */
export function DocumentList({
  documents,
  reference,
  viewerId,
  action,
}: {
  documents: DocumentRow[];
  reference: string;
  viewerId: string;
  /** Extra control per ready document, such as the staff console's Remove form. */
  action?: (doc: DocumentRow) => ReactNode;
}) {
  if (!documents.length) return <p className="text-silver">{d.empty}</p>;
  return (
    <ul className="divide-y divide-hairline border-y border-hairline">
      {documents.map((doc) => {
        const refused = doc.status === "rejected";
        const reason = refused && isDocumentRejectReason(doc.reject_reason) ? d.reasons[doc.reject_reason] : null;
        const ready = doc.status === "ready";
        const own = doc.uploaded_by === viewerId;
        return (
          <li key={doc.id} className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 py-5">
            <div className="min-w-0 space-y-1">
              <p className="font-semibold break-words text-platinum">{doc.label}</p>
              <p className="text-[0.875rem] text-silver">
                {ready ? d.status.ready : refused ? null : d.status[doc.status as "waiting" | "checking"]}
                {ready && doc.pages ? ` · ${d.pages(doc.pages)}` : null}
                {ready && doc.ready_at ? (
                  <>
                    {" · "}
                    {d.addedOn} <Timestamp iso={doc.ready_at} />
                  </>
                ) : null}
              </p>
              {reason && <p className="text-[0.875rem] text-amber">{reason}</p>}
            </div>
            <div className="flex flex-wrap items-start gap-3">
              {ready && (
                <a
                  href={`/portal/documents/${doc.id}`}
                  aria-label={d.openLabel(doc.label)}
                  className="inline-flex min-h-10 items-center rounded-control border border-hairline-strong px-4 text-[0.875rem] font-semibold text-platinum hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {d.open}
                </a>
              )}
              {own && (ready || refused) && (
                <DeleteDocumentButton reference={reference} docId={doc.id} label={doc.label} />
              )}
              {ready && action?.(doc)}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
