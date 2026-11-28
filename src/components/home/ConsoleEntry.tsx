"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Field } from "@/components/form/Field";
import { TextInput } from "@/components/form/controls";
import { MarginLog } from "@/components/layout/MarginLog";
import { Button } from "@/components/ui/Button";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { Panel } from "@/components/ui/Panel";
import { StatusLamp } from "@/components/ui/Status";
import { routes } from "@/config/routes";
import { planConsole } from "@/copy/home";
import { parseAge, readConsole, writeConsole } from "@/lib/console-session";
import { cx } from "@/lib/cx";

/**
 * 03 · Plan. The planning console begins here: the first question is live on
 * the homepage. The answer stays in this browser tab and carries into the
 * full console.
 */
/** sessionStorage has no same-tab change events; the value is read on render. */
const noSubscription = () => () => {};

export function ConsoleEntry() {
  const router = useRouter();
  // A previously entered age, read from this tab's storage. Empty while
  // prerendering, so the server HTML and the first client render match.
  const saved = useSyncExternalStore(
    noSubscription,
    () => readConsole().age ?? null,
    () => null,
  );
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const value = draft ?? (saved ? String(saved) : "");

  const valid = parseAge(value) !== null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const age = parseAge(value);
    if (age === null) {
      setError(planConsole.error);
      return;
    }
    writeConsole({ age });
    router.push(routes.calculator.path);
  };

  return (
    <MarginLog
      id="plan"
      aria-labelledby="console-heading"
      wide
      aside={<MissionLabel number={planConsole.number} name={planConsole.label} />}
    >
      <p className="type-label text-silver">{planConsole.eyebrowName}</p>
      <h2 id="console-heading" className="type-h2 mt-4">
        {planConsole.heading}
      </h2>
      <p className="type-lead mt-6 max-w-(--measure-lead) text-silver">{planConsole.lead}</p>

      <Panel className="mt-12 grid lg:grid-cols-[minmax(0,17rem)_1fr]">
        <ol
          aria-label="Console steps"
          className="order-2 border-t border-hairline px-6 py-6 lg:order-1 lg:border-t-0 lg:border-r"
        >
          {planConsole.steps.map((step, i) => {
            const current = i === 0;
            const done = i === 0 && valid;
            return (
              <li key={step} className="flex items-center gap-3 py-2" aria-current={current ? "step" : undefined}>
                <span className="type-data w-6 text-[0.75rem] text-silver">{String(i + 1).padStart(2, "0")}</span>
                <span className={cx("flex-1 text-[0.875rem]", current ? "text-platinum" : "text-silver")}>{step}</span>
                <StatusLamp state={done ? "complete" : current ? "review" : "idle"} />
              </li>
            );
          })}
        </ol>

        <form noValidate onSubmit={submit} className="order-1 px-6 py-8 lg:order-2 lg:px-10 lg:py-10">
          <p className="type-label text-silver">Step 01 of 07</p>
          <Field
            label={planConsole.firstQuestion}
            required
            error={error}
            help={planConsole.why}
            className="mt-6 max-w-md"
          >
            {(p) => (
              <TextInput
                {...p}
                name="age"
                inputMode="numeric"
                autoComplete="off"
                maxLength={3}
                value={value}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (error) setError(undefined);
                }}
                className="type-figure min-h-20 max-w-40 text-[2.5rem]"
              />
            )}
          </Field>
          <div className="mt-8">
            <Button type="submit">{planConsole.continue}</Button>
          </div>
        </form>
      </Panel>
    </MarginLog>
  );
}
