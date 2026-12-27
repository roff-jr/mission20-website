import type { Metadata } from "next";
import { NotificationList, categoryName } from "@/components/portal/CaseViews";
import { LocalTime } from "@/components/portal/LocalTime";
import { Card, Empty, LinkCard, PortalPage, Section, StatusBadge, TextA } from "@/components/portal/ui";
import { ButtonLink } from "@/components/ui/Button";
import { latestUpdate } from "@/copy/portal";
import { mySentMessages, myCases, myDocuments, myNotifications, unreadCounts } from "@/lib/portal/data";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const viewer = await requireViewer("/portal");
  const [cases, documents, sent, notifications, unread] = await Promise.all([
    myCases(viewer.id),
    myDocuments(viewer.id),
    mySentMessages(viewer.id),
    myNotifications("applicant", 5),
    unreadCounts("applicant"),
  ]);
  const open = cases.filter((c) => c.status !== "completed" && c.status !== "closed");
  const waiting = cases.filter((c) => c.status === "more-information-required");

  return (
    <PortalPage
      title={viewer.fullName ? `Welcome, ${viewer.fullName}` : "Welcome"}
      lead={
        <p>
          Account <span className="font-mono text-platinum">{viewer.accountNumber}</span>
        </p>
      }
      actions={<ButtonLink href="/portal/apply">New application</ButtonLink>}
    >
      {waiting.length > 0 && (
        <div className="border border-hairline border-t-2 border-t-amber bg-forest px-5 py-4">
          <p className="font-semibold text-platinum">We need something from you</p>
          <ul className="mt-2 space-y-1.5 text-silver">
            {waiting.map((c) => (
              <li key={c.id}>
                Case <TextA href={`/portal/messages/${c.reference}`}>{c.reference}</TextA> is waiting for your reply.
              </li>
            ))}
          </ul>
        </div>
      )}

      <Section
        id="status"
        title="Application status"
        aside={cases.length > 0 && <TextA href="/portal/applications">See all</TextA>}
      >
        {cases.length === 0 ? (
          <Empty action={<ButtonLink href="/portal/apply">Start an application</ButtonLink>}>
            You haven&rsquo;t applied for anything yet. It takes about ten minutes, and you can apply for yourself or
            for someone in your family.
          </Empty>
        ) : (
          <ul className="grid gap-4 xl:grid-cols-2">
            {(open.length ? open : cases).slice(0, 4).map((c) => (
              <li key={c.id}>
                <Card className="relative h-full transition-colors hover:border-hairline-emphasis">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <TextA
                      href={`/portal/cases/${c.reference}`}
                      className="font-mono no-underline before:absolute before:inset-0 hover:underline"
                    >
                      {c.reference}
                    </TextA>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-5 font-semibold text-platinum">{categoryName(c.applications.assistance_type)}</p>
                  <p className="mt-1 text-[0.9375rem] text-silver">
                    For {c.applications.service_member_profiles.full_name}
                  </p>
                  <p className="mt-4 text-[0.875rem] text-silver">
                    {c.latest_kind === "applicant-message"
                      ? "You sent a message"
                      : latestUpdate(c.latest_kind, c.status)}
                    , <LocalTime iso={c.latest_at} />
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section id="go-to" title="Your portal">
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <li>
            <LinkCard
              href="/portal/messages"
              icon="mail"
              title="Messages and inbox"
              count={unread.messages}
              countLabel="unread"
            >
              {unread.messages ? "Unread messages from our team" : "Talk with our team about a case"}
            </LinkCard>
          </li>
          <li>
            <LinkCard href="/portal/cases" icon="drawer" title="Case Center" count={open.length} countLabel="open">
              {open.length === 1 ? "Open case" : "Open cases"}
            </LinkCard>
          </li>
          <li>
            <LinkCard href="/portal/applications" icon="document" title="My applications" count={cases.length}>
              Everything you&rsquo;ve submitted
            </LinkCard>
          </li>
          <li>
            <LinkCard href="/portal/messages/sent" icon="external" title="Sent messages" count={sent.length}>
              What you&rsquo;ve written to us
            </LinkCard>
          </li>
          <li>
            <LinkCard
              href="/portal/documents"
              icon="lock"
              title="Submitted documents"
              count={documents.filter((d) => d.status === "ready").length}
            >
              Private to you and our team
            </LinkCard>
          </li>
          <li>
            <LinkCard href="/portal/settings" icon="filter" title="Account settings">
              Your profile and password
            </LinkCard>
          </li>
        </ul>
      </Section>

      <Section
        id="notifications"
        title="Notifications"
        aside={
          <TextA href="/portal/notifications">
            See all{unread.notifications ? ` (${unread.notifications} unread)` : ""}
          </TextA>
        }
      >
        <NotificationList items={notifications} compact />
      </Section>
    </PortalPage>
  );
}
