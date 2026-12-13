"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { detectSensitive, sensitiveMessage } from "@/lib/sensitive";
import { Icon } from "@/components/ui/Icon";
import { controlClasses, type ControlProps } from "./Field";

export function TextInput({ className, ...props }: ComponentProps<"input"> & Partial<ControlProps>) {
  return <input type="text" className={cx(controlClasses, className)} {...props} />;
}

/** Native select (best on phones), styled as a well with our chevron. */
export function Select({
  className,
  width,
  children,
  ...props
}: ComponentProps<"select"> &
  Partial<ControlProps> & {
    children: ReactNode;
    /** Narrows the control and its arrow together, e.g. "max-w-sm". */
    width?: string;
  }) {
  return (
    <div className={cx("relative", width)}>
      <select className={cx(controlClasses, "appearance-none pr-12", className)} {...props}>
        {children}
      </select>
      <Icon
        name="chevron-down"
        size={20}
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-silver"
      />
    </div>
  );
}

/**
 * Text area. With `guardSensitive`, warns while typing if the text looks like
 * a Social Security or account number.
 */
export function Textarea({
  className,
  guardSensitive,
  onChange,
  ...props
}: ComponentProps<"textarea"> & Partial<ControlProps> & { guardSensitive?: boolean }) {
  const [warning, setWarning] = useState<string | null>(null);
  return (
    <>
      <textarea
        className={cx(controlClasses, "min-h-36 py-3 leading-relaxed", className)}
        onChange={(e) => {
          if (guardSensitive) {
            const kind = detectSensitive(e.target.value);
            setWarning(kind ? sensitiveMessage[kind] : null);
          }
          onChange?.(e);
        }}
        {...props}
      />
      {guardSensitive && (
        <p role="status" className={cx("flex items-start gap-2 text-[0.875rem] text-amber", !warning && "hidden")}>
          <Icon name="lock" size={18} className="mt-px shrink-0" />
          {warning}
        </p>
      )}
    </>
  );
}

const usd = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/**
 * Dollar amounts: a numeric keypad on phones, thousands separators when you
 * leave the field, plain digits while you edit.
 */
export function CurrencyInput({
  className,
  defaultValue,
  suffix,
  ...props
}: Omit<ComponentProps<"input">, "type" | "defaultValue"> &
  Partial<ControlProps> & { defaultValue?: number; suffix?: string }) {
  const [raw, setRaw] = useState(defaultValue === undefined ? "" : String(defaultValue));
  const [editing, setEditing] = useState(false);
  const display = editing || raw === "" ? raw : usd.format(Number(raw));
  return (
    <div className="relative">
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-silver">
        $
      </span>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className={cx(controlClasses, "pl-8 tabular-nums", suffix && "pr-20", className)}
        value={display}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        onChange={(e) => setRaw(e.target.value.replace(/[^\d.]/g, ""))}
        {...props}
      />
      {suffix && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[0.875rem] text-silver"
        >
          {suffix}
        </span>
      )}
    </div>
  );
}
