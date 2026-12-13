import { Suspense } from "react";
import { EmergencyPanel } from "@/components/family/EmergencyPanel";
import { PageHeader } from "@/components/layout/PageHeader";
import { MarginLog } from "@/components/layout/MarginLog";
import { NotConnected } from "@/components/portal/NotConnected";
import { SignInForm } from "@/components/portal/SignInForm";
import { accountRoutes } from "@/config/routes";
import { portalCopy, signInCopy } from "@/copy/portal";
import { pageMetadata } from "@/lib/seo/metadata";
import { familyPortalConfigured } from "@/lib/supabase/server";

const route = accountRoutes.portalSignIn;
export const metadata = pageMetadata(route);

/** Static apart from the form, which reads ?next= in the browser. */
export default function Page() {
  return (
    <>
      <PageHeader
        label={route.label}
        heading={route.title}
        lead={signInCopy.lead}
        aside={<p className="text-[0.875rem] text-silver">{portalCopy.free}</p>}
      />
      <div className="space-y-24 pt-16 pb-40">
        <MarginLog as="div">
          {familyPortalConfigured() ? (
            <Suspense fallback={null}>
              <SignInForm />
            </Suspense>
          ) : (
            <NotConnected />
          )}
        </MarginLog>
        <MarginLog as="div">
          <div className="max-w-3xl">
            <EmergencyPanel headingLevel={2} />
          </div>
        </MarginLog>
      </div>
    </>
  );
}
