import { FamilyPhoto } from "@/components/family/FamilyPhoto";
import { Cites } from "@/components/family/Cites";
import { EmergencyPanel } from "@/components/family/EmergencyPanel";
import { RuleList } from "@/components/family/Statements";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { IndexEntry } from "@/components/ui/IndexEntry";
import { business } from "@/config/business";
import { routes } from "@/config/routes";
import { familyCategories, familyHubCopy as c } from "@/copy/family";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.family);

export default function Page() {
  return (
    <>
      <PageHeader label={routes.family.label} heading={routes.family.title} lead={c.lead}>
        <div className="mt-12 max-w-3xl">
          <EmergencyPanel />
        </div>
        <FamilyPhoto id="family-hub" priority className="mt-12" />
      </PageHeader>
      <div className="space-y-28 pt-24 pb-40">
        <PageSection id="start" heading={c.categoriesHeading}>
          <div className="divide-y divide-hairline border-y border-hairline">
            {familyCategories.map((cat) => (
              <IndexEntry key={cat.slug} href={cat.href} code={cat.code} title={cat.title} summary={cat.summary} />
            ))}
          </div>
        </PageSection>

        <PageSection id="deciders" heading={c.decidersHeading} lead={c.decidersLead} wide>
          <div className="border-t border-hairline-strong">
            <div
              aria-hidden="true"
              className="type-label hidden grid-cols-[12rem_1fr_1fr] gap-8 border-b border-hairline-strong py-3 text-silver md:grid"
            >
              <span>Matter</span>
              <span>Who decides</span>
              <span>Everyone else</span>
            </div>
            {c.deciders.map((d) => (
              <div
                key={d.matter}
                className="grid gap-4 border-b border-hairline py-6 text-[0.9375rem] md:grid-cols-[12rem_1fr_1fr] md:gap-8"
              >
                <h3 className="font-semibold text-platinum">{d.matter}</h3>
                <dl className="contents">
                  <div>
                    <dt className="type-label text-silver md:sr-only">Who decides</dt>
                    <dd className="mt-2 text-platinum md:mt-0">{d.decides}</dd>
                  </div>
                  <div>
                    <dt className="type-label text-silver md:sr-only">Everyone else</dt>
                    <dd className="mt-2 text-silver md:mt-0">
                      {d.others}
                      <Cites ids={d.sources} className="mt-2 text-[0.8125rem] text-silver" />
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </PageSection>

        <PageSection id="help" heading={c.helpHeading} lead={c.helpLead}>
          <dl className="grid max-w-3xl gap-px border border-hairline bg-hairline">
            {c.help.map((h) => (
              <div key={h.name} className="grid gap-3 bg-obsidian p-6 md:grid-cols-[14rem_1fr] md:gap-8">
                <dt>
                  <span className="font-semibold text-platinum">{h.name}</span>
                  <span className="type-label mt-2 block text-silver">{h.given ? c.givenLabel : c.notGivenLabel}</span>
                </dt>
                <dd className="text-silver">{h.text}</dd>
              </div>
            ))}
          </dl>
        </PageSection>

        <PageSection id="boundaries" heading={c.doesHeading}>
          <RuleList items={c.does} />
          <h3 className="type-h3 mt-16">{c.doesntHeading}</h3>
          <div className="mt-6">
            <RuleList items={c.doesnt} />
          </div>
          <p className="mt-12 max-w-(--measure-body) font-semibold text-platinum">{c.free}</p>
          <p className="mt-4 max-w-(--measure-body) text-[0.875rem] text-silver">{business.independence.full}</p>
          <ButtonLink href={routes.familyRequest.path} className="mt-10">
            {c.cta}
          </ButtonLink>
        </PageSection>
      </div>
    </>
  );
}
