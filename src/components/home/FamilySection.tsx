import Link from "next/link";
import type { Route } from "next";
import { FamilyPhoto } from "@/components/family/FamilyPhoto";
import { MarginLog } from "@/components/layout/MarginLog";
import { ButtonLink } from "@/components/ui/Button";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { redCross } from "@/config/family";
import { routes } from "@/config/routes";
import { familyCategories, familyHomeCopy as c } from "@/copy/family";

/**
 * The second journey: the people at home. It sits after Legacy, outside the
 * numbered mission sequence (no mission number), and leads with the Red Cross
 * route so an urgent visitor never has to go further than this section.
 */
export function FamilySection() {
  return (
    <section aria-labelledby="family-heading" className="relative isolate pt-32 pb-36">
      {/* Legacy's dawn field fades out here, before the debrief's daylight. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-48 bg-linear-to-b from-dawn to-transparent" />
      <MarginLog as="div" id="family" wide aside={<MissionLabel name={c.label} />}>
        <h2 id="family-heading" className="type-h2 max-w-[22ch] text-balance">
          {c.heading}
        </h2>
        <p className="type-lead mt-6 max-w-(--measure-lead) text-silver">{c.lead}</p>
        <p className="mt-8 max-w-(--measure-body) border-l-2 border-l-gold pl-5 text-platinum">
          {c.emergency}{" "}
          <a
            href={`tel:${redCross.tel}`}
            className="type-data whitespace-nowrap underline decoration-gold underline-offset-4"
          >
            {redCross.phone}
          </a>
        </p>
        <FamilyPhoto id="family-home" className="mt-14" />
        <ul className="mt-14 grid gap-px border border-hairline bg-hairline md:grid-cols-2 xl:grid-cols-4">
          {familyCategories.map((cat) => (
            <li key={cat.slug} className="group relative bg-obsidian p-6">
              <p className="type-data text-[0.8125rem] text-silver">{cat.code}</p>
              <h3 className="mt-3 font-semibold text-platinum">
                <Link
                  href={cat.href as Route}
                  className="no-underline after:absolute after:inset-0 group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4"
                >
                  {cat.title}
                </Link>
              </h3>
              <p className="mt-3 text-[0.9375rem] text-silver">{cat.summary}</p>
            </li>
          ))}
        </ul>
        <ButtonLink href={routes.family.path} variant="secondary" className="mt-12">
          {c.cta}
        </ButtonLink>
      </MarginLog>
    </section>
  );
}
