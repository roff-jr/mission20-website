import { FamilyPhoto } from "@/components/family/FamilyPhoto";
import { FamilyAside } from "@/components/family/FamilyAside";
import { Cites } from "@/components/family/Cites";
import { SourcesSection } from "@/components/family/SourcesSection";
import { CitedTerms } from "@/components/family/Statements";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { routes } from "@/config/routes";
import { transitionCopy as c } from "@/copy/family";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.familyTransition);

export default function Page() {
  return (
    <>
      <PageHeader
        label={routes.familyTransition.label}
        heading={routes.familyTransition.title}
        lead={c.lead}
        aside={<FamilyAside code="C" />}
      >
        <FamilyPhoto id="transition" priority className="mt-12" />
      </PageHeader>
      <div className="space-y-28 pt-24 pb-40">
        <PageSection id="timeline" heading={c.timelineHeading}>
          <ol className="grid max-w-(--measure-body) gap-px border border-hairline bg-hairline">
            {c.timeline.map((t) => (
              <li key={t.when} className="grid gap-3 bg-obsidian p-6 md:grid-cols-[11rem_1fr] md:gap-8">
                <p className="type-data text-[0.875rem] text-platinum">{t.when}</p>
                <div>
                  <p className="text-silver">{t.text}</p>
                  <Cites ids={t.sources} />
                </div>
              </li>
            ))}
          </ol>
        </PageSection>
        <PageSection id="decisions" heading={c.decisionsHeading} wide>
          <CitedTerms items={c.decisions.map((d) => ({ ...d, name: d.title }))} />
        </PageSection>
        <PageSection id="us" heading={c.usHeading}>
          <p className="max-w-(--measure-body) text-silver">{c.us}</p>
          <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-center">
            <ButtonLink href={routes.calculator.path}>{c.consoleLink}</ButtonLink>
            <TextLink href={routes.retirementPlanning.path}>{c.planningLink}</TextLink>
          </div>
        </PageSection>
        <SourcesSection ids={[...c.timeline, ...c.decisions].flatMap((k) => k.sources)} />
      </div>
    </>
  );
}
