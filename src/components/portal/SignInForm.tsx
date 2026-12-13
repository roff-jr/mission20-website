"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { signInAction, type SignInState } from "@/app/(account)/portal/sign-in/actions";
import { TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { signInCopy as c } from "@/copy/portal";
import { Notice } from "./Notice";

/**
 * Email, then a one-time code. Works before JavaScript loads (Server
 * Actions); afterwards, focus follows each step so screen reader users hear
 * where they are.
 */
export function SignInForm() {
  const params = useSearchParams();
  const initial: SignInState = { step: "email", next: params.get("next") ?? undefined };
  const [state, action, pending] = useActionState(signInAction, initial);
  const linkFailed = params.get("error") === "link";
  const codeHeading = useRef<HTMLHeadingElement>(null);
  const emailField = useRef<HTMLInputElement>(null);
  const codeField = useRef<HTMLInputElement>(null);
  const settled = useRef(false);

  useEffect(() => {
    // Leave focus alone on the first render; move it after each answer.
    if (!settled.current) {
      settled.current = true;
      return;
    }
    if (state.step === "code" && !state.error) codeHeading.current?.focus();
    else if (state.step === "code") codeField.current?.focus();
    else emailField.current?.focus();
  }, [state]);

  const hidden = (
    <>
      {state.next && <input type="hidden" name="next" value={state.next} />}
      {/* Left empty by people; filled in by bots. Hidden from everyone else. */}
      <div aria-hidden="true" className="visually-hidden">
        <label htmlFor="signin-website">Website</label>
        <input id="signin-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
    </>
  );

  if (state.step === "code") {
    const codeError =
      state.error === "code" ? c.errors.code : state.error === "wrongCode" ? c.errors.wrongCode : undefined;
    const notice = state.error === "tooSoon" ? c.errors.tooSoon : state.error === "failed" ? c.errors.failed : null;
    return (
      <div className="max-w-xl space-y-8">
        <div>
          <h2 ref={codeHeading} tabIndex={-1} className="type-h3 focus:outline-none">
            {c.codeHeading}
          </h2>
          <p className="mt-4 text-silver" role="status">
            {c.codeSent(state.email)}
          </p>
        </div>
        {notice && <Notice tone="attention">{notice}</Notice>}
        <form action={action} noValidate className="grid gap-6">
          {hidden}
          <input type="hidden" name="intent" value="verify" />
          <input type="hidden" name="email" value={state.email} />
          <Field id="signin-code" label={c.codeLabel} help={c.codeHelp} error={codeError} required>
            {(props) => (
              <TextInput
                {...props}
                ref={codeField}
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={10}
                className="max-w-56 font-mono tracking-[0.3em] tabular-nums"
              />
            )}
          </Field>
          <div>
            <Button type="submit" loading={pending} loadingLabel={c.verifying}>
              {c.verify}
            </Button>
          </div>
        </form>
        <div className="flex flex-wrap gap-x-8 gap-y-3 border-t border-hairline pt-6">
          <form action={action}>
            {hidden}
            <input type="hidden" name="intent" value="resend" />
            <input type="hidden" name="email" value={state.email} />
            <Button type="submit" variant="quiet" disabled={pending}>
              {c.resend}
            </Button>
          </form>
          <form action={action}>
            {state.next && <input type="hidden" name="next" value={state.next} />}
            <input type="hidden" name="intent" value="restart" />
            <Button type="submit" variant="quiet" disabled={pending}>
              {c.differentEmail}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  const emailError = state.error === "email" ? c.errors.email : undefined;
  const notice =
    state.error === "tooSoon"
      ? c.errors.tooSoon
      : state.error === "failed"
        ? c.errors.failed
        : linkFailed && !state.error
          ? c.errors.link
          : null;

  return (
    <form action={action} noValidate className="grid max-w-xl gap-6">
      {notice && <Notice tone="attention">{notice}</Notice>}
      {hidden}
      <input type="hidden" name="intent" value="request" />
      <Field id="signin-email" label={c.emailLabel} help={c.emailHelp} error={emailError} required>
        {(props) => (
          <TextInput
            {...props}
            ref={emailField}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={200}
            defaultValue={state.email}
          />
        )}
      </Field>
      <div>
        <Button type="submit" loading={pending} loadingLabel={c.sending}>
          {c.send}
        </Button>
      </div>
    </form>
  );
}
