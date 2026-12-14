"use client";

import { useActionState, useEffect, useState } from "react";
import { openCaseAction, type IntakeState } from "@/app/(account)/portal/actions";
import { Checkbox, ErrorSummary, RadioGroup } from "@/components/form/choices";
import { Select, Textarea, TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { familySources } from "@/config/family";
import {
  branches,
  caseCategories,
  caseLimits,
  consentNeeded,
  relationships,
  type CaseCategory,
  type Relationship,
} from "@/config/family-cases";
import { routes } from "@/config/routes";
import { intakeCopy as c } from "@/copy/portal";
import type { IntakeField, IntakeProblem } from "@/lib/family/intake";
import { Notice } from "./Notice";

const ids: Record<IntakeField, string> = {
  scam: "intake-scam",
  name: "intake-name",
  relationship: "intake-relationship",
  category: "intake-category",
  branch: "intake-branch",
  summary: "intake-summary",
  memberEmail: "intake-member-email",
  acks: "intake-acks",
};

function message(field: IntakeField, problem: IntakeProblem | undefined): string | undefined {
  if (!problem) return undefined;
  if (problem === "sensitive") return c.errors.sensitive;
  if (problem === "isYours") return c.errors.memberEmailIsYours;
  return c.errors[field];
}

/**
 * The family assistance request. The scam question comes first: a "yes"
 * hides the rest of the form behind a warning until the person says they've
 * read it. Everything still works without JavaScript; the server applies
 * the same rules and shows the warning itself.
 */
export function IntakeForm() {
  const [state, action, pending] = useActionState<IntakeState, FormData>(openCaseAction, { status: "idle" });
  const v = "values" in state ? state.values : undefined;
  const errors = state.status === "invalid" ? state.errors : {};

  const [scam, setScam] = useState(v?.scam ?? "");
  const [scamAck, setScamAck] = useState(v?.scamAck === "on");
  const [relationship, setRelationship] = useState(v?.relationship ?? "");
  const [category, setCategory] = useState(v?.category ?? "");

  // React resets the form after an action; bring our mirrors back in step
  // with what the server returned (adjusting state during render, not in an effect).
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (v) {
      setScam(v.scam);
      setScamAck(v.scamAck === "on");
      setRelationship(v.relationship);
      setCategory(v.category);
    }
  }

  useEffect(() => {
    if (state.status === "invalid") document.getElementById("error-summary")?.focus();
  }, [state]);

  const stopped = scam === "yes" && !scamAck;
  const needsConsent =
    !!relationship && !!category && consentNeeded(relationship as Relationship, category as CaseCategory);

  const summaryItems = (Object.keys(ids) as IntakeField[])
    .filter((k) => errors[k])
    .map((k) => ({ fieldId: ids[k], message: message(k, errors[k])! }));
  const notice =
    state.status === "tooMany"
      ? c.errors.tooMany
      : state.status === "failed" || state.status === "unavailable"
        ? c.errors.failed
        : null;

  return (
    <form action={action} noValidate className="grid max-w-2xl gap-12">
      <ErrorSummary errors={summaryItems} />
      {notice && <Notice tone="attention">{notice}</Notice>}

      <div id={ids.scam} tabIndex={-1} onChange={(e) => setScam((e.target as HTMLInputElement).value)}>
        <RadioGroup
          legend={c.scam.legend}
          name="scam"
          required
          defaultValue={v?.scam}
          options={[
            { value: "no", label: c.scam.no },
            { value: "yes", label: c.scam.yes },
          ]}
        />
        {errors.scam && !stopped && <p className="mt-2 text-[0.875rem] text-signal">{c.errors.scam}</p>}
      </div>

      {scam === "yes" && (
        <Notice tone="stop" live="status" className="space-y-4">
          <h2 className="font-semibold">{c.scam.stopHeading}</h2>
          <p className="text-silver">{c.scam.stopBody}</p>
          <p className="text-silver">{c.scam.report}</p>
          <ul className="space-y-2">
            <li>
              <TextLink href={familySources.reportFraud.url} external>
                {familySources.reportFraud.publisher}: {familySources.reportFraud.name}
              </TextLink>
            </li>
            <li>
              <TextLink href={familySources.ic3.url} external>
                {familySources.ic3.name}
              </TextLink>
            </li>
            <li>
              <TextLink href={routes.familyScams.path}>{c.scam.learn}</TextLink>
            </li>
          </ul>
          <div
            className="border-t border-hairline pt-4"
            onChange={(e) => setScamAck((e.target as HTMLInputElement).checked)}
          >
            <Checkbox name="scamAck" defaultChecked={scamAck}>
              {c.scam.carryOn}
            </Checkbox>
            <p className="mt-2 pl-8 text-[0.875rem] text-silver">{c.scam.carryOnNote}</p>
          </div>
        </Notice>
      )}

      <div hidden={stopped} className="grid gap-12">
        <fieldset className="grid gap-8">
          <legend className="type-h3 mb-6">{c.aboutHeading}</legend>
          <Field id={ids.name} label={c.name} help={c.nameHelp} error={message("name", errors.name)} required>
            {(props) => (
              <TextInput
                {...props}
                name="name"
                autoComplete="given-name"
                maxLength={caseLimits.nameMax}
                defaultValue={v?.name}
              />
            )}
          </Field>
          <div
            id={ids.relationship}
            tabIndex={-1}
            onChange={(e) => setRelationship((e.target as HTMLInputElement).value)}
          >
            <RadioGroup
              legend={c.relationship}
              name="relationship"
              required
              columns={2}
              defaultValue={v?.relationship}
              options={relationships.map((r) => ({ value: r.slug, label: r.label }))}
            />
            {errors.relationship && <p className="mt-2 text-[0.875rem] text-signal">{c.errors.relationship}</p>}
          </div>
        </fieldset>

        <fieldset className="grid gap-8">
          <legend className="type-h3 mb-6">{c.needHeading}</legend>
          <div id={ids.category} tabIndex={-1} onChange={(e) => setCategory((e.target as HTMLInputElement).value)}>
            <RadioGroup
              legend={c.category}
              name="category"
              required
              columns={2}
              defaultValue={v?.category}
              options={caseCategories.map((x) => ({ value: x.slug, label: x.label }))}
            />
            {errors.category && <p className="mt-2 text-[0.875rem] text-signal">{c.errors.category}</p>}
          </div>
          <Field id={ids.branch} label={c.branch} help={c.branchHelp} error={message("branch", errors.branch)} required>
            {(props) => (
              <Select {...props} name="branch" defaultValue={v?.branch ?? ""} width="max-w-sm">
                <option value="" disabled>
                  Choose a branch
                </option>
                {branches.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field
            id={ids.summary}
            label={c.summary}
            help={c.summaryHelp}
            error={message("summary", errors.summary)}
            required
          >
            {(props) => (
              <Textarea
                {...props}
                name="summary"
                maxLength={caseLimits.summaryMax}
                minLength={caseLimits.summaryMin}
                guardSensitive
                defaultValue={v?.summary}
              />
            )}
          </Field>
        </fieldset>

        {needsConsent && (
          <fieldset className="grid gap-6">
            <legend className="type-h3 mb-6">{c.consentHeading}</legend>
            <p className="max-w-(--measure-body) text-silver">{c.consentBody}</p>
            <Field
              id={ids.memberEmail}
              label={c.memberEmail}
              help={c.memberEmailHelp}
              error={message("memberEmail", errors.memberEmail)}
              required
            >
              {(props) => (
                <TextInput
                  {...props}
                  name="memberEmail"
                  type="email"
                  autoComplete="off"
                  maxLength={200}
                  defaultValue={v?.memberEmail}
                />
              )}
            </Field>
          </fieldset>
        )}

        <fieldset id={ids.acks} tabIndex={-1} className="grid gap-4">
          <legend className="type-h3 mb-6">{c.ackHeading}</legend>
          <Checkbox name="ackNotOfficial" required defaultChecked={v?.ackNotOfficial === "on"}>
            {c.acks.notOfficial}
          </Checkbox>
          <Checkbox name="ackNotLegal" required defaultChecked={v?.ackNotLegal === "on"}>
            {c.acks.notLegal}
          </Checkbox>
          <Checkbox name="ackNoIdentifiers" required defaultChecked={v?.ackNoIdentifiers === "on"}>
            {c.acks.noIdentifiers}
          </Checkbox>
          {errors.acks && <p className="text-[0.875rem] text-signal">{c.errors.acks}</p>}
        </fieldset>

        <div className="space-y-6">
          <p id="intake-submit-note" className="max-w-(--measure-body) text-[0.9375rem] text-silver">
            {c.submitNote}
          </p>
          <Button type="submit" loading={pending} loadingLabel={c.sending} aria-describedby="intake-submit-note">
            {c.submit}
          </Button>
        </div>
      </div>
    </form>
  );
}
