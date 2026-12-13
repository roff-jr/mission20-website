import { Suspense } from "react";
import { EmergencyPanel } from "@/components/family/EmergencyPanel";
import { PageHeader } from "@/components/layout/PageHeader";
import { MarginLog } from "@/components/layout/MarginLog";
import { AccountBadge } from "@/components/portal/AccountBadge";
import { IntakeForm } from "@/components/portal/IntakeForm";
import { NotConnected } from "@/components/portal/NotConnected";
import { accountRoutes } from "@/config/routes";
import { intakeCopy, portalCopy } from "@/copy/portal";
import { requireViewer } from "@/lib/family/session";
import { pageMetadata } from "@/lib/seo/metadata";
import { familyPortalConfigured } from "@/lib/supabase/server";

const route = accountRoutes.portalNew;
export const metadata = pageMetadata(route);

export default function Page() {
  const configured = familyPortalConfigured();
  return (
    <>
      <PageHeader
        label={route.label}
        heading={route.title}
        lead={intakeCopy.lead}
        aside={
          configured ? (
            <Suspense fallback={null}>
              <AccountBadge />
            </Suspense>
          ) : undefined
        }
      />
      <div className="space-y-24 pt-16 pb-40">
        <MarginLog as="div">
          <div className="max-w-3xl">
            <EmergencyPanel headingLevel={2} />
          </div>
        </MarginLog>
        <MarginLog as="div">
          {configured ? (
            <Suspense fallback={<p className="text-silver">{portalCopy.loading}</p>}>
              <SignedInForm />
            </Suspense>
          ) : (
            <NotConnected />
          )}
        </MarginLog>
      </div>
    </>
  );
}

/** Checks the session before showing the form, so nobody fills it in only to be sent to sign-in. */
async function SignedInForm() {
  await requireViewer(route.path);
  return <IntakeForm />;
}
