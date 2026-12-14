import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import type { Route } from "next";
import { Suspense } from "react";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { MarginLog } from "@/components/layout/MarginLog";
import { AccountBadge } from "@/components/portal/AccountBadge";
import { Facts, History, MessageList, StatusPanel, Timestamp } from "@/components/portal/CaseParts";
import { DocumentList } from "@/components/portal/DocumentList";
import { DocumentUpload } from "@/components/portal/DocumentUpload";
import { MessageForm } from "@/components/portal/MessageForm";
import { WithdrawForm } from "@/components/portal/WithdrawForm";
import { NotConnected } from "@/components/portal/NotConnected";
import { Notice } from "@/components/portal/Notice";
import { TextLink } from "@/components/ui/TextLink";
import {
  branches,
  caseCategories,
  caseLimits,
  consentLabels,
  deletionDue,
  labelFor,
  relationships,
  type ConsentState,
} from "@/config/family-cases";
import { accountRoutes } from "@/config/routes";
import { caseCopy as c, createdCopy, documentsCopy as d, portalCopy } from "@/copy/portal";
import { postMessageAction, withdrawConsentAction } from "../../actions";
import { caseByReference } from "@/lib/family/cases";
import { caseDocuments } from "@/lib/family/documents/queries";
import { documentsConfigured } from "@/lib/family/documents/storage";
import { requireViewer } from "@/lib/family/session";
import { familyPortalConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Your request",
  description: "One family assistance request: where it stands, its history and its messages. Private to you.",
  robots: { index: false, follow: false },
};

export default function Page({ params, searchParams }: PageProps<"/portal/cases/[reference]">) {
  const configured = familyPortalConfigured();
  return (
    <>
      <PageHeader
        label="REQUEST"
        heading="Your request"
        lead={portalCopy.free}
        aside={
          configured ? (
            <div className="space-y-4">
              <TextLink href={accountRoutes.portal.path} className="text-[0.875rem]">
                {portalCopy.backToRequests}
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
          <CaseView params={params} searchParams={searchParams} />
        </Suspense>
      ) : (
        <MarginLog as="div" className="pt-16 pb-40">
          <NotConnected />
        </MarginLog>
      )}
    </>
  );
}

async function CaseView({ params, searchParams }: PageProps<"/portal/cases/[reference]">) {
  const { reference } = await params;
  const viewer = await requireViewer(`/portal/cases/${reference}`);
  const found = await caseByReference(reference);
  if (!found) notFound();
  const { row, events, messages } = found;

  const isFamily = row.applicant_id === viewer.id || row.member_id === viewer.id;
  if (!isFamily) redirect(`/staff/cases/${row.reference}` as Route);

  const query = await searchParams;
  const justOpened = query.new === "1";
  const consentNote =
    row.consent === "pending" || row.consent === "declined" || row.consent === "expired" || row.consent === "withdrawn"
      ? c.consentNotes[row.consent]
      : null;
  const closed = row.status === "case-closed";
  // Only the service member who agreed sees the way to withdraw.
  const canWithdraw = row.member_id === viewer.id && row.consent === "confirmed" && !closed;

  // Same rules as begin_family_document, so the form only shows when adding can work.
  const documents = await caseDocuments(row.id);
  const kept = documents.filter((doc) => doc.status !== "rejected").length;
  const blocked = row.closed_at
    ? "closed"
    : row.consent !== "not-needed" && row.consent !== "confirmed"
      ? "consent"
      : kept >= caseLimits.documentsPerCase
        ? "full"
        : null;

  return (
    <div className="space-y-24 pt-16 pb-40">
      {justOpened && (
        <MarginLog as="div">
          <Notice tone="info" live="status" className="max-w-2xl space-y-3">
            <h2 className="font-semibold">{createdCopy.heading}</h2>
            <p className="text-silver">{createdCopy.body(row.reference)}</p>
            {query.consent === "sent" && <p className="text-silver">{createdCopy.consentSent}</p>}
            {query.consent === "unsent" && <p className="text-silver">{createdCopy.consentNotSent}</p>}
          </Notice>
        </MarginLog>
      )}

      <PageSection id="status" heading={c.statusHeading}>
        <div className="max-w-3xl">
          <StatusPanel status={row.status}>
            {consentNote && <p className="mt-4 max-w-(--measure-body) text-silver">{consentNote}</p>}
            {row.closed_at && (
              <p className="mt-4 text-silver">
                {c.deletionDue} <Timestamp iso={deletionDue(row.closed_at)} withTime />.
              </p>
            )}
          </StatusPanel>
        </div>
      </PageSection>

      <PageSection id="details" heading={c.detailsHeading}>
        <div className="max-w-3xl space-y-8">
          <Facts
            items={[
              [
                c.labels.reference,
                <span key="r" className="font-mono">
                  {row.reference}
                </span>,
              ],
              [c.labels.opened, <Timestamp key="o" iso={row.created_at} />],
              [c.labels.category, labelFor(caseCategories, row.category)],
              [c.labels.branch, labelFor(branches, row.branch)],
              [c.labels.relationship, labelFor(relationships, row.relationship)],
              ...(row.consent !== "not-needed"
                ? [[c.labels.consent, consentLabels[row.consent as ConsentState]] as [string, string]]
                : []),
            ]}
          />
          <p className="max-w-(--measure-body) whitespace-pre-line text-platinum">{row.summary}</p>
        </div>
      </PageSection>

      <PageSection id="messages" heading={c.messagesHeading}>
        <div className="max-w-3xl space-y-10">
          <MessageList messages={messages} viewerId={viewer.id} applicantName={row.applicant_name} />
          {closed ? (
            <p className="text-silver">{c.closed}</p>
          ) : (
            <MessageForm action={postMessageAction.bind(null, row.reference)} />
          )}
        </div>
      </PageSection>

      <PageSection id="documents" heading={d.heading}>
        <div className="max-w-3xl space-y-10">
          <div className="space-y-2">
            <p className="max-w-(--measure-body) text-silver">{d.intro}</p>
            <p className="text-[0.875rem] text-silver">{d.counter(kept)}</p>
          </div>
          <DocumentList documents={documents} reference={row.reference} viewerId={viewer.id} />
          {blocked ? (
            <p className="text-silver">{d.notAllowed[blocked]}</p>
          ) : documentsConfigured() ? (
            <DocumentUpload reference={row.reference} />
          ) : (
            <p className="text-silver">{d.errors.unavailable}</p>
          )}
        </div>
      </PageSection>

      <PageSection id="history" heading={c.historyHeading}>
        <div className="max-w-3xl">
          <History
            events={events}
            people={{
              viewerId: viewer.id,
              applicantId: row.applicant_id,
              memberId: row.member_id,
              applicantIsMember: row.relationship === "self",
            }}
          />
        </div>
      </PageSection>

      {canWithdraw && (
        <PageSection id="agreement" heading={c.withdraw.heading}>
          <div className="max-w-3xl space-y-8">
            <p className="max-w-(--measure-body) text-silver">{c.withdraw.body}</p>
            <WithdrawForm action={withdrawConsentAction.bind(null, row.reference)} />
          </div>
        </PageSection>
      )}
    </div>
  );
}
