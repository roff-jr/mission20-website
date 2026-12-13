import { Briefing } from "@/components/home/Briefing";
import { Gap } from "@/components/home/Gap";
import { Readiness } from "@/components/home/Readiness";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { disclaimers } from "@/config/disclaimers";
import { routes } from "@/config/routes";
import { retirementPlanningCopy as c } from "@/copy/pages";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.retirementPlanning);

export default function Page() {
  return (
    <>
      <PageHeader label={routes.retirementPlanning.label} heading={routes.retirementPlanning.title} lead={c.lead} />
      <div className="space-y-40 pt-24 pb-40">
        <Briefing heading={c.stagesHeading} />
        <Readiness />
        <Gap />
        <PageSection id="checklists" heading={c.checklistsHeading} lead={c.checklistsLead} wide>
          <ol className="grid gap-px border border-hairline bg-hairline md:grid-cols-2 xl:grid-cols-4">
            {c.checklists.map((list, i) => (
              <li key={list.when} className="bg-obsidian p-6">
                <p className="type-data text-[0.8125rem] text-silver">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 font-semibold text-platinum">{list.when}</h3>
                <ul className="mt-5 grid gap-3 text-[0.9375rem] text-silver">
                  {list.items.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[0.45em] size-2.5 shrink-0 border border-hairline-emphasis"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-(--measure-body) text-[0.875rem] text-silver">{disclaimers.generalEducation.text}</p>
          <ButtonLink href={routes.calculator.path} className="mt-10">
            {c.cta}
          </ButtonLink>
        </PageSection>
      </div>
    </>
  );
}
