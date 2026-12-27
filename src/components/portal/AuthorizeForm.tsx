"use client";

import { useActionState } from "react";
import { answerAuthorizationAction } from "@/app/(account)/portal/authorize-actions";
import { TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { idle } from "@/lib/portal/forms";
import { FormFeedback, useFormIds } from "./form-hooks";

export function AuthorizeForm({ token, state: current }: { token: string; state: "open" | "confirmed" }) {
  const [state, action, pending] = useActionState(answerAuthorizationAction, idle);
  const id = useFormIds();
  return (
    <form action={action} noValidate className="space-y-6">
      {state.status === "error" && <FormFeedback ids={id} state={state} />}
      <input type="hidden" name="token" value={token} />
      {current === "open" ? (
        <>
          <Field
            id={id("name")}
            label="Your full name"
            help="Typing it here is your signature. You only need it to agree."
            error={state.errors?.name}
          >
            {(p) => <TextInput {...p} name="name" autoComplete="name" maxLength={100} />}
          </Field>
          <div className="flex flex-wrap gap-4">
            <Button type="submit" name="answer" value="confirmed" loading={pending} loadingLabel="Saving">
              I agree
            </Button>
            <Button type="submit" name="answer" value="declined" variant="secondary" disabled={pending}>
              I don&rsquo;t agree
            </Button>
          </div>
        </>
      ) : (
        <Button
          type="submit"
          name="answer"
          value="withdrawn"
          variant="secondary"
          loading={pending}
          loadingLabel="Saving"
        >
          Take back my authorization
        </Button>
      )}
    </form>
  );
}
