import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoryName } from "@/components/portal/CaseViews";
import { Conversation } from "@/components/portal/Conversation";
import { Inbox } from "@/components/portal/InboxPage";
import { PortalPage, StatusBadge, TextA } from "@/components/portal/ui";
import { caseByReference, caseMessages, conversations } from "@/lib/portal/data";
import { documentsConfigured } from "@/lib/portal/documents/storage";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Conversation" };

export default async function ConversationPage({ params }: PageProps<"/portal/messages/[reference]">) {
  const { reference } = await params;
  const viewer = await requireViewer(`/portal/messages/${reference}`);
  const found = await caseByReference(reference);
  if (!found || found.applicant_id !== viewer.id) notFound();
  const [messages, items] = await Promise.all([caseMessages(found.id), conversations("applicant")]);
  return (
    <PortalPage
      title="Messages"
      lead={
        <p className="xl:hidden">
          <TextA href="/portal/messages">All conversations</TextA>
        </p>
      }
    >
      <Inbox base="/portal/messages" side="applicant" items={items} current={reference} empty="No conversations yet.">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div>
            <h2 className="font-semibold text-platinum">{categoryName(found.applications.assistance_type)}</h2>
            <p className="font-mono text-[0.875rem]">
              <TextA href={`/portal/cases/${reference}`}>{reference}</TextA>
            </p>
          </div>
          <StatusBadge status={found.status} />
        </div>
        <Conversation
          key={reference}
          reference={reference}
          side="applicant"
          initial={messages}
          status={found.status}
          otherName="our team"
          documentsHref={
            documentsConfigured() && found.status !== "closed"
              ? `/portal/cases/${reference}#documents-${reference}`
              : undefined
          }
        />
      </Inbox>
    </PortalPage>
  );
}
