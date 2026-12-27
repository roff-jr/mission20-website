import type { Metadata } from "next";
import { categoryName } from "@/components/portal/CaseViews";
import { LocalTime } from "@/components/portal/LocalTime";
import { Card, Count, Empty, Facts, PortalPage, Section, StatusBadge, TextA } from "@/components/portal/ui";
import { ButtonLink } from "@/components/ui/Button";
import { isCaseStatus } from "@/config/portal";
import { latestUpdate, statusCopy } from "@/copy/portal";
import { conversations, myCases, type CaseDetail } from "@/lib/portal/data";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Case Center" };

function CaseCard({ found, unread }: { found: CaseDetail; unread: number }) {
  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-mono text-[1.125rem]">
          <TextA href={`/portal/cases/${found.reference}`}>{found.reference}</TextA>
        </h3>
        <StatusBadge status={found.status} />
      </div>
      <Facts
        items={[
          { label: "Application", value: categoryName(found.applications.assistance_type) },
          { label: "Service member", value: found.applications.service_member_profiles.full_name },
          { label: "Submitted", value: <LocalTime iso={found.applications.submitted_at} time={false} /> },
          {
            label: "Latest update",
            value: (
              <>
                {found.latest_kind === "applicant-message"
                  ? "You sent a message"
                  : latestUpdate(found.latest_kind, found.status)}
                , <LocalTime iso={found.latest_at} />
              </>
            ),
          },
          {
            label: "Next steps",
            value: found.next_steps || (isCaseStatus(found.status) ? statusCopy[found.status].next : ""),
          },
          found.assigned_name ? { label: "Handled by", value: found.assigned_name } : null,
        ]}
      />
      <div className="flex flex-wrap items-center gap-4 border-t border-hairline pt-5">
        <ButtonLink href={`/portal/cases/${found.reference}`} variant="secondary" size="sm">
          Open case
        </ButtonLink>
        <span className="inline-flex items-center gap-2.5">
          <TextA href={`/portal/messages/${found.reference}`}>Messages</TextA>
          <Count value={unread} label="unread" />
        </span>
      </div>
    </Card>
  );
}

export default async function CaseCenterPage() {
  const viewer = await requireViewer("/portal/cases");
  const [cases, talks] = await Promise.all([myCases(viewer.id), conversations("applicant")]);
  const unread = new Map(talks.map((t) => [t.case_id, t.unread]));
  const finished = (c: CaseDetail) => c.status === "completed" || c.status === "closed";
  const groups = [
    { id: "open", title: "Open cases", items: cases.filter((c) => !finished(c)) },
    { id: "finished", title: "Finished", items: cases.filter(finished) },
  ].filter((g) => g.items.length);
  return (
    <PortalPage
      title="Case Center"
      lead={<p>Each application you send becomes a case with its own number. Everything about it stays here.</p>}
      actions={<ButtonLink href="/portal/apply">New application</ButtonLink>}
    >
      {groups.length === 0 && <Empty>You don&rsquo;t have any cases yet. Your first application will open one.</Empty>}
      {groups.map((g) => (
        <Section key={g.id} id={g.id} title={g.title}>
          <ul className="space-y-5">
            {g.items.map((c) => (
              <li key={c.id}>
                <CaseCard found={c} unread={unread.get(c.id) ?? 0} />
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </PortalPage>
  );
}
