import { FamilyPhoto } from "@/components/family/FamilyPhoto";
import { FamilyAside } from "@/components/family/FamilyAside";
import { SourcesSection } from "@/components/family/SourcesSection";
import { CitedTerms, RuleList } from "@/components/family/Statements";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { TextLink } from "@/components/ui/TextLink";
import { routes } from "@/config/routes";
import { earlyRetirementCopy as c } from "@/copy/family";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.familyEarlyRetirement);

export default function Page() {
  return (
    <>
      <PageHeader
        label={routes.familyEarlyRetirement.label}
        heading={routes.familyEarlyRetirement.title}
        lead={c.lead}
        aside={<FamilyAside code="B" />}
      >
        <div className="mt-12 max-w-3xl border-l-2 border-l-gold pl-6">
          <h2 className="font-semibold text-platinum">{c.consent.heading}</h2>
          <p className="mt-3 max-w-(--measure-body) text-silver">{c.consent.text}</p>
        </div>
        <FamilyPhoto id="early-retirement" priority className="mt-12" />
      </PageHeader>
      <div className="space-y-28 pt-24 pb-40">
        <PageSection id="kinds" heading={c.kindsHeading} lead={c.kindsLead} wide>
          <CitedTerms items={c.kinds} />
        </PageSection>
        <PageSection id="family" heading={c.familyHeading}>
          <RuleList items={c.family} />
        </PageSection>
        <PageSection id="ask" heading={c.askHeading}>
          <RuleList items={c.ask} />
          <p className="mt-10">
            <TextLink href={routes.familyTransition.path}>{c.nextLink}</TextLink>
          </p>
        </PageSection>
        <SourcesSection ids={c.kinds.flatMap((k) => k.sources)} />
      </div>
    </>
  );
}
