"use client";

import { useActionState } from "react";
import type { WithdrawState } from "@/app/(account)/portal/actions";
import { Checkbox } from "@/components/form/choices";
import { Button } from "@/components/ui/Button";
import { caseCopy } from "@/copy/portal";
import { Notice } from "./Notice";

type Action = (state: WithdrawState, data: FormData) => Promise<WithdrawState>;

const c = caseCopy.withdraw;

/**
 * For the service member only. A tick and a button, so withdrawing takes a
 * deliberate step but never more than one screen. On success the action
 * redirects to the request list, because the request is no longer theirs.
 */
export function WithdrawForm({ action: withdraw }: { action: Action }) {
  const [state, action, pending] = useActionState(withdraw, { status: "idle" });
  return (
    <form action={action} className="space-y-6">
      {state.status === "error" && (
        <Notice tone="attention" live="status">
          {c.errors[state.code]}
        </Notice>
      )}
      <Checkbox name="confirm">{c.confirm}</Checkbox>
      <Button type="submit" variant="secondary" loading={pending} loadingLabel={c.submitting}>
        {c.submit}
      </Button>
    </form>
  );
}
