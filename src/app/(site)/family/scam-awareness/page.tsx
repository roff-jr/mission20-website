import { Cites } from "@/components/family/Cites";
import { FamilyAside } from "@/components/family/FamilyAside";
import { SourcesSection } from "@/components/family/SourcesSection";
import { CitedList, RuleList } from "@/components/family/Statements";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { Icon } from "@/components/ui/Icon";
import { familySources } from "@/config/family";
import { routes } from "@/config/routes";
import { scamCopy as c } from "@/copy/family";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.familyScams);

export default function Page() {
  return (
    <>
      <PageHeader
        label={routes.familyScams.label}
        heading={routes.familyScams.title}
        lead={c.lead}
        aside={<FamilyAside />}
      />
      <div className="space-y-28 pt-24 pb-40">
        <PageSection id="facts" heading={c.factsHeading}>
          <CitedList items={c.facts} />
        </PageSection>
        <PageSection id="signs" heading={c.signsHeading}>
          <CitedList items={c.signs} />
        </PageSection>
        <PageSection id="check" heading={c.checkHeading}>
          <RuleList items={c.check} />
          <Cites ids={c.checkSources} />
          <h3 className="type-h3 mt-16">{c.sentMoney.heading}</h3>
          <p className="mt-4 max-w-(--measure-body) text-silver">{c.sentMoney.text}</p>
          <Cites ids={c.sentMoney.sources} />
        </PageSection>
        <PageSection id="report" heading={c.reportHeading}>
          <ul className="grid gap-4">
            {c.report.map((r) => {
              const s = familySources[r.source];
              return (
                <li key={r.source}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-baseline gap-3 text-platinum underline decoration-hairline-emphasis underline-offset-4 hover:decoration-gold"
                  >
                    {r.name}
                    <span className="type-data text-[0.8125rem] text-silver no-underline">{new URL(s.url).host}</span>
                    <Icon name="external" size={14} className="self-center text-silver" />
                    <span className="visually-hidden">(opens in a new tab)</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 max-w-(--measure-body) text-silver">{c.reportNote}</p>
        </PageSection>
        <PageSection id="us" heading={c.usHeading}>
          <RuleList items={c.us} />
          <p className="mt-8 max-w-(--measure-body) font-semibold text-platinum">{c.impostor}</p>
        </PageSection>
        <SourcesSection
          ids={[
            ...c.facts.flatMap((f) => f.sources),
            ...c.signs.flatMap((f) => f.sources),
            ...c.checkSources,
            ...c.report.map((r) => r.source),
          ]}
        />
      </div>
    </>
  );
}
