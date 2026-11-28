"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { GapBars } from "@/components/dataviz/GapBars";
import { RangeChart } from "@/components/dataviz/RangeChart";
import { levelFor, ReadinessBezel } from "@/components/dataviz/ReadinessBezel";
import { TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button, ButtonLink } from "@/components/ui/Button";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { TextLink } from "@/components/ui/TextLink";
import { disclaimers } from "@/config/disclaimers";
import { routes } from "@/config/routes";
import { consoleCopy } from "@/copy/calculator";
import { defaultAssumptions, project, type Answers, type Assumptions } from "@/lib/calculator/model";
import { overall, readiness } from "@/lib/calculator/readiness";
import type { Saved } from "@/lib/calculator/session";
import { usd } from "@/lib/format";
import { parsePercent, parseWhole } from "./parse";

const pct = (r: number) => `${Number((r * 100).toFixed(2))}%`;

export function Results({
  answers,
  saved,
  onChangeAssumptions,
  onEdit,
  onProtection,
  onClear,
}: {
  answers: Answers;
  saved: Saved;
  onChangeAssumptions: (a: Assumptions) => void;
  onEdit: () => void;
  onProtection: () => void;
  onClear: () => void;
}) {
  const c = consoleCopy.results;
  const { assumptions, protection } = saved;
  const projection = useMemo(() => project(answers, assumptions), [answers, assumptions]);
  const factors = useMemo(
    () => readiness(answers, projection, assumptions, protection),
    [answers, projection, assumptions, protection],
  );
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const retirementAge = Math.max(answers.age, answers.retirementAge);
  const labels = c.returnLabels;
  const [low, base, high] = projection.scenarios;

  return (
    <div className="grid gap-24">
      <header>
        <MissionLabel name={c.label} />
        <h2 ref={heading} tabIndex={-1} className="type-h2 mt-3 focus:outline-none">
          {c.heading}
        </h2>
        <p className="mt-5 max-w-(--measure-body) text-silver">
          {disclaimers.calculatorProjection.text} {disclaimers.calculatorEducational.text}
        </p>
      </header>

      <section aria-labelledby="gap-heading">
        <h3 id="gap-heading" className="type-h3">
          {c.gapHeading}
        </h3>
        <p className="mt-3 max-w-(--measure-body) text-silver">
          {projection.monthlyGap > 0 ? c.gapSome(usd(projection.monthlyGap)) : c.gapNone}
        </p>
        <div className="mt-8">
          <GapBars
            expenses={answers.monthlyExpenses}
            income={[
              { label: "Military retired pay", value: answers.monthlyRetiredPay },
              { label: "Other income", value: answers.monthlyOtherIncome },
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="range-heading">
        <h3 id="range-heading" className="type-h3">
          {c.rangeHeading}
        </h3>
        <div className="mt-8">
          <RangeChart
            startAge={retirementAge}
            scenarios={[
              { key: "low", label: `${labels[0]} (${pct(low.rate)})`, values: low.drawdown },
              { key: "base", label: `${labels[1]} (${pct(base.rate)})`, values: base.drawdown },
              { key: "high", label: `${labels[2]} (${pct(high.rate)})`, values: high.drawdown },
            ]}
            assumptions={c.rangeAssumptions(pct(low.rate), pct(base.rate), pct(high.rate), assumptions.horizon)}
          />
        </div>
      </section>

      <section aria-labelledby="readiness-heading">
        <h3 id="readiness-heading" className="type-h3">
          {c.readinessHeading}
        </h3>
        <div className="mt-8">
          <ReadinessBezel
            factors={factors}
            band={levelFor(overall(factors))}
            note={`${disclaimers.readinessEstimate.text}${protection ? "" : ` ${c.readinessNote}`}`}
          />
        </div>
        {!protection && (
          <Button variant="secondary" className="mt-8" onClick={onProtection}>
            {c.protect}
          </Button>
        )}
      </section>

      <AssumptionsForm key={JSON.stringify(assumptions)} assumptions={assumptions} onChange={onChangeAssumptions} />

      <section aria-labelledby="not-modelled-heading">
        <h3 id="not-modelled-heading" className="type-h3">
          {c.notModelledHeading}
        </h3>
        <ul className="mt-6 grid max-w-(--measure-body) gap-3 text-silver">
          {c.notModelled.map((item) => (
            <li key={item} className="flex gap-4">
              <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-hairline-emphasis" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-col gap-4 border-t border-hairline pt-10 md:flex-row md:flex-wrap md:items-center">
        <ButtonLink href={routes.calculatorReport.path}>{c.report}</ButtonLink>
        <Button variant="secondary" onClick={onEdit}>
          {c.edit}
        </Button>
        <Button variant="quiet" onClick={onClear}>
          {c.clear}
        </Button>
        <TextLink href={routes.methodology.path} className="md:ml-auto">
          {c.methodology}
        </TextLink>
      </div>
    </div>
  );
}

function AssumptionsForm({ assumptions, onChange }: { assumptions: Assumptions; onChange: (a: Assumptions) => void }) {
  const c = consoleCopy.results;
  const [errors, setErrors] = useState<Record<string, string>>({});

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    const returns = [0, 1, 2].map((i) => {
      const v = parsePercent(String(data.get(`return-${i}`) ?? ""), -5, 12);
      if (v === null) next[`return-${i}`] = c.returnError;
      return v ?? 0;
    }) as [number, number, number];
    const horizon = parseWhole(String(data.get("horizon") ?? ""), 70, 105);
    if (horizon === null) next.horizon = c.horizonError;
    setErrors(next);
    if (Object.keys(next).length === 0 && horizon !== null) onChange({ returns, horizon });
  }

  return (
    <section aria-labelledby="assumptions-heading">
      <h3 id="assumptions-heading" className="type-h3">
        {c.assumptionsHeading}
      </h3>
      <p className="mt-3 max-w-(--measure-body) text-silver">{c.assumptionsLead}</p>
      <form onSubmit={submit} noValidate className="mt-8">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {c.returnLabels.map((label, i) => (
            <Field
              key={label}
              id={`assumption-return-${i}`}
              label={label}
              help={c.returnSuffix}
              error={errors[`return-${i}`]}
              required
            >
              {(props) => (
                <TextInput
                  {...props}
                  name={`return-${i}`}
                  inputMode="decimal"
                  defaultValue={String(Number((assumptions.returns[i] * 100).toFixed(2)))}
                />
              )}
            </Field>
          ))}
          <Field id="assumption-horizon" label={c.horizonLabel} error={errors.horizon} required>
            {(props) => (
              <TextInput {...props} name="horizon" inputMode="numeric" defaultValue={String(assumptions.horizon)} />
            )}
          </Field>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <Button type="submit" variant="secondary">
            Apply
          </Button>
          <Button variant="quiet" onClick={() => onChange(defaultAssumptions)}>
            {c.resetAssumptions}
          </Button>
        </div>
      </form>
    </section>
  );
}
