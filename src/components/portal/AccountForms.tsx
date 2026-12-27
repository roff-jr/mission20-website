"use client";

import { useActionState } from "react";
import {
  changePasswordAction,
  confirmEmailAction,
  forgotPasswordAction,
  registerAction,
  resetPasswordAction,
  signInAction,
  updateProfileAction,
} from "@/app/(account)/portal/account-actions";
import { Checkbox } from "@/components/form/choices";
import { Select, TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { countries } from "@/config/countries";
import { portalLimits } from "@/config/portal";
import { idle } from "@/lib/portal/forms";
import { FormFeedback, useFormIds } from "./form-hooks";
import { Notice } from "./Notice";
import { PasswordInput } from "./PasswordInput";
import { TextA } from "./ui";

const passwordHelp = `At least ${portalLimits.passwordMin} characters. A few unrelated words make a strong one.`;

/** Previews without the email keys can only reach people on the project's team. */
function TeamOnlyNotice() {
  return (
    <Notice>
      Email isn&rsquo;t fully set up on this preview. Links only reach the people who manage this project, so a visitor
      can&rsquo;t finish opening an account yet.
    </Notice>
  );
}

export function RegisterForm({ teamOnly }: { teamOnly: boolean }) {
  const [state, action, pending] = useActionState(registerAction, idle);
  const id = useFormIds();
  if (state.status === "done") {
    return (
      <div className="space-y-5" role="status">
        <h2 className="type-h3">Check your email</h2>
        <p className="text-silver">
          We sent a message to <span className="break-all text-platinum">{state.values?.email}</span>. Open the link in
          it and press Confirm, then sign in.
        </p>
        <p className="text-silver">
          Nothing there after a few minutes? Look in your spam folder, check the address for typos, then{" "}
          <a href="/portal/register" className="text-platinum underline underline-offset-4">
            try again
          </a>
          .
        </p>
        {teamOnly && <TeamOnlyNotice />}
      </div>
    );
  }
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-6">
      {teamOnly && <TeamOnlyNotice />}
      <FormFeedback ids={id} state={state} />
      <Field id={id("fullName")} label="Full name" error={e.fullName} required>
        {(p) => (
          <TextInput
            {...p}
            name="fullName"
            autoComplete="name"
            maxLength={portalLimits.nameMax}
            defaultValue={state.values?.fullName}
          />
        )}
      </Field>
      <Field id={id("email")} label="Email address" error={e.email} required>
        {(p) => <TextInput {...p} type="email" name="email" autoComplete="email" defaultValue={state.values?.email} />}
      </Field>
      <Field id={id("password")} label="Password" help={passwordHelp} error={e.password} required>
        {(p) => <PasswordInput {...p} name="password" autoComplete="new-password" />}
      </Field>
      <div id={id("agree")} className="space-y-2">
        <Checkbox name="agree" required>
          I&rsquo;ve read the <TextA href="/legal/terms">terms of use</TextA> and the{" "}
          <TextA href="/legal/privacy">privacy notice</TextA>.
        </Checkbox>
        {e.agree && <p className="text-[0.875rem] text-signal">{e.agree}</p>}
      </div>
      <Button type="submit" fullWidth loading={pending} loadingLabel="Opening your account">
        Create account
      </Button>
      <p className="text-[0.9375rem] text-silver">
        Already have an account? <TextA href="/portal/sign-in">Sign in</TextA>
      </p>
    </form>
  );
}

export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(signInAction, idle);
  const id = useFormIds();
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-6">
      {state.status === "idle" && notice && <Notice live="status">{notice}</Notice>}
      {state.status === "done" ? (
        <Notice live="status">We sent a new link. Open it, press Confirm, then sign in here.</Notice>
      ) : (
        <FormFeedback ids={id} state={state}>
          {state.offer === "resend" && (
            <p className="mt-3 text-[0.9375rem] text-silver">
              Type your password again and press &ldquo;Send a new link&rdquo;.
            </p>
          )}
        </FormFeedback>
      )}
      {next && <input type="hidden" name="next" value={next} />}
      <Field id={id("email")} label="Email address" error={e.email} required>
        {(p) => (
          <TextInput {...p} type="email" name="email" autoComplete="username" defaultValue={state.values?.email} />
        )}
      </Field>
      <Field id={id("password")} label="Password" error={e.password} required>
        {(p) => <PasswordInput {...p} name="password" autoComplete="current-password" />}
      </Field>
      <Button type="submit" fullWidth loading={pending} loadingLabel="Signing in">
        Sign in
      </Button>
      {state.offer === "resend" && (
        <Button type="submit" name="intent" value="resend" variant="secondary" fullWidth disabled={pending}>
          Send a new link
        </Button>
      )}
      <p className="flex flex-wrap justify-between gap-x-6 gap-y-3 text-[0.9375rem] text-silver">
        <TextA href="/portal/forgot-password">Forgot your password?</TextA>
        <span>
          New here? <TextA href="/portal/register">Create an account</TextA>
        </span>
      </p>
    </form>
  );
}

export function ConfirmEmailForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(confirmEmailAction, idle);
  const id = useFormIds();
  return (
    <form action={action} className="space-y-6">
      <FormFeedback ids={id} state={state} />
      <input type="hidden" name="token" value={token} />
      {state.status !== "error" && (
        <Button type="submit" fullWidth loading={pending} loadingLabel="Confirming">
          Confirm my email
        </Button>
      )}
      <p className="text-[0.9375rem] text-silver">
        <TextA href="/portal/sign-in">Go to sign in</TextA>
      </p>
    </form>
  );
}

export function ForgotPasswordForm({ teamOnly }: { teamOnly: boolean }) {
  const [state, action, pending] = useActionState(forgotPasswordAction, idle);
  const id = useFormIds();
  if (state.status === "done") {
    return (
      <div className="space-y-5" role="status">
        <h2 className="type-h3">Check your email</h2>
        <p className="text-silver">
          If there&rsquo;s an account for <span className="break-all text-platinum">{state.values?.email}</span>, a link
          to set a new password is on its way to it.
        </p>
        {teamOnly && <TeamOnlyNotice />}
        <TextA href="/portal/sign-in">Back to sign in</TextA>
      </div>
    );
  }
  return (
    <form action={action} noValidate className="space-y-6">
      {teamOnly && <TeamOnlyNotice />}
      <FormFeedback ids={id} state={state} />
      <Field id={id("email")} label="Email address" error={state.errors?.email} required>
        {(p) => (
          <TextInput {...p} type="email" name="email" autoComplete="username" defaultValue={state.values?.email} />
        )}
      </Field>
      <Button type="submit" fullWidth loading={pending} loadingLabel="Sending">
        Email me a link
      </Button>
      <p className="text-[0.9375rem]">
        <TextA href="/portal/sign-in">Back to sign in</TextA>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token, code }: { token?: string; code?: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, idle);
  const id = useFormIds();
  return (
    <form action={action} noValidate className="space-y-6">
      <FormFeedback ids={id} state={state} />
      {token && <input type="hidden" name="token" value={token} />}
      {code && <input type="hidden" name="code" value={code} />}
      <Field id={id("password")} label="New password" help={passwordHelp} error={state.errors?.password} required>
        {(p) => <PasswordInput {...p} name="password" autoComplete="new-password" />}
      </Field>
      <Button type="submit" fullWidth loading={pending} loadingLabel="Saving">
        Save new password
      </Button>
      <p className="text-[0.9375rem]">
        <TextA href="/portal/forgot-password">Ask for a new link</TextA>
      </p>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, idle);
  const id = useFormIds();
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="max-w-xl space-y-6">
      <FormFeedback ids={id} state={state} />
      <Field id={id("current")} label="Current password" error={e.current} required>
        {(p) => <PasswordInput {...p} name="current" autoComplete="current-password" />}
      </Field>
      <Field id={id("password")} label="New password" help={passwordHelp} error={e.password} required>
        {(p) => <PasswordInput {...p} name="password" autoComplete="new-password" />}
      </Field>
      <Button type="submit" variant="secondary" loading={pending} loadingLabel="Changing">
        Change password
      </Button>
    </form>
  );
}

export function ProfileForm({
  fullName,
  phone,
  country,
}: {
  fullName: string | null;
  phone: string | null;
  country: string | null;
}) {
  const [state, action, pending] = useActionState(updateProfileAction, idle);
  const id = useFormIds();
  const v = state.values ?? { fullName: fullName ?? "", phone: phone ?? "", country: country ?? "" };
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="max-w-xl space-y-6">
      <FormFeedback ids={id} state={state} />
      <Field id={id("fullName")} label="Full name" error={e.fullName} required>
        {(p) => (
          <TextInput
            {...p}
            name="fullName"
            autoComplete="name"
            maxLength={portalLimits.nameMax}
            defaultValue={v.fullName}
          />
        )}
      </Field>
      <Field id={id("phone")} label="Phone number" error={e.phone}>
        {(p) => <TextInput {...p} type="tel" name="phone" autoComplete="tel" defaultValue={v.phone} />}
      </Field>
      <Field id={id("country")} label="Country" error={e.country}>
        {(p) => (
          <Select {...p} name="country" autoComplete="country" defaultValue={v.country} key={v.country}>
            <option value="">Choose a country</option>
            {countries.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Button type="submit" variant="secondary" loading={pending} loadingLabel="Saving">
        Save changes
      </Button>
    </form>
  );
}
