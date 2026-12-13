"use client";

import { useActionState } from "react";
import type { ConsentState } from "@/app/(account)/portal/actions";
import { Button } from "@/components/ui/Button";
import { consentPageCopy as c } from "@/copy/portal";
import { Notice } from "./Notice";

type Action = (state: ConsentState, data: FormData) => Promise<ConsentState>;

/** Agree or decline. Two plain buttons with equal weight; declining is never hidden or discouraged. */
export function ConsentForm({ action: answer }: { action: Action }) {
  const [state, action, pending] = useActionState(answer, { status: "idle" });

  if (state.status === "done") {
    return (
      <Notice tone="info" live="status" className="max-w-2xl">
        {c.done[state.answer]}
      </Notice>
    );
  }
  return (
    <form action={action} className="space-y-6">
      {state.status === "failed" && <Notice tone="attention">{c.failed}</Notice>}
      <div className="flex flex-col gap-4 md:flex-row">
        <Button type="submit" name="answer" value="confirmed" variant="secondary" disabled={pending}>
          {c.agree}
        </Button>
        <Button type="submit" name="answer" value="declined" variant="secondary" disabled={pending}>
          {c.decline}
        </Button>
      </div>
      <p className="max-w-(--measure-body) text-[0.875rem] text-silver">{c.declineNote}</p>
    </form>
  );
}
