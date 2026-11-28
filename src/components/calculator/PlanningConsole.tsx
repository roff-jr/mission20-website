"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CurrencyInput, TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { RadioGroup } from "@/components/form/choices";
import { Button } from "@/components/ui/Button";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { consoleCopy, type StepField } from "@/copy/calculator";
import { answersSchema, type Answers, type Protection } from "@/lib/calculator/model";
import type { Saved } from "@/lib/calculator/session";
import { cx } from "@/lib/cx";
import { parseMoney, parseWhole } from "./parse";
import { Results } from "./Results";
import { useSaved } from "./useSaved";

const steps = consoleCopy.steps;
const TOTAL = steps.length;

type View = { kind: "step"; index: number } | { kind: "protection" } | { kind: "results" };

function firstUnanswered(saved: Saved): number {
  const i = steps.findIndex((s) => s.fields.some((f) => saved.answers[f.key] === undefined));
  return i === -1 ? TOTAL : i;
}

function parseField(f: StepField, value: string, answers: Partial<Answers>): number | null {
  if (f.kind === "money") return parseMoney(value, f.key === "savings" ? 100_000_000 : 1_000_000);
  if (f.key === "age") return parseWhole(value, 17, 75);
  if (f.key === "yearsOfService") return parseWhole(value, 0, 45);
  if (f.key === "retirementAge") return parseWhole(value, answers.age ?? 17, 80);
  return null;
}

/**
 * The planning console: seven questions, one at a time, each with the reason
 * it's asked; an optional protection check; then the plan. Answers live in
 * this tab's session storage only (src/lib/calculator/session.ts).
 */
export function PlanningConsole() {
  const { saved, save, clear } = useSaved();
  const [view, setView] = useState<View | null>(null);

  if (!saved) {
    // Prerendered and first paint: the console needs this tab's storage before it can start.
    return <div className="min-h-96" aria-busy="true" />;
  }

  const complete = answersSchema.safeParse(saved.answers);
  const current: View =
    view ?? (complete.success ? { kind: "results" } : { kind: "step", index: firstUnanswered(saved) });

  if (current.kind === "results" && complete.success) {
    return (
      <Results
        answers={complete.data}
        saved={saved}
        onChangeAssumptions={(assumptions) => save({ ...saved, assumptions })}
        onEdit={() => setView({ kind: "step", index: 0 })}
        onProtection={() => setView({ kind: "protection" })}
        onClear={() => {
          clear();
          setView({ kind: "step", index: 0 });
        }}
      />
    );
  }

  if (current.kind === "protection") {
    return (
      <ProtectionCheck
        initial={saved.protection}
        onDone={(protection) => {
          save({ ...saved, protection: protection ?? saved.protection });
          setView({ kind: "results" });
        }}
      />
    );
  }

  const index = current.kind === "step" ? Math.min(current.index, TOTAL - 1) : 0;
  return (
    <StepForm
      key={index}
      index={index}
      answers={saved.answers}
      onBack={index > 0 ? () => setView({ kind: "step", index: index - 1 }) : undefined}
      onSubmit={(values) => {
        const answers = { ...saved.answers, ...values };
        save({ ...saved, answers, completedAt: saved.completedAt });
        if (index + 1 < TOTAL) setView({ kind: "step", index: index + 1 });
        else setView(saved.protection ? { kind: "results" } : { kind: "protection" });
      }}
    />
  );
}

function Progress({ index }: { index: number }) {
  return (
    <ol className="flex gap-1.5" aria-hidden="true">
      {steps.map((s, i) => (
        <li key={s.name} className={cx("h-0.5 flex-1", i <= index ? "bg-gold" : "bg-hairline-strong")} />
      ))}
    </ol>
  );
}

function StepForm({
  index,
  answers,
  onBack,
  onSubmit,
}: {
  index: number;
  answers: Partial<Answers>;
  onBack?: () => void;
  onSubmit: (values: Partial<Answers>) => void;
}) {
  const step = steps[index];
  const heading = useRef<HTMLHeadingElement>(null);
  const [errors, setErrors] = useState<Partial<Record<StepField["key"], string>>>({});

  // Move focus to the new question, so keyboard and screen-reader users start there.
  useEffect(() => {
    if (index > 0 || document.activeElement?.closest("[data-console]")) heading.current?.focus();
  }, [index]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const values: Partial<Answers> = {};
    const next: typeof errors = {};
    for (const f of step.fields) {
      const v = parseField(f, String(data.get(f.key) ?? ""), answers);
      if (v === null) next[f.key] = f.error;
      else values[f.key] = v;
    }
    setErrors(next);
    const first = step.fields.find((f) => next[f.key]);
    if (first) {
      document.getElementById(`console-${first.key}`)?.focus();
      return;
    }
    onSubmit(values);
  }

  return (
    <form onSubmit={submit} noValidate data-console="" className="max-w-2xl">
      <Progress index={index} />
      <p className="type-label mt-6 text-silver">{consoleCopy.stepOf(index + 1, TOTAL)}</p>
      <h2 ref={heading} tabIndex={-1} className="type-h2 mt-3 text-balance focus:outline-none">
        {step.question}
      </h2>
      <p className="mt-5 max-w-(--measure-body) text-silver">
        <span className="font-semibold text-platinum">Why we ask: </span>
        {step.why}
      </p>
      <div className="mt-10 grid gap-8">
        {step.fields.map((f) => (
          <Field key={f.key} id={`console-${f.key}`} label={f.label} error={errors[f.key]} required>
            {(props) =>
              f.kind === "money" ? (
                <CurrencyInput
                  {...props}
                  name={f.key}
                  defaultValue={answers[f.key]}
                  suffix={"suffix" in f ? f.suffix : undefined}
                />
              ) : (
                <TextInput
                  {...props}
                  name={f.key}
                  inputMode="numeric"
                  autoComplete="off"
                  defaultValue={answers[f.key] === undefined ? "" : String(answers[f.key])}
                  className="max-w-48"
                />
              )
            }
          </Field>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap gap-4">
        <Button type="submit">{index + 1 === TOTAL ? consoleCopy.seeResults : consoleCopy.continue}</Button>
        {onBack && (
          <Button variant="secondary" onClick={onBack}>
            {consoleCopy.back}
          </Button>
        )}
      </div>
    </form>
  );
}

function ProtectionCheck({ initial, onDone }: { initial: Protection | null; onDone: (p: Protection | null) => void }) {
  const c = consoleCopy.protection;
  const heading = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState<string>();
  useEffect(() => heading.current?.focus(), []);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const months = parseWhole(String(data.get("emergencyMonths") ?? ""), 0, 60);
    if (months === null) {
      setError(c.emergency.error);
      document.getElementById("console-emergency")?.focus();
      return;
    }
    const pick = <T extends string>(name: string, allowed: readonly T[], fallback: T) => {
      const v = String(data.get(name) ?? "");
      return (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
    };
    onDone({
      emergencyMonths: months,
      lifeInsurance: pick("lifeInsurance", ["yes", "no", "unsure"] as const, "unsure"),
      estateDocuments: pick("estateDocuments", ["yes", "no", "unsure"] as const, "unsure"),
      budget: pick("budget", ["yes", "rough", "no"] as const, "no"),
    });
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl">
      <MissionLabel name={c.label} />
      <h2 ref={heading} tabIndex={-1} className="type-h2 mt-3 focus:outline-none">
        {c.heading}
      </h2>
      <p className="mt-5 max-w-(--measure-body) text-silver">{c.lead}</p>
      <div className="mt-10 grid gap-8">
        <Field id="console-emergency" label={c.emergency.label} error={error}>
          {(props) => (
            <TextInput
              {...props}
              name="emergencyMonths"
              inputMode="numeric"
              autoComplete="off"
              defaultValue={initial ? String(initial.emergencyMonths) : ""}
              className="max-w-32"
            />
          )}
        </Field>
        <RadioGroup
          legend={c.insurance.legend}
          name="lifeInsurance"
          options={c.yesNo}
          defaultValue={initial?.lifeInsurance}
        />
        <RadioGroup
          legend={c.estate.legend}
          name="estateDocuments"
          options={c.yesNo}
          defaultValue={initial?.estateDocuments}
        />
        <RadioGroup legend={c.budget.legend} name="budget" options={c.budgetOptions} defaultValue={initial?.budget} />
      </div>
      <div className="mt-12 flex flex-wrap gap-4">
        <Button type="submit">{c.save}</Button>
        <Button variant="secondary" onClick={() => onDone(null)}>
          {c.skip}
        </Button>
      </div>
    </form>
  );
}
