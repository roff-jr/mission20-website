"use client";

import { useActionState, useEffect, useRef } from "react";
import type { MessageState } from "@/app/(account)/portal/actions";
import { Textarea } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { caseLimits } from "@/config/family-cases";
import { caseCopy as c } from "@/copy/portal";
import { Notice } from "./Notice";

type Action = (state: MessageState, data: FormData) => Promise<MessageState>;

/** Write to MISSION 20 about a case. The page refreshes with the new message after it's sent. */
export function MessageForm({
  action: send,
  label = c.messageLabel,
  help = c.messageHelp,
  submit = c.send,
  id = "message-body",
}: {
  action: Action;
  label?: string;
  help?: string;
  submit?: string;
  id?: string;
}) {
  const [state, action, pending] = useActionState(send, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.status === "sent") form.current?.reset();
  }, [state]);

  const error =
    state.status === "invalid" ? c.errors.body : state.status === "sensitive" ? c.errors.sensitive : undefined;
  const notice =
    state.status === "closed"
      ? c.errors.closed
      : state.status === "tooMany"
        ? c.errors.tooMany
        : state.status === "failed"
          ? c.errors.failed
          : null;

  return (
    <form ref={form} action={action} noValidate className="grid max-w-2xl gap-6">
      {notice && <Notice tone="attention">{notice}</Notice>}
      <Field id={id} label={label} help={help} error={error} required>
        {(props) => (
          <Textarea
            {...props}
            name="body"
            maxLength={caseLimits.messageMax}
            guardSensitive
            defaultValue={"body" in state ? state.body : undefined}
          />
        )}
      </Field>
      <div>
        <Button type="submit" variant="secondary" loading={pending} loadingLabel={c.sending}>
          {submit}
        </Button>
      </div>
    </form>
  );
}
