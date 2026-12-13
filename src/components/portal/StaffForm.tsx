"use client";

import { useActionState, type ReactNode } from "react";
import type { StaffState } from "@/app/(account)/staff/actions";
import { Textarea } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { staffCopy } from "@/copy/portal";
import { Notice } from "./Notice";

type Action = (state: StaffState, data: FormData) => Promise<StaffState>;

/**
 * A console form: optional fields passed in as children, an optional text
 * box this component owns (so its text survives a refused save; React
 * clears uncontrolled fields after every action), one submit button, and
 * the database's answer in words.
 */
export function StaffForm({
  action: run,
  submit,
  pendingLabel = "Saving",
  variant = "secondary",
  children,
  textarea,
}: {
  action: Action;
  submit: string;
  pendingLabel?: string;
  variant?: ButtonVariant;
  children?: ReactNode;
  textarea?: { name: string; label: string; help?: string; maxLength: number; required?: boolean };
}) {
  const [state, action, pending] = useActionState(run, { status: "idle" });
  return (
    <form action={action} noValidate className="grid max-w-2xl gap-5">
      {state.status === "error" && <Notice tone="attention">{staffCopy.errors[state.code]}</Notice>}
      {children}
      {textarea && (
        <Field label={textarea.label} help={textarea.help} required={textarea.required}>
          {(props) => (
            <Textarea
              {...props}
              name={textarea.name}
              maxLength={textarea.maxLength}
              guardSensitive
              defaultValue={state.status === "error" ? state.body : undefined}
            />
          )}
        </Field>
      )}
      <div>
        <Button type="submit" size="sm" variant={variant} loading={pending} loadingLabel={pendingLabel}>
          {submit}
        </Button>
      </div>
    </form>
  );
}
