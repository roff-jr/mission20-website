"use client";

import { MarginLog } from "@/components/layout/MarginLog";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { TextLink } from "@/components/ui/TextLink";
import { useTabs } from "@/components/ui/useTabs";
import { disclaimers } from "@/config/disclaimers";
import { routes } from "@/config/routes";
import { invest } from "@/copy/home";
import { cx } from "@/lib/cx";

/**
 * One line for a lifetime of money (conceptual, not data): a reserve floor
 * (protect), a long rise (grow), a plateau with a thin band lost to fees,
 * taxes and inflation (preserve), and a gentle descent with regular
 * withdrawals (distribute). The selected stage is lit; the rest stay quiet.
 * Coordinates: 1000 × 300, y grows downward.
 */
const SEGMENTS = [
  "M0 238 L250 232",
  "M250 232 C340 226 420 150 500 96",
  "M500 96 C560 78 690 74 750 74",
  "M750 74 C820 78 900 130 1000 196",
] as const;
const RESERVE = "M0 238 L250 232 L250 272 L0 272 Z";
const EROSION = "M500 96 C560 78 690 74 750 74 L750 90 C690 92 560 98 500 104 Z";
const WITHDRAWALS = [790, 840, 890, 940, 990].map((x) => {
  const t = (x - 750) / 250;
  const y = 74 + (196 - 74) * t * t * 0.9 + 10 * t;
  return `M${x} ${y.toFixed(1)} V${(y + 22).toFixed(1)}`;
});

/** `heading` replaces the homepage heading where a page already says it (investment planning). */
export function Invest({ heading = invest.heading }: { heading?: string } = {}) {
  const stages = invest.stages;
  const { index, changed, tab, panel } = useTabs(stages.length);
  const stage = stages[index];

  return (
    <MarginLog
      id="invest"
      aria-labelledby="invest-heading"
      wide
      aside={<MissionLabel number={invest.number} name={invest.label} />}
    >
      <div>
        <h2 id="invest-heading" className="type-h2 max-w-[20ch] text-balance">
          {heading}
        </h2>
        <p className="type-lead mt-6 max-w-(--measure-lead) text-silver">{invest.lead}</p>
      </div>

      <div className="mt-14">
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true" className="block h-40 w-full md:h-56">
          <line
            x1="0"
            y1="272"
            x2="1000"
            y2="272"
            stroke="currentColor"
            className="text-hairline-strong"
            vectorEffect="non-scaling-stroke"
          />
          {[250, 500, 750].map((x) => (
            <line
              key={x}
              x1={x}
              y1="40"
              x2={x}
              y2="272"
              stroke="currentColor"
              strokeDasharray="2 4"
              className="text-hairline"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path
            d={RESERVE}
            className={cx(
              "transition-opacity duration-(--duration-ui)",
              index === 0 ? "fill-gold/15" : "fill-platinum/5",
            )}
          />
          <path
            d={EROSION}
            className={cx(
              "transition-opacity duration-(--duration-ui)",
              index === 2 ? "fill-amber/30" : "fill-platinum/5",
            )}
          />
          {WITHDRAWALS.map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
              className={index === 3 ? "text-gold/70" : "text-platinum/15"}
            />
          ))}
          {SEGMENTS.map((d, i) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
              strokeWidth={i === index ? 2.5 : 1.25}
              className={cx(
                "transition-colors duration-(--duration-ui)",
                i === index ? "text-gold" : "text-platinum/40",
              )}
            />
          ))}
        </svg>

        <div role="tablist" aria-label="Investment stages" className="grid grid-cols-4">
          {stages.map((s, i) => (
            <button
              key={s.id}
              {...tab(i)}
              className={cx(
                "border-t-2 pt-3 pb-2 text-left transition-colors duration-(--duration-micro)",
                i === index ? "border-gold text-platinum" : "border-transparent text-silver hover:text-platinum",
              )}
            >
              <span className="type-data block text-[0.75rem] text-silver">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-1 block text-[0.9375rem] font-semibold md:text-[1.0625rem]">{s.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div {...panel} className="mt-10 border-t border-hairline pt-10 focus-visible:outline-offset-8">
        <div key={stage.id} className={cx("grid gap-10 lg:grid-cols-2", changed && "open-from-top")}>
          <div>
            <h3 className="type-h3">{stage.name}</h3>
            <p className="type-lead mt-3 text-platinum/90">{stage.text}</p>
          </div>
          <div>
            <h4 className="text-[0.8125rem] text-silver">{invest.questionsHeading}</h4>
            <ul className="mt-3 space-y-2.5">
              {stage.questions.map((q) => (
                <li key={q} className="flex gap-3 text-[0.9375rem]">
                  <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-hairline-emphasis" />
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-6">
        <p className="text-[0.8125rem] text-silver">{disclaimers.investmentIllustration.text}</p>
        <TextLink href={routes.investmentPlanning.path}>{invest.cta}</TextLink>
      </div>
    </MarginLog>
  );
}
