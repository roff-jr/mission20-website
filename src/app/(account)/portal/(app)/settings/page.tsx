import type { Metadata } from "next";
import { ChangePasswordForm, ProfileForm } from "@/components/portal/AccountForms";
import { Fresh } from "@/components/portal/form-hooks";
import { LocalTime } from "@/components/portal/LocalTime";
import { Card, Facts, PortalPage, Section } from "@/components/portal/ui";
import { company } from "@/config/company";
import { myProfile } from "@/lib/portal/data";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const viewer = await requireViewer("/portal/settings");
  const profile = await myProfile(viewer.id);
  return (
    <PortalPage title="Account settings">
      <Card>
        <h2 className="sr-only">Your account</h2>
        <Facts
          columns={3}
          items={[
            { label: "Account number", value: <span className="font-mono">{profile.account_number}</span> },
            { label: "Email address", value: profile.email },
            { label: "Opened", value: <LocalTime iso={profile.created_at} time={false} /> },
          ]}
        />
        <p className="mt-6 max-w-(--measure-body) border-t border-hairline pt-4 text-[0.875rem] text-silver">
          Your email address is how you sign in, so it can&rsquo;t be changed here. Write to {company.email} if you need
          to move your account to another address, or if you want it closed and deleted.
        </p>
      </Card>
      <Section id="profile" title="Personal information">
        <Fresh>
          <ProfileForm fullName={profile.full_name} phone={profile.phone} country={profile.country} />
        </Fresh>
      </Section>
      <Section id="password-section" title="Password">
        <Fresh>
          <ChangePasswordForm />
        </Fresh>
      </Section>
    </PortalPage>
  );
}
