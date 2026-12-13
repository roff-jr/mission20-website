"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitContact, type ContactState } from "@/app/(site)/contact/actions";
import { Checkbox, ErrorSummary, RadioGroup } from "@/components/form/choices";
import { Select, Textarea, TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { contactCopy } from "@/copy/pages";
import type { ContactField } from "@/lib/contact/schema";

const f = contactCopy.form;
const ids: Record<ContactField, string> = {
  name: "contact-name",
  email: "contact-email",
  phone: "contact-phone",
  background: "contact-background",
  message: "contact-message",
  consent: "contact-consent",
};

/**
 * The contact form. Works before JavaScript loads (a server action); with it,
 * errors are summarised at the top and focus moves there. It asks for nothing
 * beyond what a reply needs.
 */
export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, { status: "idle" });
  // Stamped in the browser (a static page has no render time): lets the server spot instant, scripted sends.
  const stamp = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (stamp.current && !stamp.current.value) stamp.current.value = String(Date.now());
  }, []);
  const summary = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "invalid") document.getElementById("error-summary")?.focus();
    if (state.status === "sent") done.current?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <div
        ref={done}
        tabIndex={-1}
        role="status"
        className="max-w-(--measure-body) border-t-2 border-t-gold pt-6 focus:outline-none"
      >
        <h2 className="type-h3">{contactCopy.success.heading}</h2>
        <p className="mt-4 text-silver">{contactCopy.success.body}</p>
      </div>
    );
  }

  const errors = state.status === "invalid" ? state.errors : {};
  const v = "values" in state ? state.values : undefined;
  const message = (field: ContactField) => {
    const kind = errors[field];
    if (!kind) return undefined;
    return kind === "sensitive" ? contactCopy.errors.sensitive : contactCopy.errors[field];
  };
  const summaryItems = (Object.keys(ids) as ContactField[])
    .filter((k) => errors[k])
    .map((k) => ({ fieldId: ids[k], message: message(k)! }));
  const notice =
    state.status === "unavailable"
      ? contactCopy.unavailable
      : state.status === "failed"
        ? contactCopy.failed
        : state.status === "limited"
          ? contactCopy.limited
          : null;

  return (
    <form action={action} noValidate className="grid max-w-2xl gap-8">
      <div ref={summary}>
        <ErrorSummary errors={summaryItems} />
      </div>
      {notice && (
        <p role="alert" className="border border-hairline border-t-2 border-t-amber bg-forest px-5 py-4 text-platinum">
          {notice}
        </p>
      )}
      <input ref={stamp} type="hidden" name="renderedAt" defaultValue="" />
      {/* Left empty by people; filled by bots. Hidden from everyone else. */}
      <div aria-hidden="true" className="visually-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Field id={ids.name} label={f.name} error={message("name")} required>
        {(props) => <TextInput {...props} name="name" autoComplete="name" maxLength={100} defaultValue={v?.name} />}
      </Field>
      <Field id={ids.email} label={f.email} help={f.emailHelp} error={message("email")} required>
        {(props) => (
          <TextInput
            {...props}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={200}
            defaultValue={v?.email}
          />
        )}
      </Field>
      <Field id={ids.phone} label={f.phone} help={f.phoneHelp} error={message("phone")}>
        {(props) => (
          <TextInput
            {...props}
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            className="max-w-72"
            defaultValue={v?.phone}
          />
        )}
      </Field>
      <div id={ids.background} tabIndex={-1}>
        <RadioGroup
          legend={f.background}
          name="background"
          options={f.backgroundOptions}
          columns={3}
          required
          defaultValue={v?.background}
        />
        {errors.background && <p className="mt-2 text-[0.875rem] text-signal">{message("background")}</p>}
      </div>
      <Field label={f.timeline}>
        {(props) => (
          <Select {...props} name="timeline" defaultValue={v?.timeline ?? ""}>
            {f.timelineOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field id={ids.message} label={f.message} help={f.messageHelp} error={message("message")} required>
        {(props) => <Textarea {...props} name="message" maxLength={2000} guardSensitive defaultValue={v?.message} />}
      </Field>
      <div id={ids.consent} tabIndex={-1}>
        <Checkbox name="consent" required defaultChecked={v?.consent === "on"}>
          {f.consent}
        </Checkbox>
        {errors.consent && <p className="mt-2 text-[0.875rem] text-signal">{message("consent")}</p>}
      </div>
      <div>
        <Button type="submit" loading={pending} loadingLabel={f.sending}>
          {f.submit}
        </Button>
      </div>
    </form>
  );
}
