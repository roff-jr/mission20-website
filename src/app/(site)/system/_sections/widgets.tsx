"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { Button } from "@/components/ui/Button";
import { Opening, type OpeningOrigin } from "@/components/ui/Opening";
import { Field } from "@/components/form/Field";
import { CurrencyInput, Select, Textarea, TextInput } from "@/components/form/controls";
import { Checkbox, ErrorSummary, RadioGroup } from "@/components/form/choices";
import { company } from "@/config/company";
import { breakpoint } from "@/design/tokens";

/** Shows the 4 / 10 / 20-column grid over the whole page. */
export function GridOverlayToggle() {
  const [on, setOn] = useState(false);
  return (
    <>
      <Button variant="secondary" size="sm" aria-pressed={on} onClick={() => setOn((v) => !v)}>
        {on ? "Hide grid overlay" : "Show grid overlay"}
      </Button>
      {on && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-(--z-rail)">
          <div className="page-grid h-full">
            {Array.from({ length: 20 }, (_, i) => (
              <div
                key={i}
                className={`h-full border-x border-gold/25 bg-gold/[0.04] ${i >= 4 ? "max-md:hidden" : ""} ${i >= 10 ? "max-lg:hidden" : ""}`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

/** Replays the opening gesture for one origin. */
export function OpeningDemo({
  origin,
  label,
  children,
}: {
  origin: OpeningOrigin;
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const replay = () => {
    setOpen(false);
    window.setTimeout(() => setOpen(true), 380);
  };
  return (
    <div>
      <div className="relative h-44 border border-hairline bg-ink">
        <Opening open={open} origin={origin} className="h-full">
          {children}
        </Opening>
      </div>
      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="text-[0.875rem] text-silver">{label}</p>
        <Button variant="quiet" onClick={replay}>
          Replay
        </Button>
      </div>
    </div>
  );
}

/** Opens the real menu sheet at any screen width, for review. */
export function MenuDemo(props: Omit<React.ComponentProps<typeof MobileMenu>, "open" | "onClose" | "pathname">) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)} aria-haspopup="dialog">
        Open the menu sheet
      </Button>
      <MobileMenu {...props} open={open} onClose={() => setOpen(false)} pathname="/system" />
    </>
  );
}

/** Which breakpoint the page is being viewed at, live. */
export function BreakpointIndicator() {
  const [name, setName] = useState<string>("…");
  useEffect(() => {
    const steps = [
      { min: breakpoint["2xl"], name: "Large desktop · 20 columns" },
      { min: breakpoint.xl, name: "Desktop · 20 columns" },
      { min: breakpoint.nav, name: "Laptop · 20 columns · full navigation" },
      { min: breakpoint.lg, name: "Small laptop · 20 columns · menu sheet" },
      { min: breakpoint.md, name: "Tablet · 10 columns" },
      { min: 0, name: "Mobile · 4 columns" },
    ];
    const update = () => setName(steps.find((s) => window.innerWidth >= s.min)!.name);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return (
    <p
      className="type-label inline-flex items-center gap-3 border border-hairline-strong px-4 py-3 text-platinum"
      aria-live="polite"
    >
      <span className="size-2 bg-gold" aria-hidden="true" />
      Viewing at: {name}
    </p>
  );
}

/** A complete form showing every control, with real validation behaviour. */
export function FormDemo() {
  const [errors, setErrors] = useState<Array<{ fieldId: string; message: string }>>([]);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (errors.length) document.getElementById("demo-errors")?.focus();
  }, [errors]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Array<{ fieldId: string; message: string }> = [];
    if (!String(data.get("name") ?? "").trim()) next.push({ fieldId: "demo-name", message: "Enter your name" });
    const email = String(data.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.push({ fieldId: "demo-email", message: "Enter an email address, like name@example.com" });
    setErrors(next);
    setSent(next.length === 0);
  };
  const err = (id: string) => errors.find((e) => e.fieldId === id)?.message;

  return (
    <form noValidate onSubmit={submit} className="grid max-w-2xl gap-8">
      <ErrorSummary id="demo-errors" errors={errors} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2">
        <Field id="demo-name" label="Name" required error={err("demo-name")}>
          {(p) => <TextInput {...p} name="name" autoComplete="name" />}
        </Field>
        <Field
          id="demo-email"
          label="Email"
          required
          error={err("demo-email")}
          help="We reply by email. We don't add you to a list."
        >
          {(p) => <TextInput {...p} name="email" type="email" autoComplete="email" />}
        </Field>
      </div>
      <Field label="Phone" help="Only if you'd rather talk. We'll ask before calling.">
        {(p) => <TextInput {...p} name="phone" type="tel" autoComplete="tel" className="md:max-w-xs" />}
      </Field>
      <Field label="Your service background" help="So we can point you to what applies to you.">
        {(p) => (
          <Select {...p} name="background" defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            <option>Active duty</option>
            <option>National Guard</option>
            <option>Reserve</option>
            <option>Veteran (separated)</option>
            <option>Retired from service</option>
            <option>Spouse or family member</option>
            <option>Prefer not to say</option>
          </Select>
        )}
      </Field>
      <RadioGroup
        legend="When do you expect to leave service?"
        name="timeline"
        columns={3}
        defaultValue="1-3"
        options={[
          { value: "lt1", label: "Within a year" },
          { value: "1-3", label: "1–3 years" },
          { value: "3-5", label: "3–5 years" },
          { value: "5+", label: "5+ years" },
          { value: "done", label: "Already left" },
          { value: "unsure", label: "Not sure" },
        ]}
      />
      <Field label="Current savings and investments" help="A rough figure is fine. It stays on your device.">
        {(p) => <CurrencyInput {...p} name="savings" defaultValue={85000} className="md:max-w-xs" />}
      </Field>
      <Field
        label="Message"
        help="Tell us what you'd like to plan. Please don't include Social Security, military ID or account numbers."
      >
        {(p) => (
          <Textarea {...p} name="message" guardSensitive placeholder="Try typing 123-45-6789 to see the warning." />
        )}
      </Field>
      <Checkbox name="consent">You can contact me about this request. Nothing else.</Checkbox>
      <div className="flex flex-wrap items-center gap-6">
        <Button type="submit">Begin the conversation</Button>
        {sent && (
          <p role="status" className="text-[0.9375rem] text-gold">
            Demo only. Nothing was sent.
          </p>
        )}
      </div>
    </form>
  );
}

/** The menu demo shows the same contact details as the real menu. */
export const demoContact = { phone: company.phone, email: company.email };
