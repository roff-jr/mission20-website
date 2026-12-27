"use client";

import { useEffect, useId, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { submitApplicationAction, type SubmitResult } from "@/app/(account)/portal/application-actions";
import { Checkbox, ErrorSummary, RadioGroup } from "@/components/form/choices";
import { Select, Textarea, TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { countries } from "@/config/countries";
import {
  applyingFor,
  assistanceTypes,
  branches,
  portalLimits,
  relationshipChoices,
  retirementDateApplies,
  retirementStatuses,
  serviceStatuses,
  type ApplyingFor,
} from "@/config/portal";
import {
  acknowledgment,
  applyingForSomeoneElse,
  financialNote,
  neverSend,
  situationPrompts,
  uploadCopy,
  uploadErrors,
} from "@/copy/portal";
import type { FieldErrors } from "@/lib/portal/validate";
import { fileInputClasses, phaseText } from "./Documents";
import { useFormIds, useResetOnLeave } from "./form-hooks";
import { Notice } from "./Notice";
import { acceptAttribute, fileProblem, labelFromFile, uploadDocument, type UploadPhase } from "./upload";

type FormProps = {
  profile: { fullName: string; email: string; phone: string; country: string };
  /** Whether file storage is connected. */
  documents: boolean;
};
type Picked = { key: string; file: File; label: string };
type Done = Extract<SubmitResult, { status: "done" }> & { failed: Array<{ label: string; problem: string }> };

/** Applying again after sending one starts a new form. A half-filled one is kept. */
export function ApplicationForm(props: FormProps) {
  const [round, setRound] = useState(0);
  return <Form key={round} {...props} onLeft={() => setRound((n) => n + 1)} />;
}

function Part({
  number,
  title,
  lead,
  children,
}: {
  number: string;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="space-y-7 border-t border-hairline pt-8">
      <div className="space-y-3">
        <h2 id={id} className="flex items-baseline gap-4">
          <span aria-hidden="true" className="type-data text-gold">
            {number}
          </span>
          <span className="type-label text-[0.9375rem] text-platinum">{title}</span>
        </h2>
        {lead && <div className="max-w-(--measure-body) text-silver">{lead}</div>}
      </div>
      {children}
    </section>
  );
}

const Options = ({ from, empty }: { from: ReadonlyArray<{ value: string; label: string }>; empty: string }) => (
  <>
    <option value="">{empty}</option>
    {from.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </>
);

/** The order the form asks in, so the error list reads top to bottom. */
const order = [
  "applying_for",
  "applicant_name",
  "applicant_email",
  "applicant_phone",
  "applicant_country",
  "relationship",
  "member_name",
  "branch",
  "branch_other",
  "member_country",
  "service_status",
  "years_of_service",
  "rank",
  "retirement_status",
  "estimated_retirement",
  "assistance_type",
  "situation",
  "documents",
  "acknowledged",
];

function Form({ profile, documents, onLeft }: FormProps & { onLeft: () => void }) {
  const id = useFormIds();
  const [requestId] = useState(() => crypto.randomUUID());
  const [who, setWho] = useState<ApplyingFor | "">("");
  const [branch, setBranch] = useState("");
  const [retirement, setRetirement] = useState("");
  const [length, setLength] = useState(0);
  const [files, setFiles] = useState<Picked[]>([]);
  const [covered, setCovered] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [pending, start] = useTransition();
  const summary = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLHeadingElement>(null);

  const other = who !== "" && who !== "self";
  const choices = who ? relationshipChoices[who] : undefined;

  useEffect(() => {
    if (message || Object.keys(errors).length) summary.current?.focus();
  }, [errors, message]);
  useEffect(() => {
    if (done) result.current?.focus();
  }, [done]);
  useResetOnLeave(done !== null, onLeft);

  function pick(list: FileList | null) {
    if (!list) return;
    const room = portalLimits.documentsPerApplication - files.length;
    const chosen = Array.from(list);
    const problem = chosen.map(fileProblem).find(Boolean);
    if (problem) return setErrors((e) => ({ ...e, documents: problem }));
    if (chosen.length > room)
      return setErrors((e) => ({
        ...e,
        documents: `You can add ${portalLimits.documentsPerApplication} documents here, and more on the case later.`,
      }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== "documents")));
    setFiles((now) => [
      ...now,
      ...chosen.map((file) => ({ key: crypto.randomUUID(), file, label: labelFromFile(file.name) })),
    ]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    form.delete("files");
    setMessage(null);
    if (files.length) {
      const problem = files.some((f) => !f.label.trim())
        ? "Give each document a short name."
        : covered
          ? null
          : uploadErrors.covered;
      if (problem) return setErrors({ documents: problem });
    }
    setErrors({});
    start(async () => {
      let sent: SubmitResult;
      try {
        sent = await submitApplicationAction(form);
      } catch {
        return setMessage("We couldn't reach the server, so nothing was sent. Your answers are still here. Try again.");
      }
      if (sent.status === "error") {
        setErrors(sent.errors ?? {});
        setMessage(sent.message ?? null);
        return;
      }
      const failed: Done["failed"] = [];
      for (const [i, f] of files.entries()) {
        const name = files.length > 1 ? `Document ${i + 1} of ${files.length}: ` : "";
        const show = (phase: UploadPhase) => setProgress(`${name}${phaseText(phase)}`);
        const problem = await uploadDocument(
          sent.reference,
          { file: f.file, label: f.label.trim(), about: "applicant" },
          show,
        );
        if (problem) failed.push({ label: f.label.trim(), problem });
      }
      setProgress(null);
      setDone({ ...sent, failed });
    });
  }

  if (done) {
    return (
      <div className="space-y-8">
        <div className="border border-hairline border-t-2 border-t-gold bg-forest p-6 shadow-plate md:p-8">
          <p className="type-label text-silver">Case number</p>
          <p className="type-data mt-2 text-[1.75rem] text-platinum">{done.reference}</p>
          <h2 ref={result} tabIndex={-1} className="type-h3 mt-8 focus:outline-none">
            We received your application
          </h2>
          <p className="mt-3 max-w-(--measure-body) text-silver">
            Someone on our team will read it and write to you in your Case Center.
            {done.emailedTo
              ? ` We also emailed your case number to ${done.emailedTo}.`
              : " Keep a note of your case number."}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink href={`/portal/cases/${done.reference}`}>Open your case</ButtonLink>
            <ButtonLink href="/portal" variant="secondary">
              Go to the dashboard
            </ButtonLink>
          </div>
        </div>
        {done.failed.length > 0 && (
          <Notice tone="attention">
            <p>These documents didn&rsquo;t go through. You can add them again on your case.</p>
            <ul className="mt-3 space-y-1.5 text-[0.9375rem] text-silver">
              {done.failed.map((f) => (
                <li key={f.label}>
                  <span className="font-semibold text-platinum">{f.label}.</span> {f.problem}
                </li>
              ))}
            </ul>
          </Notice>
        )}
      </div>
    );
  }

  const listed = order.filter((k) => errors[k]).map((k) => ({ fieldId: id(k), message: errors[k] }));
  const error = (name: string) => errors[name];

  return (
    <form onSubmit={submit} noValidate className="max-w-3xl space-y-10">
      <div ref={summary} tabIndex={-1} className="space-y-4 focus:outline-none">
        {message && <Notice tone="attention">{message}</Notice>}
        {listed.length > 0 && <ErrorSummary errors={listed} />}
      </div>
      <input type="hidden" name="request_id" value={requestId} />

      <div
        id={id("applying_for")}
        tabIndex={-1}
        className="space-y-3"
        onChange={(e) => setWho((e.target as HTMLInputElement).value as ApplyingFor)}
      >
        <RadioGroup legend="Who are you applying for?" name="applying_for" options={applyingFor} required columns={2} />
        {error("applying_for") && <p className="text-[0.875rem] text-signal">{error("applying_for")}</p>}
      </div>

      {who === "" ? (
        <p className="text-silver">Choose one to see the rest of the form.</p>
      ) : (
        <>
          {other && (
            <Notice>
              <p className="font-semibold">{applyingForSomeoneElse.heading}</p>
              <div className="mt-2 space-y-2 text-[0.9375rem] text-silver">
                {applyingForSomeoneElse.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </Notice>
          )}

          <Part number="1" title={other ? "Applicant information" : "Your information"}>
            <div className="grid gap-x-6 gap-y-7 md:grid-cols-2">
              <Field id={id("applicant_name")} label="Full name" error={error("applicant_name")} required>
                {(p) => (
                  <TextInput
                    {...p}
                    name="applicant_name"
                    autoComplete="name"
                    maxLength={100}
                    defaultValue={profile.fullName}
                  />
                )}
              </Field>
              <Field id={id("applicant_email")} label="Email address" error={error("applicant_email")} required>
                {(p) => (
                  <TextInput
                    {...p}
                    type="email"
                    name="applicant_email"
                    autoComplete="email"
                    defaultValue={profile.email}
                  />
                )}
              </Field>
              <Field id={id("applicant_phone")} label="Phone number" error={error("applicant_phone")} required>
                {(p) => (
                  <TextInput {...p} type="tel" name="applicant_phone" autoComplete="tel" defaultValue={profile.phone} />
                )}
              </Field>
              <Field id={id("applicant_country")} label="Country" error={error("applicant_country")} required>
                {(p) => (
                  <Select {...p} name="applicant_country" autoComplete="country" defaultValue={profile.country}>
                    <Options from={countries} empty="Choose a country" />
                  </Select>
                )}
              </Field>
              {other && (
                <Field
                  id={id("relationship")}
                  key={who}
                  label="Relationship to the service member"
                  error={error("relationship")}
                  required
                >
                  {(p) =>
                    choices ? (
                      <Select {...p} name="relationship" defaultValue="">
                        <Options
                          from={choices.map((c) => ({ value: c, label: `I'm applying for my ${c.toLowerCase()}` }))}
                          empty="Choose one"
                        />
                      </Select>
                    ) : (
                      <TextInput
                        {...p}
                        name="relationship"
                        maxLength={60}
                        placeholder={who === "other-family" ? "Sister, grandson, uncle" : "Friend, neighbor, caregiver"}
                      />
                    )
                  }
                </Field>
              )}
            </div>
          </Part>

          <Part
            number="2"
            title="Service member information"
            lead={<p>{other ? "About the person you're applying for." : "About your own service."}</p>}
          >
            <div className="grid gap-x-6 gap-y-7 md:grid-cols-2">
              {other && (
                <Field id={id("member_name")} label="Full legal name" error={error("member_name")} required>
                  {(p) => <TextInput {...p} name="member_name" autoComplete="off" maxLength={100} />}
                </Field>
              )}
              <Field id={id("branch")} label="Military branch" error={error("branch")} required>
                {(p) => (
                  <Select {...p} name="branch" value={branch} onChange={(e) => setBranch(e.target.value)}>
                    <Options from={branches} empty="Choose a branch" />
                  </Select>
                )}
              </Field>
              {branch === "other" && (
                <Field id={id("branch_other")} label="Which force?" error={error("branch_other")} required>
                  {(p) => <TextInput {...p} name="branch_other" maxLength={80} />}
                </Field>
              )}
              <Field id={id("member_country")} label="Country of service" error={error("member_country")} required>
                {(p) => (
                  <Select {...p} name="member_country" defaultValue="US">
                    <Options from={countries} empty="Choose a country" />
                  </Select>
                )}
              </Field>
              <Field id={id("service_status")} label="Current service status" error={error("service_status")} required>
                {(p) => (
                  <Select {...p} name="service_status" defaultValue="">
                    <Options from={serviceStatuses} empty="Choose one" />
                  </Select>
                )}
              </Field>
              <Field
                id={id("years_of_service")}
                label="Years of service"
                help="Whole years. Your best guess is fine."
                error={error("years_of_service")}
                required
              >
                {(p) => (
                  <TextInput {...p} name="years_of_service" inputMode="numeric" maxLength={2} autoComplete="off" />
                )}
              </Field>
              <Field id={id("rank")} label="Current rank" error={error("rank")}>
                {(p) => <TextInput {...p} name="rank" maxLength={60} autoComplete="off" />}
              </Field>
              <Field id={id("retirement_status")} label="Retirement status" error={error("retirement_status")} required>
                {(p) => (
                  <Select
                    {...p}
                    name="retirement_status"
                    value={retirement}
                    onChange={(e) => setRetirement(e.target.value)}
                  >
                    <Options from={retirementStatuses} empty="Choose one" />
                  </Select>
                )}
              </Field>
              {retirementDateApplies.includes(retirement) && (
                <Field
                  id={id("estimated_retirement")}
                  label="Estimated retirement date"
                  error={error("estimated_retirement")}
                >
                  {(p) => <TextInput {...p} type="date" name="estimated_retirement" />}
                </Field>
              )}
            </div>
          </Part>

          <Part number="3" title="Assistance request">
            <Field
              id={id("assistance_type")}
              label="What kind of help are you looking for?"
              help={financialNote}
              error={error("assistance_type")}
              required
            >
              {(p) => (
                <Select {...p} name="assistance_type" defaultValue="">
                  <Options from={assistanceTypes} empty="Choose one" />
                </Select>
              )}
            </Field>
          </Part>

          <Part
            number="4"
            title="Tell us about your situation"
            lead={
              <>
                <p>In your own words. These questions may help you get started:</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5">
                  {situationPrompts.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </>
            }
          >
            <Field id={id("situation")} label="Your situation" help={neverSend} error={error("situation")} required>
              {(p) => (
                <Textarea
                  {...p}
                  name="situation"
                  guardSensitive
                  rows={12}
                  maxLength={portalLimits.situationMax}
                  className="min-h-72"
                  onChange={(e) => setLength(e.target.value.length)}
                />
              )}
            </Field>
            <p className="text-right text-[0.8125rem] text-silver tabular-nums">
              {length.toLocaleString("en-US")} of {portalLimits.situationMax.toLocaleString("en-US")} characters
            </p>

            <div id={id("documents")} tabIndex={-1} className="space-y-5 border border-hairline bg-forest p-5 md:p-6">
              <h3 className="flex items-baseline gap-2 text-[1.0625rem] font-semibold text-platinum">
                Supporting documents
                <span className="text-[0.8125rem] font-normal text-silver">(optional)</span>
              </h3>
              {documents ? (
                <>
                  {other && <p className="text-[0.9375rem] text-silver">{uploadCopy.memberRecord}</p>}
                  <Field id={id("files")} label="Choose files" help={uploadCopy.accepted} error={error("documents")}>
                    {(p) => (
                      <input
                        {...p}
                        type="file"
                        name="files"
                        multiple
                        accept={acceptAttribute}
                        className={fileInputClasses}
                        onChange={(e) => {
                          pick(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    )}
                  </Field>
                  {files.length > 0 && (
                    <>
                      <ul className="space-y-4">
                        {files.map((f, i) => (
                          <li key={f.key} className="flex items-end gap-3">
                            <Field
                              id={`file-${f.key}`}
                              label={`Name of document ${i + 1}`}
                              required
                              className="min-w-0 flex-1"
                            >
                              {(p) => (
                                <TextInput
                                  {...p}
                                  value={f.label}
                                  maxLength={portalLimits.documentLabelMax}
                                  onChange={(e) =>
                                    setFiles((now) =>
                                      now.map((x) => (x.key === f.key ? { ...x, label: e.target.value } : x)),
                                    )
                                  }
                                />
                              )}
                            </Field>
                            <button
                              type="button"
                              aria-label={`Take out document ${i + 1}`}
                              onClick={() => setFiles((now) => now.filter((x) => x.key !== f.key))}
                              className="inline-flex size-13 shrink-0 items-center justify-center rounded-control border border-hairline-strong text-silver hover:border-hairline-emphasis hover:text-platinum"
                            >
                              <Icon name="close" size={20} />
                            </button>
                          </li>
                        ))}
                      </ul>
                      <div onChange={(e) => setCovered((e.target as HTMLInputElement).checked)}>
                        <Checkbox name="covered">{uploadCopy.covered}</Checkbox>
                      </div>
                    </>
                  )}
                  <p className="text-[0.875rem] text-silver">{uploadCopy.privacy}</p>
                </>
              ) : (
                <p className="text-silver">{uploadCopy.notConnected}</p>
              )}
            </div>
          </Part>

          <div className="space-y-6 border-t border-hairline pt-8">
            <div id={id("acknowledged")} tabIndex={-1} className="space-y-2">
              <Checkbox name="acknowledged" required>
                {other ? acknowledgment.other : acknowledgment.self}
              </Checkbox>
              {error("acknowledged") && <p className="text-[0.875rem] text-signal">{error("acknowledged")}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button type="submit" loading={pending} loadingLabel="Sending">
                Submit application
              </Button>
              <p role="status" className="text-[0.9375rem] text-silver">
                {progress}
              </p>
            </div>
          </div>
        </>
      )}
    </form>
  );
}
