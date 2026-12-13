import { Cites } from "./Cites";
import { redCross } from "@/config/family";
import { familyHubCopy } from "@/copy/family";

/**
 * The Red Cross route, shown before anything else on the family pages. Calm
 * and plain: a heading, two sentences and the number as a real phone link.
 * It never waits on MISSION 20.
 */
export function EmergencyPanel({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const c = familyHubCopy.emergency;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <aside
      aria-labelledby="family-emergency-heading"
      className="border border-hairline-strong border-l-2 border-l-gold bg-forest px-6 py-6 shadow-plate md:px-8"
    >
      <Heading id="family-emergency-heading" className="font-semibold text-platinum">
        {c.heading}
      </Heading>
      <p className="mt-3 max-w-(--measure-body) text-silver">{c.body}</p>
      <p className="mt-5 flex flex-col gap-3 md:flex-row md:items-baseline md:gap-8">
        <a
          href={`tel:${redCross.tel}`}
          className="type-data text-[1.125rem] text-platinum underline decoration-gold underline-offset-[6px] hover:decoration-2"
        >
          {c.call}
        </a>
        <span className="text-[0.9375rem] text-silver">{c.danger}</span>
      </p>
      <Cites ids={c.sources} />
    </aside>
  );
}
