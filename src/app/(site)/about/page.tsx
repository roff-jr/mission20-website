import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { SuppliedText } from "@/components/ui/Placeholder";
import { business } from "@/config/business";
import { company } from "@/config/company";
import { routes } from "@/config/routes";
import { aboutCopy as c } from "@/copy/pages";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.about);

export default function Page() {
  return (
    <>
      <PageHeader label={routes.about.label} heading={routes.about.title} lead={c.lead} />
      <div className="space-y-28 pt-24 pb-40">
        {c.sections.map((s, i) => (
          <PageSection key={s.heading} id={`about-${i}`} heading={s.heading}>
            <div className="grid max-w-(--measure-body) gap-5 text-silver">
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </PageSection>
        ))}
        <PageSection id="independence" heading={c.independenceHeading}>
          <div className="grid max-w-(--measure-body) gap-5 text-silver">
            <p>{business.independence.full}</p>
            <p>
              <span className="font-semibold text-platinum">How MISSION 20 is paid: </span>
              <SuppliedText value={company.compensationModel} />
            </p>
            <p>
              <span className="font-semibold text-platinum">Registration and licensing: </span>
              <SuppliedText value={company.licenseInformation} />
            </p>
          </div>
        </PageSection>
        <PageSection id="team" heading={c.teamHeading}>
          <dl className="grid max-w-2xl gap-px border border-hairline bg-hairline md:grid-cols-2">
            <div className="bg-obsidian p-6">
              <dt className="type-label text-silver">Founder</dt>
              <dd className="mt-3 text-platinum">
                <SuppliedText value={company.founders} />
              </dd>
            </div>
            <div className="bg-obsidian p-6">
              <dt className="type-label text-silver">Planning conversations</dt>
              <dd className="mt-3 text-platinum">
                <SuppliedText value={company.specialistBackground} />
              </dd>
            </div>
          </dl>
        </PageSection>
        <PageSection id="doesnt" heading={c.doesntHeading}>
          <ul className="grid max-w-(--measure-body) gap-3 text-silver">
            {c.doesnt.map((d) => (
              <li key={d} className="flex gap-4">
                <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-hairline-emphasis" />
                {d}
              </li>
            ))}
          </ul>
        </PageSection>
      </div>
    </>
  );
}
