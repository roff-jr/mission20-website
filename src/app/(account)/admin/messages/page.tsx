import type { Metadata } from "next";
import { Inbox } from "@/components/portal/InboxPage";
import { PortalPage } from "@/components/portal/ui";
import { conversations } from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Messages" };

export default async function AdminMessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  await requireTeam("/admin/messages");
  const q = await searchParams;
  const search = typeof q.q === "string" ? q.q.slice(0, 100) : undefined;
  const unread = q.unread === "1";
  const items = await conversations("admin", { search, unread });
  return (
    <PortalPage title="Messages" lead={<p>One conversation for each case, unread first.</p>}>
      <Inbox
        base="/admin/messages"
        side="admin"
        items={items}
        search={search}
        unread={unread}
        empty={search || unread ? "Nothing matches." : "Conversations appear here when applications arrive."}
      />
    </PortalPage>
  );
}
