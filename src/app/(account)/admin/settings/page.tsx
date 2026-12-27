import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/portal/AccountForms";
import { Fresh } from "@/components/portal/form-hooks";
import { DisplayNameForm } from "@/components/portal/AdminForms";
import { Card, Facts, PortalPage, Section } from "@/components/portal/ui";
import { emailConfigured } from "@/lib/email/send";
import { documentsConfigured } from "@/lib/portal/documents/storage";
import { teamInbox } from "@/lib/portal/notify";
import { requireTeam } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Your account" };

export default async function AdminSettingsPage() {
  const viewer = await requireTeam("/admin/settings");
  const mail = emailConfigured();
  return (
    <PortalPage title="Your account">
      <Card>
        <h2 className="sr-only">Account</h2>
        <Facts
          items={[
            { label: "Email address", value: viewer.email },
            { label: "Role", value: viewer.role === "admin" ? "Administrator" : "Team member" },
          ]}
        />
      </Card>
      <Section id="name" title="Name">
        <div className="max-w-xl">
          <DisplayNameForm name={viewer.displayName} />
        </div>
      </Section>
      <Section id="password-section" title="Password">
        <Fresh>
          <ChangePasswordForm />
        </Fresh>
      </Section>
      <Section id="connections" title="What this site is connected to">
        <Facts
          items={[
            { label: "Sending email", value: mail ? "On" : "Off. RESEND_API_KEY and PORTAL_EMAIL_FROM aren't set." },
            {
              label: "Email for the team",
              value: teamInbox()
                ? mail
                  ? teamInbox()
                  : `Set to ${teamInbox()}, but email is off`
                : "PORTAL_NOTIFY_TO isn't set",
            },
            {
              label: "Document storage",
              value: documentsConfigured() ? "On" : "Off. SUPABASE_SERVICE_ROLE_KEY isn't set.",
            },
          ]}
        />
      </Section>
    </PortalPage>
  );
}
