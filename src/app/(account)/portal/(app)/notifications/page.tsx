import type { Metadata } from "next";
import { NotificationList } from "@/components/portal/CaseViews";
import { MarkAllRead } from "@/components/portal/MarkAllRead";
import { PortalPage } from "@/components/portal/ui";
import { myNotifications } from "@/lib/portal/data";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  await requireViewer("/portal/notifications");
  const items = await myNotifications("applicant");
  return (
    <PortalPage title="Notifications" actions={items.some((n) => !n.read_at) && <MarkAllRead />}>
      <NotificationList items={items} />
    </PortalPage>
  );
}
