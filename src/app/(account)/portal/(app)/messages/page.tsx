import type { Metadata } from "next";
import { Inbox } from "@/components/portal/InboxPage";
import { PortalPage } from "@/components/portal/ui";
import { ButtonLink } from "@/components/ui/Button";
import { conversations } from "@/lib/portal/data";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: PageProps<"/portal/messages">) {
  await requireViewer("/portal/messages");
  const q = await searchParams;
  const search = typeof q.q === "string" ? q.q.slice(0, 100) : undefined;
  const unread = q.unread === "1";
  const items = await conversations("applicant", { search, unread });
  return (
    <PortalPage
      title="Messages"
      lead={<p>One conversation for each case. Only you and our team can read them.</p>}
      actions={
        <ButtonLink href="/portal/messages/sent" variant="secondary" size="sm">
          Sent messages
        </ButtonLink>
      }
    >
      <Inbox
        base="/portal/messages"
        side="applicant"
        items={items}
        search={search}
        unread={unread}
        empty={
          search || unread ? "Nothing matches." : "Your conversations will appear here once you've sent an application."
        }
      />
    </PortalPage>
  );
}
