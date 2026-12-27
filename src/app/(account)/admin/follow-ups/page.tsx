import type { Metadata } from "next";
import { FollowUps } from "@/components/portal/FollowUps";
import { PortalPage } from "@/components/portal/ui";
import { openRequests } from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Follow-ups" };

export default async function FollowUpsPage() {
  await requireTeam("/admin/follow-ups");
  const requests = await openRequests();
  return (
    <PortalPage
      title="Follow-ups"
      lead={<p>What we&rsquo;ve asked applicants for and haven&rsquo;t marked done, earliest date first.</p>}
    >
      <FollowUps
        items={requests.map((r) => ({
          ...r,
          completed_at: null,
          case: {
            reference: r.cases.reference,
            applicant: r.cases.applications.applicant_name,
            assigned: r.cases.assigned_name,
          },
        }))}
        empty="Nothing outstanding."
      />
    </PortalPage>
  );
}
