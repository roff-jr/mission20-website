import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Select } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { MarginLog } from "@/components/layout/MarginLog";
import { AccountBadge } from "@/components/portal/AccountBadge";
import { Facts, History, MessageList, StatusPanel, Timestamp } from "@/components/portal/CaseParts";
import { DocumentList } from "@/components/portal/DocumentList";
import { NotConnected } from "@/components/portal/NotConnected";
import { Notice } from "@/components/portal/Notice";
import { StaffForm } from "@/components/portal/StaffForm";
import { TextLink } from "@/components/ui/TextLink";
import {
  branches,
  caseCategories,
  caseLimits,
  caseStatuses,
  consentLabels,
  deletionDue,
  labelFor,
  relationships,
  type ConsentState,
} from "@/config/family-cases";
import { accountRoutes } from "@/config/routes";
import { portalCopy, staffCopy as c } from "@/copy/portal";
import {
  assignAction,
  reissueConsentAction,
  setStatusAction,
  staffMessageAction,
  staffRemoveDocumentAction,
} from "../../actions";
import { caseByReference, staffMembers } from "@/lib/family/cases";
import { caseDocuments } from "@/lib/family/documents/queries";
import { requireStaff } from "@/lib/family/session";
import { familyPortalConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Case",
  description: "One family assistance case in the staff console: status, agreement, messages and internal notes.",
  robots: { index: false, follow: false },
};

export default function Page({ params }: PageProps<"/staff/cases/[reference]">) {
  const configured = familyPortalConfigured();
  return (
    <>
      <PageHeader
        label="CASE"
        heading="Family assistance case"
        lead={c.reminder}
        aside={
          configured ? (
            <div className="space-y-4">
              <TextLink href={accountRoutes.staff.path} className="text-[0.875rem]">
                {accountRoutes.staff.title}
              </TextLink>
              <Suspense fallback={null}>
                <AccountBadge />
              </Suspense>
            </div>
          ) : undefined
        }
      />
      {configured ? (
        <Suspense
          fallback={
            <MarginLog as="div" className="pt-16 pb-40">
              <p className="text-silver">{portalCopy.loading}</p>
            </MarginLog>
          }
        >
          <CaseConsole params={params} />
        </Suspense>
      ) : (
        <MarginLog as="div" className="pt-16 pb-40">
          <NotConnected />
        </MarginLog>
      )}
    </>
  );
}

async function CaseConsole({ params }: Pick<PageProps<"/staff/cases/[reference]">, "params">) {
  const { reference } = await params;
  const viewer = await requireStaff(`/staff/cases/${reference}`);
  const [found, staff] = await Promise.all([caseByReference(reference), staffMembers()]);
  if (!found) notFound();
  const { row, events, messages } = found;
  const documents = await caseDocuments(row.id);

  const isAdmin = viewer.role === "admin";
  const mine = row.assigned_to === viewer.id;
  const canEdit = mine || isAdmin;
  const closed = row.status === "case-closed";
  const consentOk = row.consent === "not-needed" || row.consent === "confirmed";
  const assignedName = row.assigned_to
    ? row.assigned_to === viewer.id
      ? "You"
      : (staff.find((s) => s.id === row.assigned_to)?.name ?? "Another staff member")
    : c.unassigned;

  return (
    <div className="space-y-24 pt-16 pb-40">
      <PageSection id="status" heading={row.reference}>
        <div className="max-w-3xl space-y-8">
          <StatusPanel status={row.status} />
          <Facts
            items={[
              ["Applicant", row.applicant_name],
              [c.columns.category, labelFor(caseCategories, row.category)],
              ["Branch", labelFor(branches, row.branch)],
              ["Connection", labelFor(relationships, row.relationship)],
              [c.columns.consent, consentLabels[row.consent as ConsentState] ?? row.consent],
              ["Assigned to", assignedName],
              ["Opened", <Timestamp key="o" iso={row.created_at} withTime />],
              [c.columns.updated, <Timestamp key="u" iso={row.updated_at} withTime />],
              ...(row.closed_at
                ? ([
                    [c.closedAt, <Timestamp key="c" iso={row.closed_at} withTime />],
                    [c.deletionDue, <Timestamp key="d" iso={deletionDue(row.closed_at)} withTime />],
                  ] as [string, ReactNode][])
                : []),
            ]}
          />
          <p className="max-w-(--measure-body) whitespace-pre-line text-platinum">{row.summary}</p>
        </div>
      </PageSection>

      <PageSection id="assignment" heading="Assignment">
        <div className="max-w-3xl space-y-6">
          {!row.assigned_to && !closed && (
            <StaffForm action={assignAction.bind(null, row.reference)} submit={c.claim} variant="primary">
              <input type="hidden" name="assignee" value={viewer.id} />
            </StaffForm>
          )}
          {mine && !isAdmin && (
            <StaffForm action={assignAction.bind(null, row.reference)} submit={c.release}>
              <input type="hidden" name="assignee" value="" />
            </StaffForm>
          )}
          {isAdmin && (
            <StaffForm action={assignAction.bind(null, row.reference)} submit={c.assignSubmit}>
              <Field label={c.assign} required>
                {(props) => (
                  <Select {...props} name="assignee" defaultValue={row.assigned_to ?? ""} width="max-w-sm">
                    <option value="">{c.unassigned}</option>
                    {staff
                      .filter((s) => s.id !== row.applicant_id && s.id !== row.member_id)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.id === viewer.id ? `${s.name} (you)` : s.name}
                        </option>
                      ))}
                  </Select>
                )}
              </Field>
            </StaffForm>
          )}
          {!canEdit && row.assigned_to && <p className="text-silver">{c.claimFirst}</p>}
        </div>
      </PageSection>

      {canEdit && !closed && (
        <PageSection id="update" heading="Update status">
          <div className="max-w-3xl space-y-10">
            <StaffForm
              action={setStatusAction.bind(null, row.reference)}
              submit={c.setStatus}
              variant="primary"
              textarea={{ name: "note", label: c.noteLabel, help: c.noteHelp, maxLength: caseLimits.noteMax }}
            >
              <Field label={c.statusLegend} help={c.closeHelp} required>
                {(props) => (
                  <Select {...props} name="status" defaultValue={row.status} width="max-w-md">
                    {caseStatuses.map((s) => (
                      <option key={s.slug} value={s.slug} disabled={s.needsConsent && !consentOk}>
                        {s.needsConsent && !consentOk ? `${s.label} (needs agreement)` : s.label}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </StaffForm>
            {(row.consent === "pending" || row.consent === "expired") && (
              <div className="space-y-3 border-t border-hairline pt-8">
                <p className="max-w-(--measure-body) text-[0.875rem] text-silver">{c.reissueHelp}</p>
                <StaffForm action={reissueConsentAction.bind(null, row.reference)} submit={c.reissue} />
              </div>
            )}
          </div>
        </PageSection>
      )}

      <PageSection id="messages" heading="Messages and notes">
        <div className="max-w-3xl space-y-12">
          <MessageList messages={messages} viewerId={viewer.id} applicantName={row.applicant_name} />
          {closed ? (
            <Notice tone="info">{c.closedMessages}</Notice>
          ) : canEdit ? (
            <div className="grid gap-12 md:grid-cols-2">
              <StaffForm
                action={staffMessageAction.bind(null, row.reference, false)}
                submit={c.sendReply}
                textarea={{ name: "body", label: c.replyLabel, maxLength: caseLimits.messageMax, required: true }}
              />
              <StaffForm
                action={staffMessageAction.bind(null, row.reference, true)}
                submit={c.addNote}
                textarea={{
                  name: "body",
                  label: c.internalLabel,
                  help: c.internalHelp,
                  maxLength: caseLimits.messageMax,
                  required: true,
                }}
              />
            </div>
          ) : (
            <p className="text-silver">{c.claimFirst}</p>
          )}
        </div>
      </PageSection>

      <PageSection id="documents" heading={c.documents.heading}>
        <div className="max-w-3xl space-y-8">
          <p className="max-w-(--measure-body) text-silver">{c.documents.reminder}</p>
          {/* Staff never upload. They open, and the assigned staff member or an administrator can remove. */}
          <DocumentList
            documents={documents}
            reference={row.reference}
            viewerId={viewer.id}
            action={
              canEdit
                ? (doc) => (
                    <details className="group w-full max-w-xl">
                      <summary
                        aria-label={c.documents.removeLabel(doc.label)}
                        className="inline-flex min-h-10 cursor-pointer list-none items-center px-1 text-[0.875rem] font-semibold text-silver hover:text-platinum focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        {c.documents.remove}
                      </summary>
                      <div className="mt-4">
                        <StaffForm
                          action={staffRemoveDocumentAction.bind(null, row.reference, doc.id)}
                          submit={c.documents.remove}
                          pendingLabel={c.documents.removing}
                          textarea={{
                            name: "reason",
                            label: c.documents.reasonLabel,
                            help: c.documents.reasonHelp,
                            maxLength: 300,
                            required: true,
                          }}
                        />
                      </div>
                    </details>
                  )
                : undefined
            }
          />
        </div>
      </PageSection>

      <PageSection id="history" heading="History">
        <div className="max-w-3xl">
          <History
            events={events}
            showInternal
            people={{
              viewerId: viewer.id,
              applicantId: row.applicant_id,
              memberId: row.member_id,
              applicantIsMember: row.relationship === "self",
            }}
          />
        </div>
      </PageSection>
    </div>
  );
}
