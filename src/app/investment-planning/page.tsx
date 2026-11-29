import { OfficialSources } from "@/components/content/OfficialSources";
import { Invest } from "@/components/home/Invest";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { disclaimers } from "@/config/disclaimers";
import { routes } from "@/config/routes";
import { investmentPlanningCopy as c } from "@/copy/pages";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.investmentPlanning);

export default function Page() {
  return (
    <>
      <PageHeader label={routes.investmentPlanning.label} heading={routes.investmentPlanning.title} lead={c.lead} />
      <div className="space-y-40 pt-24 pb-40">
        <Invest heading={c.stagesHeading} />
        <PageSection id="principles" heading={c.principlesHeading} wide>
          <dl className="grid gap-x-12 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
            {c.principles.map((p) => (
              <div key={p.name} className="border-t border-hairline pt-5">
                <dt className="font-semibold text-platinum">{p.name}</dt>
                <dd className="mt-2 text-silver">{p.text}</dd>
              </div>
            ))}
          </dl>
        </PageSection>
        <PageSection id="advice" heading="Education, not advice" lead={c.advisorNote}>
          <OfficialSources ids={["investor", "tsp"]} titled />
          <p className="mt-10 max-w-(--measure-body) text-[0.875rem] text-silver">
            {disclaimers.investmentIllustration.text} {disclaimers.generalEducation.text}
          </p>
        </PageSection>
      </div>
    </>
  );
}
