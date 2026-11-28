import { useId, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";

export type ControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
};

/**
 * Label above, help below, error under that. Required/optional is written
 * out, never an asterisk alone. Help text says why the question is asked.
 */
export function Field({
  id: idProp,
  label,
  help,
  error,
  required,
  children,
  className,
}: {
  /** Set when other elements link to the field (e.g. an error summary). */
  id?: string;
  label: string;
  help?: ReactNode;
  error?: string;
  required?: boolean;
  children: (props: ControlProps) => ReactNode;
  className?: string;
}) {
  const generated = useId();
  const id = idProp ?? generated;
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helpId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("space-y-2", className)}>
      <label htmlFor={id} className="flex items-baseline gap-2 text-[0.9375rem] font-semibold text-platinum">
        {label}
        <span className="text-[0.8125rem] font-normal text-silver">{required ? "(required)" : "(optional)"}</span>
      </label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined, required })}
      {error && (
        <p id={errorId} className="flex items-start gap-2 text-[0.875rem] text-signal">
          <Icon name="attention" size={18} className="mt-px shrink-0" />
          {error}
        </p>
      )}
      {help && (
        <p id={helpId} className="max-w-(--measure-body) text-[0.875rem] text-silver">
          {help}
        </p>
      )}
    </div>
  );
}

/** Shared look for text-like controls: an inset well. */
export const controlClasses =
  "block w-full min-h-13 rounded-control border border-hairline-strong bg-ink px-4 text-base text-platinum shadow-well transition-colors duration-(--duration-micro) placeholder:text-silver/60 hover:border-hairline-emphasis focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold aria-[invalid=true]:border-signal disabled:cursor-not-allowed disabled:opacity-40";
