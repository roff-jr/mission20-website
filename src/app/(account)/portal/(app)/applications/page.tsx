import type { Metadata } from "next";
import { categoryName } from "@/components/portal/CaseViews";
import { LocalTime } from "@/components/portal/LocalTime";
import { Table } from "@/components/portal/Table";
import { Empty, PortalPage, StatusBadge, TextA } from "@/components/portal/ui";
import { ButtonLink } from "@/components/ui/Button";
import { applyingForLabel, type ApplyingFor } from "@/config/portal";
import { myCases } from "@/lib/portal/data";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "My applications" };

export default async function ApplicationsPage() {
  const viewer = await requireViewer("/portal/applications");
  const cases = await myCases(viewer.id);
  return (
    <PortalPage
      title="My applications"
      lead={<p>Every application you&rsquo;ve sent, newest first.</p>}
      actions={<ButtonLink href="/portal/apply">New application</ButtonLink>}
    >
      {cases.length === 0 ? (
        <Empty>You haven&rsquo;t sent an application yet.</Empty>
      ) : (
        <Table
          caption="My applications"
          columns={["Case number", "Application", "For", "Submitted", "Status"]}
          rows={cases.map((c) => ({
            key: c.id,
            cells: [
              <TextA key="r" href={`/portal/cases/${c.reference}`} className="font-mono whitespace-nowrap">
                {c.reference}
              </TextA>,
              categoryName(c.applications.assistance_type),
              c.applications.applying_for === "self"
                ? "Yourself"
                : `${c.applications.service_member_profiles.full_name} (${applyingForLabel[c.applications.applying_for as ApplyingFor]?.toLowerCase()})`,
              <LocalTime key="d" iso={c.applications.submitted_at} time={false} />,
              <StatusBadge key="s" status={c.status} />,
            ],
          }))}
        />
      )}
    </PortalPage>
  );
}
