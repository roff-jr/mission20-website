import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  AskMemberForm,
  AssignForm,
  NextStepsForm,
  NoteForm,
  RecordAuthorizationForm,
  StatusForm,
} from "@/components/portal/AdminForms";
import { AuditList } from "@/components/portal/AuditList";
import { ApplicationAnswers, categoryName, StatusHistory } from "@/components/portal/CaseViews";
import { Conversation } from "@/components/portal/Conversation";
import { DocumentList } from "@/components/portal/Documents";
import { FollowUps } from "@/components/portal/FollowUps";
import { LocalTime } from "@/components/portal/LocalTime";
import { Notice } from "@/components/portal/Notice";
import { Card, Facts, PortalPage, Section, StatusBadge, TextA } from "@/components/portal/ui";
import type { AuthorizationState } from "@/config/portal";
import { authorizationCopy, latestUpdate, statusNote } from "@/copy/portal";
import {
  applicantById,
  auditLog,
  caseAuthorizations,
  caseByReference,
  caseDocuments,
  caseMessages,
  caseNotes,
  caseRequests,
  statusHistory,
  teamMembers,
} from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";
import { portalClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Case" };

export default async function AdminCasePage({ params }: PageProps<"/admin/cases/[reference]">) {
  const { reference } = await params;
  const viewer = await requireTeam(`/admin/cases/${reference}`);
  const found = await caseByReference(reference);
  // Nobody works on a case they opened themselves.
  if (!found || found.applicant_id === viewer.id) notFound();
  const supabase = await portalClient();
  await supabase.rpc("record_admin_view", { p_case_id: found.id });
  const [applicant, messages, documents, history, requests, notes, authorizations, audit, team] = await Promise.all([
    applicantById(found.applicant_id),
    caseMessages(found.id),
    caseDocuments(found.id),
    statusHistory(found.id),
    caseRequests(found.id),
    caseNotes(found.id),
    caseAuthorizations(found.id),
    auditLog({ caseId: found.id }),
    teamMembers(),
  ]);
  const a = found.applications;
  const state = found.authorization_state as AuthorizationState;
  const authorization = authorizationCopy[state];
  const forSomeoneElse = state !== "not-needed";

  return (
    <PortalPage
      title={<span className="font-mono">{found.reference}</span>}
      lead={
        <p>
          {categoryName(a.assistance_type)} for {a.service_member_profiles.full_name}
        </p>
      }
      actions={<StatusBadge status={found.status} />}
    >
      {forSomeoneElse && state !== "confirmed" && (
        <Notice tone="attention" live="none">
          <p className="font-semibold">Service member&rsquo;s authorization: {authorization.label.toLowerCase()}</p>
          <p className="mt-1 text-[0.9375rem] text-silver">{authorization.admin}</p>
        </Notice>
      )}

      <Card>
        <h2 className="sr-only">Case details</h2>
        <Facts
          columns={3}
          items={[
            {
              label: "Applicant",
              value: applicant ? (
                <TextA href={`/admin/applicants/${applicant.account_number}`}>{a.applicant_name}</TextA>
              ) : (
                a.applicant_name
              ),
            },
            { label: "Service member", value: a.service_member_profiles.full_name },
            { label: "Relationship", value: a.relationship },
            { label: "Submitted", value: <LocalTime iso={a.submitted_at} /> },
            { label: "Assigned to", value: found.assigned_name ?? "Nobody" },
            {
              label: "Latest update",
              value: (
                <>
                  {latestUpdate(found.latest_kind, found.status)}, <LocalTime iso={found.latest_at} />
                </>
              ),
            },
          ]}
        />
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="space-y-5">
          <h2 className="text-[1.0625rem] font-semibold text-platinum">Status</h2>
          <StatusForm reference={reference} status={found.status} />
          <p className="border-t border-hairline pt-4 text-[0.875rem] text-silver">{statusNote}</p>
        </Card>
        <div className="space-y-6">
          <Card className="space-y-5">
            <h2 className="text-[1.0625rem] font-semibold text-platinum">Who&rsquo;s handling it</h2>
            <AssignForm
              reference={reference}
              assignedTo={found.assigned_to}
              team={team
                .filter((t) => t.id !== found.applicant_id)
                .map((t) => ({
                  id: t.id,
                  name: t.display_name ?? `Unnamed ${t.role === "admin" ? "administrator" : "team member"}`,
                }))}
              viewerId={viewer.id}
              canAssignOthers={viewer.role === "admin"}
            />
          </Card>
          <Card>
            <NextStepsForm reference={reference} nextSteps={found.next_steps} />
          </Card>
        </div>
      </div>

      <Section id={`application-${reference}`} title="Application">
        <Card>
          <ApplicationAnswers found={found} />
        </Card>
      </Section>

      <Section id={`messages-${reference}`} title="Messages">
        <Conversation
          key={reference}
          reference={reference}
          side="admin"
          initial={messages}
          status={found.status}
          otherName={a.applicant_name}
        />
      </Section>

      <Section id={`follow-ups-${reference}`} title="Follow-ups">
        <FollowUps
          items={requests.map((r) => ({ ...r }))}
          empty="Nothing asked for. Send a request for more information in the conversation above to start one."
        />
      </Section>

      <Section id={`documents-${reference}`} title="Supporting documents">
        <DocumentList documents={documents} mode="admin" empty="The applicant hasn't added any documents." />
      </Section>

      {forSomeoneElse && (
        <Section id={`authorization-${reference}`} title="Service member's authorization">
          <Card className="space-y-6">
            <div>
              <p className="font-semibold text-platinum">{authorization.label}</p>
              <p className="mt-1 max-w-(--measure-body) text-silver">{authorization.admin}</p>
            </div>
            {authorizations.length > 0 && (
              <ul className="space-y-3 border-t border-hairline pt-5 text-[0.9375rem] text-silver">
                {authorizations.map((z) => (
                  <li key={z.id}>
                    {z.basis ? (
                      <>
                        Recorded by the team <LocalTime iso={z.created_at} />: {z.basis}
                      </>
                    ) : (
                      <>
                        Asked <span className="break-all text-platinum">{z.member_email}</span>{" "}
                        <LocalTime iso={z.created_at} />.{" "}
                        {z.withdrawn_at ? (
                          <>
                            Agreed as {z.signed_name}, then withdrew <LocalTime iso={z.withdrawn_at} />.
                          </>
                        ) : z.answer === "confirmed" && z.answered_at ? (
                          <>
                            Agreed as {z.signed_name} <LocalTime iso={z.answered_at} />.
                          </>
                        ) : z.answer === "declined" ? (
                          "Declined."
                        ) : z.emailed_at ? (
                          "No answer yet."
                        ) : (
                          <span className="text-amber">The email didn&rsquo;t go out.</span>
                        )}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {state !== "confirmed" && found.status !== "closed" && (
              <div className="grid gap-8 border-t border-hairline pt-6 xl:grid-cols-2">
                <AskMemberForm reference={reference} />
                <RecordAuthorizationForm reference={reference} />
              </div>
            )}
          </Card>
        </Section>
      )}

      <Section id={`notes-${reference}`} title="Internal notes">
        <Card className="space-y-6">
          {notes.length > 0 && (
            <ul className="space-y-5 border-b border-hairline pb-6">
              {notes.map((n) => (
                <li key={n.id}>
                  <p className="text-[0.875rem] text-silver">
                    <span className="font-semibold text-platinum">{n.author_name}</span>,{" "}
                    <LocalTime iso={n.created_at} />
                  </p>
                  <p className="mt-1 max-w-(--measure-body) break-words whitespace-pre-wrap text-platinum">{n.body}</p>
                </li>
              ))}
            </ul>
          )}
          <NoteForm reference={reference} />
        </Card>
      </Section>

      <Section id={`history-${reference}`} title="Status history">
        <StatusHistory rows={history} />
      </Section>

      <details className="border border-hairline bg-forest">
        <summary className="cursor-pointer px-5 py-4 font-semibold text-platinum md:px-6">
          Case record: who did what, and when
        </summary>
        <div className="border-t border-hairline px-5 py-6 md:px-6">
          <AuditList rows={audit} showCase={false} />
          <p className="mt-4 text-[0.875rem]">
            <TextA href={`/admin/audit?case=${reference}`}>Open the full record</TextA>
          </p>
        </div>
      </details>
    </PortalPage>
  );
}
