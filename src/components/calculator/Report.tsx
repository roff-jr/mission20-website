"use client";

import { useMemo } from "react";
import { GapBars } from "@/components/dataviz/GapBars";
import { RangeChart } from "@/components/dataviz/RangeChart";
import { levelFor, ReadinessBezel } from "@/components/dataviz/ReadinessBezel";
import { Button, ButtonLink } from "@/components/ui/Button";
import { DateStamp } from "@/components/ui/DateStamp";
import { TitleBlock } from "@/components/ui/TitleBlock";
import { disclaimers } from "@/config/disclaimers";
import { routes } from "@/config/routes";
import { consoleCopy } from "@/copy/calculator";
import { answersSchema, project } from "@/lib/calculator/model";
import { overall, readiness } from "@/lib/calculator/readiness";
import { toIsoDate } from "@/lib/dates";
import { usd } from "@/lib/format";
import { useSaved } from "./useSaved";

const pct = (r: number) => `${Number((r * 100).toFixed(2))}%`;

/**
 * The retirement report: the console's results laid out as one document,
 * generated in the browser from this tab's answers. Print it or save it as a
 * PDF from the browser; clearing removes the answers from the tab.
 */
export function Report() {
  const { saved, clear } = useSaved();
  const r = consoleCopy.report;
  const c = consoleCopy.results;
  const parsed = useMemo(() => (saved ? answersSchema.safeParse(saved.answers) : null), [saved]);

  if (!saved || !parsed) return <div className="min-h-96" aria-busy="true" />;
  if (!parsed.success) {
    return (
      <div className="max-w-(--measure-body)">
        <p role="status" className="text-silver">
          {r.empty}
        </p>
        <ButtonLink href={routes.calculator.path} className="mt-8">
          {r.toConsole}
        </ButtonLink>
      </div>
    );
  }

  const a = parsed.data;
  const { assumptions, protection } = saved;
  const p = project(a, assumptions);
  const factors = readiness(a, p, assumptions, protection);
  const [low, base, high] = p.scenarios;
  const retirementAge = Math.max(a.age, a.retirementAge);
  const rows: Array<[string, string]> = [
    ["Age", `${a.age}`],
    ["Years of service", `${a.yearsOfService}`],
    ["Planned retirement age", `${retirementAge}`],
    ["Retirement savings", usd(a.savings)],
    ["Monthly spending in retirement", usd(a.monthlyExpenses)],
    ["Military retired pay (your estimate)", `${usd(a.monthlyRetiredPay)} a month`],
    ["Other income", `${usd(a.monthlyOtherIncome)} a month`],
    ["Monthly retirement contributions", usd(a.monthlyContribution)],
    ["Return assumptions", `${pct(low.rate)}, ${pct(base.rate)}, ${pct(high.rate)} a year after inflation`],
    ["Tested to age", `${assumptions.horizon}`],
  ];

  return (
    <article className="grid gap-20" data-report="">
      <TitleBlock
        columns={3}
        items={[
          { label: r.prepared, value: <DateStamp iso={toIsoDate(new Date())} /> },
          { label: r.basis, value: r.basisValue },
          { label: r.status, value: r.statusValue },
        ]}
      />

      <section aria-labelledby="inputs-heading">
        <h2 id="inputs-heading" className="type-h3">
          {r.inputsHeading}
        </h2>
        <dl className="mt-6 grid max-w-3xl gap-x-10 border-t border-hairline md:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-hairline py-3">
              <dt className="text-silver">{k}</dt>
              <dd className="type-data text-right text-platinum">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="report-gap">
        <h2 id="report-gap" className="type-h3">
          {c.gapHeading}
        </h2>
        <p className="mt-3 max-w-(--measure-body) text-silver">
          {p.monthlyGap > 0 ? c.gapSome(usd(p.monthlyGap)) : c.gapNone}
        </p>
        <div className="mt-8">
          <GapBars
            expenses={a.monthlyExpenses}
            income={[
              { label: "Military retired pay", value: a.monthlyRetiredPay },
              { label: "Other income", value: a.monthlyOtherIncome },
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="report-range">
        <h2 id="report-range" className="type-h3">
          {c.rangeHeading}
        </h2>
        <div className="mt-8">
          <RangeChart
            startAge={retirementAge}
            scenarios={[
              { key: "low", label: `${c.returnLabels[0]} (${pct(low.rate)})`, values: low.drawdown },
              { key: "base", label: `${c.returnLabels[1]} (${pct(base.rate)})`, values: base.drawdown },
              { key: "high", label: `${c.returnLabels[2]} (${pct(high.rate)})`, values: high.drawdown },
            ]}
            assumptions={c.rangeAssumptions(pct(low.rate), pct(base.rate), pct(high.rate), assumptions.horizon)}
          />
        </div>
      </section>

      <section aria-labelledby="report-readiness">
        <h2 id="report-readiness" className="type-h3">
          {c.readinessHeading}
        </h2>
        <div className="mt-8">
          <ReadinessBezel
            factors={factors}
            band={levelFor(overall(factors))}
            note={disclaimers.readinessEstimate.text}
          />
        </div>
      </section>

      <section aria-labelledby="report-not-modelled">
        <h2 id="report-not-modelled" className="type-h3">
          {c.notModelledHeading}
        </h2>
        <ul className="mt-6 grid max-w-(--measure-body) gap-3 text-silver">
          {c.notModelled.map((item) => (
            <li key={item} className="flex gap-4">
              <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-hairline-emphasis" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <footer className="grid gap-8 border-t border-hairline pt-10">
        <div className="grid max-w-(--measure-body) gap-3 text-[0.875rem] text-silver">
          <p>{disclaimers.calculatorProjection.text}</p>
          <p>{disclaimers.calculatorEducational.text}</p>
          <p>{disclaimers.benefitsVerify.text}</p>
        </div>
        <div className="flex flex-col gap-4 md:flex-row md:flex-wrap print:hidden">
          <Button onClick={() => window.print()}>{r.print}</Button>
          <ButtonLink href={routes.calculator.path} variant="secondary">
            {c.edit}
          </ButtonLink>
          <Button variant="quiet" onClick={clear}>
            {r.clear}
          </Button>
        </div>
      </footer>
    </article>
  );
}
