import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ApplicationAnswers,
  AuthorizationCard,
  StatusCard,
  StatusHistory,
  categoryName,
} from "@/components/portal/CaseViews";
import { Conversation } from "@/components/portal/Conversation";
import { DocumentList, DocumentUpload } from "@/components/portal/Documents";
import { LocalTime } from "@/components/portal/LocalTime";
import { Card, Facts, PortalPage, Section } from "@/components/portal/ui";
import { latestUpdate, uploadCopy } from "@/copy/portal";
import { formatMilitaryDate } from "@/lib/dates";
import { caseByReference, caseDocuments, caseMessages, caseRequests, statusHistory } from "@/lib/portal/data";
import { documentsConfigured } from "@/lib/portal/documents/storage";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Case" };

export default async function CasePage({ params }: PageProps<"/portal/cases/[reference]">) {
  const { reference } = await params;
  const viewer = await requireViewer(`/portal/cases/${reference}`);
  const found = await caseByReference(reference);
  // Someone else's case and a case that doesn't exist look exactly the same.
  if (!found || found.applicant_id !== viewer.id) notFound();
  const [messages, documents, history, requests] = await Promise.all([
    caseMessages(found.id),
    caseDocuments(found.id),
    statusHistory(found.id),
    caseRequests(found.id),
  ]);
  const { applications: a } = found;
  const member = a.service_member_profiles;
  const forSomeoneElse = found.authorization_state !== "not-needed";
  const outstanding = requests.filter((r) => !r.completed_at);
  const closed = found.status === "closed";

  return (
    <PortalPage
      title={<span className="font-mono">{found.reference}</span>}
      lead={
        <p>
          {categoryName(a.assistance_type)} for {member.full_name}
        </p>
      }
    >
      <StatusCard found={found} asked={outstanding.length > 0}>
        {outstanding.length > 0 && (
          <div className="mt-6 border-t border-hairline pt-5">
            <h3 className="text-[0.9375rem] font-semibold text-amber">What we need from you</h3>
            <ul className="mt-3 space-y-3">
              {outstanding.map((r) => (
                <li key={r.id} className="max-w-(--measure-body) whitespace-pre-wrap text-platinum">
                  {r.body}
                  {r.due_on && (
                    <span className="block text-[0.875rem] text-silver">
                      Please reply by {formatMilitaryDate(r.due_on)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </StatusCard>

      <Card>
        <h2 className="sr-only">Case details</h2>
        <Facts
          columns={3}
          items={[
            { label: "Case number", value: <span className="font-mono">{found.reference}</span> },
            { label: "Applicant", value: a.applicant_name },
            { label: "Service member", value: member.full_name },
            { label: "Application", value: categoryName(a.assistance_type) },
            { label: "Submitted", value: <LocalTime iso={a.submitted_at} /> },
            { label: "Handled by", value: found.assigned_name ?? "Not assigned yet" },
            {
              label: "Latest update",
              value: (
                <>
                  {found.latest_kind === "applicant-message"
                    ? "You sent a message"
                    : latestUpdate(found.latest_kind, found.status)}
                  , <LocalTime iso={found.latest_at} />
                </>
              ),
            },
          ]}
        />
      </Card>

      <Section id={`messages-${found.reference}`} title="Messages">
        <Conversation
          key={found.reference}
          reference={found.reference}
          side="applicant"
          initial={messages}
          status={found.status}
          otherName="our team"
          documentsHref={documentsConfigured() && !closed ? `#documents-${found.reference}` : undefined}
        />
      </Section>

      <Section id={`documents-${found.reference}`} title="Supporting documents">
        <DocumentList documents={documents} mode="applicant" empty="No documents on this case yet." />
        {!documentsConfigured() ? (
          <p className="text-silver">{uploadCopy.notConnected}</p>
        ) : closed ? null : (
          <DocumentUpload
            reference={found.reference}
            forSomeoneElse={forSomeoneElse}
            memberRecordsAllowed={found.authorization_state === "confirmed"}
          />
        )}
      </Section>

      {forSomeoneElse && <AuthorizationCard state={found.authorization_state} />}

      <Section id={`history-${found.reference}`} title="Status history">
        <StatusHistory rows={history} />
      </Section>

      <details className="group border border-hairline bg-forest">
        <summary className="cursor-pointer px-5 py-4 font-semibold text-platinum md:px-6">Your application</summary>
        <div className="border-t border-hairline px-5 py-6 md:px-6">
          <ApplicationAnswers found={found} />
        </div>
      </details>
    </PortalPage>
  );
}
