import type { Metadata } from "next";
import { NotificationList } from "@/components/portal/CaseViews";
import { MarkAllRead } from "@/components/portal/MarkAllRead";
import { PortalPage } from "@/components/portal/ui";
import { accountNumbers, myNotifications } from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Notifications" };

export default async function AdminNotificationsPage() {
  await requireTeam("/admin/notifications");
  const items = await myNotifications("admin");
  const accounts = await accountNumbers(items.flatMap((n) => (n.subject_id ? [n.subject_id] : [])));
  return (
    <PortalPage title="Notifications" actions={items.some((n) => !n.read_at) && <MarkAllRead />}>
      <NotificationList items={items} accounts={accounts} />
    </PortalPage>
  );
}
