"use client";

import { useActionState, useState, type ReactNode } from "react";
import {
  addNoteAction,
  assignAction,
  displayNameAction,
  nextStepsAction,
  recordAuthorizationAction,
  requestAuthorizationAction,
  setStatusAction,
} from "@/app/(account)/admin/actions";
import { Checkbox } from "@/components/form/choices";
import { Select, Textarea, TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { caseStatusLabel, portalLimits, settableStatuses } from "@/config/portal";
import { idle, type FormState } from "@/lib/portal/forms";
import { FormFeedback, useFormIds, useResetOnLeave } from "./form-hooks";

type Action = (prev: FormState, form: FormData) => Promise<FormState>;

type CaseFormProps = {
  action: Action;
  reference?: string;
  submit: string;
  busy: string;
  children: (state: FormState, id: (name: string) => string) => ReactNode;
};

/** A small form on a case: hidden reference, what happened, the fields, one button. */
function CaseForm(props: CaseFormProps) {
  const [round, setRound] = useState(0);
  return <CaseFormBody key={round} {...props} onLeft={() => setRound((n) => n + 1)} />;
}

function CaseFormBody({ action, reference, submit, busy, children, onLeft }: CaseFormProps & { onLeft: () => void }) {
  const [state, run, pending] = useActionState(action, idle);
  const id = useFormIds();
  // A note half written stays. An answer to something already done doesn't.
  useResetOnLeave(state.status === "done", onLeft);
  return (
    <form action={run} noValidate className="space-y-5">
      {reference && <input type="hidden" name="reference" value={reference} />}
      <FormFeedback ids={id} state={state} />
      {children(state, id)}
      <Button type="submit" variant="secondary" size="sm" loading={pending} loadingLabel={busy}>
        {submit}
      </Button>
    </form>
  );
}

export function StatusForm({ reference, status }: { reference: string; status: string }) {
  return (
    <CaseForm action={setStatusAction} reference={reference} submit="Change status" busy="Changing">
      {(state, id) => (
        <>
          <Field id={id("status")} label="New status" error={state.errors?.status} required>
            {(p) => (
              <Select
                {...p}
                name="status"
                defaultValue={state.values?.status ?? ""}
                key={`${status}-${state.values?.status}`}
              >
                <option value="">Choose a status</option>
                {settableStatuses
                  .filter((s) => s.value !== status)
                  .map((s) => (
                    <option key={s.value} value={s.value}>
                      {caseStatusLabel[s.value]}
                    </option>
                  ))}
              </Select>
            )}
          </Field>
          <Field id={id("note")} label="Note for the applicant" error={state.errors?.note}>
            {(p) => (
              <Textarea
                {...p}
                name="note"
                guardSensitive
                rows={3}
                maxLength={portalLimits.statusNoteMax}
                className="min-h-24"
                defaultValue={state.values?.note}
              />
            )}
          </Field>
        </>
      )}
    </CaseForm>
  );
}

export function AssignForm({
  reference,
  assignedTo,
  team,
  viewerId,
  canAssignOthers,
}: {
  reference: string;
  assignedTo: string | null;
  team: ReadonlyArray<{ id: string; name: string }>;
  viewerId: string;
  canAssignOthers: boolean;
}) {
  const people = canAssignOthers ? team : team.filter((t) => t.id === viewerId || t.id === assignedTo);
  return (
    <CaseForm action={assignAction} reference={reference} submit="Save" busy="Saving">
      {(state, id) => (
        <Field id={id("assignee")} label="Assigned to">
          {(p) => (
            <Select
              {...p}
              name="assignee"
              defaultValue={state.values?.assignee ?? assignedTo ?? ""}
              key={state.values?.assignee ?? assignedTo ?? "nobody"}
            >
              <option value="">Nobody</option>
              {people.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id === viewerId ? `${t.name} (you)` : t.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
    </CaseForm>
  );
}

export function NextStepsForm({ reference, nextSteps }: { reference: string; nextSteps: string | null }) {
  return (
    <CaseForm action={nextStepsAction} reference={reference} submit="Save next steps" busy="Saving">
      {(state, id) => (
        <Field
          id={id("next")}
          label="Next steps"
          help="The applicant sees this on the case. Leave it empty to show the standard text for the status."
          error={state.errors?.next}
        >
          {(p) => (
            <Textarea
              {...p}
              name="next"
              guardSensitive
              rows={3}
              maxLength={1000}
              className="min-h-24"
              defaultValue={state.values?.next ?? nextSteps ?? ""}
            />
          )}
        </Field>
      )}
    </CaseForm>
  );
}

export function NoteForm({ reference }: { reference: string }) {
  return (
    <CaseForm action={addNoteAction} reference={reference} submit="Add note" busy="Adding">
      {(state, id) => (
        <Field
          id={id("note")}
          label="Internal note"
          help="Only the team sees notes."
          error={state.errors?.note}
          required
        >
          {(p) => (
            <Textarea
              {...p}
              name="note"
              guardSensitive
              rows={3}
              maxLength={portalLimits.noteMax}
              className="min-h-24"
              defaultValue={state.status === "error" ? state.values?.note : ""}
            />
          )}
        </Field>
      )}
    </CaseForm>
  );
}

export function AskMemberForm({ reference }: { reference: string }) {
  return (
    <CaseForm
      action={requestAuthorizationAction}
      reference={reference}
      submit="Email the service member"
      busy="Sending"
    >
      {(state, id) => (
        <Field
          id={id("memberEmail")}
          label="Service member's own email address"
          help="They get a private link to agree or decline. It can't be the applicant's address."
          error={state.errors?.memberEmail}
          required
        >
          {(p) => (
            <TextInput
              {...p}
              type="email"
              name="memberEmail"
              autoComplete="off"
              defaultValue={state.status === "error" ? state.values?.memberEmail : ""}
            />
          )}
        </Field>
      )}
    </CaseForm>
  );
}

export function RecordAuthorizationForm({ reference }: { reference: string }) {
  return (
    <CaseForm action={recordAuthorizationAction} reference={reference} submit="Record authorization" busy="Saving">
      {(state, id) => (
        <>
          <Field
            id={id("basis")}
            label="What did you see?"
            help="For example: signed power of attorney dated 3 March 2026, reviewed on a video call."
            error={state.errors?.basis}
            required
          >
            {(p) => (
              <Textarea
                {...p}
                name="basis"
                guardSensitive
                rows={2}
                maxLength={500}
                className="min-h-20"
                defaultValue={state.values?.basis}
              />
            )}
          </Field>
          <div className="space-y-2">
            <Checkbox name="seen" required>
              I&rsquo;ve seen this in writing.
            </Checkbox>
            {state.errors?.seen && <p className="text-[0.875rem] text-signal">{state.errors.seen}</p>}
          </div>
        </>
      )}
    </CaseForm>
  );
}

export function DisplayNameForm({ name }: { name: string | null }) {
  return (
    <CaseForm action={displayNameAction} submit="Save name" busy="Saving">
      {(state, id) => (
        <Field
          id={id("name")}
          label="Name on your replies"
          help="Applicants see this. Until you set one they see MISSION 20 team."
          error={state.errors?.name}
          required
        >
          {(p) => <TextInput {...p} name="name" maxLength={60} defaultValue={state.values?.name ?? name ?? ""} />}
        </Field>
      )}
    </CaseForm>
  );
}
