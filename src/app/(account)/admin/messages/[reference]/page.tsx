import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Conversation } from "@/components/portal/Conversation";
import { Inbox } from "@/components/portal/InboxPage";
import { PortalPage, StatusBadge, TextA } from "@/components/portal/ui";
import { caseByReference, caseMessages, conversations } from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";
import { portalClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Conversation" };

export default async function AdminConversationPage({ params }: PageProps<"/admin/messages/[reference]">) {
  const { reference } = await params;
  const viewer = await requireTeam(`/admin/messages/${reference}`);
  const found = await caseByReference(reference);
  if (!found || found.applicant_id === viewer.id) notFound();
  const supabase = await portalClient();
  await supabase.rpc("record_admin_view", { p_case_id: found.id });
  const [messages, items] = await Promise.all([caseMessages(found.id), conversations("admin")]);
  return (
    <PortalPage
      title="Messages"
      lead={
        <p className="xl:hidden">
          <TextA href="/admin/messages">All conversations</TextA>
        </p>
      }
    >
      <Inbox base="/admin/messages" side="admin" items={items} current={reference} empty="No conversations yet.">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div>
            <h2 className="font-semibold text-platinum">{found.applications.applicant_name}</h2>
            <p className="font-mono text-[0.875rem]">
              <TextA href={`/admin/cases/${reference}`}>{reference}</TextA>
            </p>
          </div>
          <StatusBadge status={found.status} />
        </div>
        <Conversation
          key={reference}
          reference={reference}
          side="admin"
          initial={messages}
          status={found.status}
          otherName={found.applications.applicant_name}
        />
      </Inbox>
    </PortalPage>
  );
}
