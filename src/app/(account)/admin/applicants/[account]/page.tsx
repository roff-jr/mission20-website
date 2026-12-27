import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoryName } from "@/components/portal/CaseViews";
import { LocalTime } from "@/components/portal/LocalTime";
import { Table } from "@/components/portal/Table";
import { Card, Empty, Facts, PortalPage, Section, StatusBadge, TextA } from "@/components/portal/ui";
import { countryName } from "@/config/countries";
import { accountPattern } from "@/config/portal";
import { applicantByAccount, casesOfApplicant } from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";
import { portalClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Applicant" };

export default async function ApplicantPage({ params }: PageProps<"/admin/applicants/[account]">) {
  const { account } = await params;
  await requireTeam(`/admin/applicants/${account}`);
  const applicant = accountPattern.test(account) ? await applicantByAccount(account) : null;
  if (!applicant) notFound();
  const supabase = await portalClient();
  await supabase.rpc("record_admin_view", { p_applicant: applicant.id });
  const cases = await casesOfApplicant(applicant.id);
  return (
    <PortalPage
      title={applicant.full_name ?? "Applicant"}
      lead={<p className="font-mono">{applicant.account_number}</p>}
    >
      <Card>
        <h2 className="sr-only">Account</h2>
        <Facts
          columns={3}
          items={[
            { label: "Email address", value: applicant.email },
            { label: "Phone number", value: applicant.phone ?? "Not given" },
            { label: "Country", value: applicant.country ? countryName(applicant.country) : "Not given" },
            { label: "Registered", value: <LocalTime iso={applicant.created_at} /> },
            {
              label: "Email confirmed",
              value: applicant.confirmed_at ? <LocalTime iso={applicant.confirmed_at} /> : "Not yet",
            },
          ]}
        />
      </Card>
      <Section id="applications" title="Application history">
        {cases.length === 0 ? (
          <Empty>No applications yet.</Empty>
        ) : (
          <Table
            caption="Applications"
            columns={["Case", "Request", "Service member", "Submitted", "Status"]}
            rows={cases.map((c) => ({
              key: c.id,
              cells: [
                <TextA key="r" href={`/admin/cases/${c.reference}`} className="font-mono whitespace-nowrap">
                  {c.reference}
                </TextA>,
                categoryName(c.applications.assistance_type),
                c.applications.service_member_profiles.full_name,
                <LocalTime key="d" iso={c.applications.submitted_at} time={false} />,
                <StatusBadge key="s" status={c.status} />,
              ],
            }))}
          />
        )}
      </Section>
    </PortalPage>
  );
}
