import { MarginLog } from "@/components/layout/MarginLog";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { TextLink } from "@/components/ui/TextLink";
import { legacy } from "@/copy/home";

/**
 * 06 · Next mission. Calm, unsentimental. The one line, the plan drawn on
 * the table at the start, continues here past the right edge of the page.
 */
export function Legacy() {
  return (
    <section className="overflow-x-clip bg-dawn pb-32">
      <MarginLog
        as="div"
        id="next-mission"
        wide
        aria-labelledby="legacy-heading"
        aside={<MissionLabel number={legacy.number} name={legacy.label} />}
      >
        <h2 id="legacy-heading" className="type-h2 max-w-[18ch] text-balance">
          {legacy.heading}
        </h2>
        <p className="type-lead mt-6 max-w-(--measure-lead) text-silver">{legacy.lead}</p>

        <div aria-hidden="true" className="relative mt-14 h-px">
          <span className="absolute top-0 left-0 h-px w-[100vw] bg-gold" />
          <span className="absolute -top-[3px] left-0 size-[7px] bg-gold" />
        </div>

        <dl className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
          {legacy.topics.map((t) => (
            <div key={t.name}>
              <dt className="font-semibold text-platinum">{t.name}</dt>
              <dd className="mt-2 text-[0.9375rem] text-silver">{t.text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-12">
          <TextLink href="/resources/family-legacy">{legacy.link}</TextLink>
        </p>
      </MarginLog>
    </section>
  );
}
