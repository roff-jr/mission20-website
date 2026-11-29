"use client";

import { MarginLog } from "@/components/layout/MarginLog";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { TextLink } from "@/components/ui/TextLink";
import { useTabs } from "@/components/ui/useTabs";
import { briefing } from "@/copy/home";
import { cx } from "@/lib/cx";

/**
 * Briefing: the whole retirement on one line. Six stations on the hairline;
 * the line is lit in gold up to the stage you are reading, the plan so far.
 * Tabs: arrow keys move between stages.
 */
/** `heading` replaces the homepage heading where a page already says it (retirement planning). */
export function Briefing({ heading = briefing.heading }: { heading?: string } = {}) {
  const stages = briefing.stages;
  const { index, changed, tab, panel } = useTabs(stages.length);
  const stage = stages[index];
  const progress = (index / (stages.length - 1)) * 100;

  return (
    <MarginLog id="briefing" aria-labelledby="briefing-heading" wide aside={<MissionLabel name={briefing.label} />}>
      <h2 id="briefing-heading" className="type-h2 max-w-[22ch] text-balance">
        {heading.split(/(?<=\.)\s+/).map((sentence) => (
          <span key={sentence} className="block">
            {sentence}
          </span>
        ))}
      </h2>
      <p className="type-lead mt-6 max-w-(--measure-lead) text-silver">{briefing.lead}</p>

      <div className="-mx-(--grid-margin) mt-14 overflow-x-auto px-(--grid-margin) pb-2 lg:mx-0 lg:px-0">
        <div role="tablist" aria-label="Stages of retirement" className="relative grid min-w-[42rem] grid-cols-6">
          {/* The one line, lit up to the selected stage. */}
          <span aria-hidden="true" className="absolute top-[7px] right-[8.33%] left-[8.33%] h-px bg-hairline-strong" />
          <span
            aria-hidden="true"
            className="absolute top-[7px] left-[8.33%] h-px bg-gold transition-[width] duration-(--duration-ui) ease-standard motion-reduce:transition-none"
            style={{ width: `calc(${progress}% * 0.8334)` }}
          />
          {stages.map((s, i) => {
            const selected = i === index;
            return (
              <button
                key={s.id}
                {...tab(i)}
                className="group relative flex flex-col items-center gap-3 px-2 pb-2 text-center"
              >
                <span
                  aria-hidden="true"
                  className={cx(
                    "size-[15px] border transition-colors duration-(--duration-micro)",
                    selected
                      ? "border-gold bg-gold"
                      : i < index
                        ? "border-gold bg-obsidian"
                        : "border-hairline-emphasis bg-obsidian group-hover:border-platinum",
                  )}
                />
                <span className="type-data text-[0.75rem] text-silver">{String(i + 1).padStart(2, "0")}</span>
                <span
                  className={cx(
                    "text-[0.9375rem] font-semibold transition-colors duration-(--duration-micro)",
                    selected ? "text-platinum" : "text-silver group-hover:text-platinum",
                  )}
                >
                  {s.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div {...panel} className="mt-10 border-t border-hairline pt-10 focus-visible:outline-offset-8">
        <div
          key={stage.id}
          className={cx("grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]", changed && "open-from-top")}
        >
          <div>
            <h3 className="type-h3 max-w-[24ch]">{stage.title}</h3>
            <p className="mt-4 max-w-(--measure-body) text-silver">{stage.text}</p>
            <p className="mt-6">
              <TextLink href={stage.link.href}>{stage.link.label}</TextLink>
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-1">
            <div>
              <h4 className="text-[0.8125rem] text-silver">{briefing.questionsHeading}</h4>
              <ul className="mt-3 space-y-2.5">
                {stage.questions.map((q) => (
                  <li key={q} className="flex gap-3 text-[0.9375rem]">
                    <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-hairline-emphasis" />
                    {q}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-[0.8125rem] text-silver">{briefing.gatherHeading}</h4>
              <ul className="mt-3 space-y-2.5">
                {stage.gather.map((g) => (
                  <li key={g} className="flex gap-3 text-[0.9375rem]">
                    <span aria-hidden="true" className="mt-[0.45em] size-2 shrink-0 border border-hairline-emphasis" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </MarginLog>
  );
}
