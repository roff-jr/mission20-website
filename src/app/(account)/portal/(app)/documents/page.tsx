import type { Metadata } from "next";
import { DocumentList } from "@/components/portal/Documents";
import { Notice } from "@/components/portal/Notice";
import { PortalPage, Section, TextA } from "@/components/portal/ui";
import { uploadCopy } from "@/copy/portal";
import { myCases, myDocuments } from "@/lib/portal/data";
import { documentsConfigured } from "@/lib/portal/documents/storage";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Documents" };

export default async function DocumentsPage({ searchParams }: PageProps<"/portal/documents">) {
  const viewer = await requireViewer("/portal/documents");
  const [q, documents, cases] = await Promise.all([searchParams, myDocuments(viewer.id), myCases(viewer.id)]);
  const open = cases.filter((c) => c.status !== "closed");
  return (
    <PortalPage title="Submitted documents" lead={<p>{uploadCopy.privacy}</p>}>
      {q.document === "gone" && (
        <Notice tone="attention">That document isn&rsquo;t available. It may have been deleted.</Notice>
      )}
      <DocumentList
        documents={documents.map(({ cases: c, ...doc }) => ({ ...doc, reference: c.reference }))}
        mode="applicant"
        empty="You haven't added any documents."
      />
      {!documentsConfigured() ? (
        <p className="text-silver">{uploadCopy.notConnected}</p>
      ) : (
        open.length > 0 && (
          <Section id="add" title="Add a document to a case">
            <ul className="space-y-2">
              {open.map((c) => (
                <li key={c.id}>
                  <TextA
                    href={`/portal/cases/${c.reference}#documents-${c.reference}`}
                    className="font-mono whitespace-nowrap"
                  >
                    {c.reference}
                  </TextA>{" "}
                  <span className="text-silver">for {c.applications.service_member_profiles.full_name}</span>
                </li>
              ))}
            </ul>
          </Section>
        )
      )}
    </PortalPage>
  );
}
