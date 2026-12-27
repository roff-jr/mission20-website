import type { Metadata } from "next";
import { ApplicationForm } from "@/components/portal/ApplicationForm";
import { PortalPage } from "@/components/portal/ui";
import { myProfile } from "@/lib/portal/data";
import { documentsConfigured } from "@/lib/portal/documents/storage";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "New application" };

export default async function ApplyPage() {
  const viewer = await requireViewer("/portal/apply");
  const profile = await myProfile(viewer.id);
  return (
    <PortalPage
      title="New application"
      lead={
        <p>
          This goes to the MISSION 20 team. It isn&rsquo;t an official military application, and sending it
          doesn&rsquo;t start or change any military request.
        </p>
      }
    >
      <ApplicationForm
        profile={{
          fullName: profile.full_name ?? "",
          email: profile.email,
          phone: profile.phone ?? "",
          country: profile.country ?? "",
        }}
        documents={documentsConfigured()}
      />
    </PortalPage>
  );
}
