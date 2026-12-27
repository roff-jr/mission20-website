import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";

/**
 * A short set of mutually exclusive options (2–5), shown as one segmented
 * control. Radios underneath: arrow keys move between options natively.
 */
export function RadioGroup({
  legend,
  name,
  options,
  defaultValue,
  help,
  required,
  columns,
}: {
  legend: string;
  name: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  defaultValue?: string;
  help?: ReactNode;
  required?: boolean;
  /** Wrap into a grid instead of one row (long labels, phones). */
  columns?: 2 | 3;
}) {
  const helpId = help ? `${name}-help` : undefined;
  return (
    <fieldset aria-describedby={helpId} className="space-y-2">
      <legend className="mb-2 flex items-baseline gap-2 text-[0.9375rem] font-semibold text-platinum">
        {legend}
        <span className="text-[0.8125rem] font-normal text-silver">{required ? "(required)" : "(optional)"}</span>
      </legend>
      <div
        className={cx(
          "grid gap-px border border-hairline-strong bg-hairline-strong",
          columns === 2 && "grid-cols-2",
          columns === 3 && "grid-cols-2 md:grid-cols-3",
          !columns && "grid-flow-col auto-cols-fr",
        )}
      >
        {options.map((o) => (
          <label
            key={o.value}
            className="relative flex min-h-12 cursor-pointer items-center justify-center bg-ink px-4 py-2.5 text-center text-[0.9375rem] text-silver transition-colors duration-(--duration-micro) hover:text-platinum has-checked:bg-command has-checked:text-platinum has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              defaultChecked={o.value === defaultValue}
              required={required}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-gold opacity-0 transition-opacity peer-checked:opacity-100"
            />
            {o.label}
          </label>
        ))}
      </div>
      {help && (
        <p id={helpId} className="max-w-(--measure-body) text-[0.875rem] text-silver">
          {help}
        </p>
      )}
    </fieldset>
  );
}

export function Checkbox({
  name,
  children,
  defaultChecked,
  required,
}: {
  name: string;
  children: ReactNode;
  defaultChecked?: boolean;
  required?: boolean;
}) {
  return (
    <label className="group flex cursor-pointer items-start gap-3 text-[0.9375rem] text-platinum">
      <span className="relative mt-0.5 inline-flex size-5 shrink-0">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          required={required}
          className="peer size-5 cursor-pointer appearance-none rounded-control border border-hairline-emphasis bg-ink transition-colors checked:border-gold checked:bg-gold hover:border-platinum focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        />
        <Icon
          name="check"
          size={16}
          className="pointer-events-none absolute top-0.5 left-0.5 text-obsidian opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span>{children}</span>
    </label>
  );
}

/**
 * Shown at the top of a form after a failed submit. Moves focus here (the
 * form does that) and links to each field.
 */
export function ErrorSummary({
  errors,
  id = "error-summary",
}: {
  errors: ReadonlyArray<{ fieldId: string; message: string }>;
  id?: string;
}) {
  if (!errors.length) return null;
  return (
    <div
      id={id}
      role="alert"
      tabIndex={-1}
      className="border border-hairline border-t-2 border-t-signal bg-forest px-5 py-4"
    >
      <h2 className="flex items-center gap-2 font-semibold text-platinum">
        <Icon name="attention" size={20} className="text-signal" />
        {errors.length === 1 ? "One answer needs attention" : `${errors.length} answers need attention`}
      </h2>
      <ul className="mt-3 space-y-1.5 pl-7">
        {errors.map((e) => (
          <li key={e.fieldId}>
            <a href={`#${e.fieldId}`} className="text-platinum underline decoration-signal underline-offset-4">
              {e.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
