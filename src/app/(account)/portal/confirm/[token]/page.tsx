import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { MarginLog } from "@/components/layout/MarginLog";
import { AccountBadge } from "@/components/portal/AccountBadge";
import { ConsentForm } from "@/components/portal/ConsentForm";
import { NotConnected } from "@/components/portal/NotConnected";
import { Notice } from "@/components/portal/Notice";
import { RuleList } from "@/components/family/Statements";
import { caseCategories, labelFor, relationships } from "@/config/family-cases";
import { consentPageCopy as c, portalCopy } from "@/copy/portal";
import { answerConsentAction } from "../../actions";
import { requireViewer } from "@/lib/family/session";
import { familyPortalConfigured, portalClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Confirm a request",
  description:
    "A family member asked MISSION 20 for help with your service. Read what they wrote and say whether you agree.",
  robots: { index: false, follow: false },
};

export default function Page({ params }: PageProps<"/portal/confirm/[token]">) {
  const configured = familyPortalConfigured();
  return (
    <>
      <PageHeader
        label="CONFIRM"
        heading={c.heading}
        lead={portalCopy.statusNote}
        aside={
          configured ? (
            <Suspense fallback={null}>
              <AccountBadge />
            </Suspense>
          ) : undefined
        }
      />
      {configured ? (
        <Suspense
          fallback={
            <MarginLog as="div" className="pt-16 pb-40">
              <p className="text-silver">{portalCopy.loading}</p>
            </MarginLog>
          }
        >
          <Consent params={params} />
        </Suspense>
      ) : (
        <MarginLog as="div" className="pt-16 pb-40">
          <NotConnected />
        </MarginLog>
      )}
    </>
  );
}

async function Consent({ params }: Pick<PageProps<"/portal/confirm/[token]">, "params">) {
  const { token } = await params;
  await requireViewer(`/portal/confirm/${token}`);

  const valid = /^[0-9a-f]{64}$/.test(token);
  const supabase = await portalClient();
  const { data } = valid ? await supabase.rpc("family_consent_details", { p_token: token }) : { data: null };
  const details = data?.[0];
  const state = (details?.state ?? "not-found") as keyof typeof c.states | "open";

  if (state !== "open" || !details) {
    return (
      <MarginLog as="div" className="pt-16 pb-40">
        <Notice tone="attention" live="none" className="max-w-2xl">
          {c.states[state === "open" ? "not-found" : state] ?? c.states["not-found"]}
        </Notice>
      </MarginLog>
    );
  }

  return (
    <div className="space-y-24 pt-16 pb-40">
      <MarginLog as="div">
        <p className="type-lead max-w-(--measure-lead) text-platinum">
          {c.intro(
            details.applicant_name,
            labelFor(relationships, details.relationship),
            labelFor(caseCategories, details.category),
          )}
        </p>
        {details.applicant_email && (
          <div className="mt-8 max-w-(--measure-body)">
            <p className="type-label text-silver">{c.requestedBy}</p>
            <p className="mt-1.5 font-mono text-platinum">{details.applicant_email}</p>
            <p className="mt-2 text-[0.875rem] text-silver">{c.requestedByHelp}</p>
          </div>
        )}
      </MarginLog>
      <PageSection id="request" heading={c.requestHeading}>
        <blockquote className="max-w-(--measure-body) border-l-2 border-hairline-emphasis pl-6 whitespace-pre-line text-platinum">
          {details.summary}
        </blockquote>
        <p className="mt-4 font-mono text-[0.875rem] text-silver">{details.reference}</p>
      </PageSection>
      <MarginLog as="div">
        <div className="max-w-3xl space-y-10">
          <RuleList items={c.whatHappens} />
          <ConsentForm action={answerConsentAction.bind(null, token)} />
        </div>
      </MarginLog>
    </div>
  );
}
