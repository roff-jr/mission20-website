import type { Metadata } from "next";
import { NotificationList, categoryName } from "@/components/portal/CaseViews";
import { LocalTime } from "@/components/portal/LocalTime";
import { Table } from "@/components/portal/Table";
import { Empty, LinkCard, PortalPage, Section, StatusBadge, TextA } from "@/components/portal/ui";
import { latestUpdate } from "@/copy/portal";
import { listApplicants, listCases, myNotifications, openRequests, unreadCounts } from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Administration" };

export default async function AdminPage() {
  const viewer = await requireTeam("/admin");
  const [recent, fresh, unassigned, mine, applicants, requests, unread, notifications] = await Promise.all([
    listCases({}),
    listCases({ status: "submitted" }),
    listCases({ status: "open", owner: "unassigned" }),
    listCases({ status: "open", owner: "mine" }),
    listApplicants(),
    openRequests(),
    unreadCounts("admin"),
    myNotifications("admin", 6),
  ]);
  const total = (rows: ReadonlyArray<{ total: number }>) => rows[0]?.total ?? 0;
  return (
    <PortalPage title="Overview" lead={<p>Signed in as {viewer.displayName ?? viewer.email}</p>}>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <li>
          <LinkCard href="/admin/cases?status=submitted" icon="document" title="New applications" count={total(fresh)}>
            Submitted, not started
          </LinkCard>
        </li>
        <li>
          <LinkCard href="/admin/messages?unread=1" icon="mail" title="Unread messages" count={unread.messages}>
            From applicants
          </LinkCard>
        </li>
        <li>
          <LinkCard href="/admin/follow-ups" icon="clock" title="Follow-ups" count={requests.length}>
            Waiting on an applicant
          </LinkCard>
        </li>
        <li>
          <LinkCard
            href="/admin/cases?status=open&owner=unassigned"
            icon="attention"
            title="Unassigned cases"
            count={total(unassigned)}
          >
            Open, with nobody on them
          </LinkCard>
        </li>
        <li>
          <LinkCard href="/admin/cases?status=open&owner=mine" icon="drawer" title="My cases" count={total(mine)}>
            Open and assigned to you
          </LinkCard>
        </li>
        <li>
          <LinkCard href="/admin/applicants" icon="search" title="Applicants" count={total(applicants)}>
            Accounts and their history
          </LinkCard>
        </li>
      </ul>
      <Section id="recent" title="Latest activity" aside={<TextA href="/admin/cases">See all cases</TextA>}>
        {recent.length === 0 ? (
          <Empty>No applications yet. New ones show up here as they arrive.</Empty>
        ) : (
          <Table
            caption="Cases with the latest activity"
            columns={["Case", "Applicant", "Request", "Latest update", "Status"]}
            rows={recent.slice(0, 8).map((c) => ({
              key: c.case_id,
              cells: [
                <TextA key="r" href={`/admin/cases/${c.reference}`} className="font-mono whitespace-nowrap">
                  {c.reference}
                </TextA>,
                c.applicant_name,
                categoryName(c.assistance_type),
                <span key="l">
                  {latestUpdate(c.latest_kind, c.status)}, <LocalTime iso={c.latest_at} />
                </span>,
                <StatusBadge key="s" status={c.status} />,
              ],
            }))}
          />
        )}
      </Section>
      <Section
        id="notifications"
        title="Notifications"
        aside={
          <TextA href="/admin/notifications">
            See all{unread.notifications ? ` (${unread.notifications} unread)` : ""}
          </TextA>
        }
      >
        <NotificationList items={notifications} compact />
      </Section>
    </PortalPage>
  );
}
