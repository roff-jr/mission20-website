import { FamilyPhoto } from "@/components/family/FamilyPhoto";
import { Cites } from "@/components/family/Cites";
import { EmergencyPanel } from "@/components/family/EmergencyPanel";
import { FamilyAside } from "@/components/family/FamilyAside";
import { SourcesSection } from "@/components/family/SourcesSection";
import { CitedList, RuleList, Steps } from "@/components/family/Statements";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { TextLink } from "@/components/ui/TextLink";
import { routes } from "@/config/routes";
import { emergencyLeaveCopy as c } from "@/copy/family";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.familyEmergencyLeave);

const sources = [
  ...c.steps.flatMap((s) => s.sources),
  ...c.rules.flatMap((s) => s.sources),
  ...c.money.sources,
  ...c.neverPay.sources,
];

export default function Page() {
  return (
    <>
      <PageHeader
        label={routes.familyEmergencyLeave.label}
        heading={routes.familyEmergencyLeave.title}
        lead={c.lead}
        aside={<FamilyAside code="A" />}
      >
        <div className="mt-12 max-w-3xl">
          <EmergencyPanel />
        </div>
        <FamilyPhoto id="emergency-leave" priority className="mt-12" />
      </PageHeader>
      <div className="space-y-28 pt-24 pb-40">
        <PageSection id="steps" heading={c.stepsHeading}>
          <Steps steps={c.steps} />
        </PageSection>
        <PageSection id="rules" heading={c.rulesHeading}>
          <CitedList items={c.rules} />
        </PageSection>
        <PageSection id="money" heading={c.money.heading}>
          <p className="max-w-(--measure-body) text-silver">{c.money.text}</p>
          <Cites ids={c.money.sources} />
          <h3 className="type-h3 mt-16">{c.neverPay.heading}</h3>
          <p className="mt-4 max-w-(--measure-body) text-silver">{c.neverPay.text}</p>
          <Cites ids={c.neverPay.sources} />
          <p className="mt-6">
            <TextLink href={routes.familyScams.path}>Scams that target military families</TextLink>
          </p>
        </PageSection>
        <PageSection id="us" heading={c.usHeading}>
          <RuleList items={c.us} />
          <p className="mt-8 max-w-(--measure-body) font-semibold text-platinum">{c.usNot}</p>
          <p className="mt-8">
            <TextLink href={`${routes.familyDocuments.path}/emergency-information`}>{c.checklistLink}</TextLink>
          </p>
        </PageSection>
        <SourcesSection ids={sources} />
      </div>
    </>
  );
}
