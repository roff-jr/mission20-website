"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { deleteDocumentAction, removeDocumentAction } from "@/app/(account)/document-actions";
import { Checkbox, RadioGroup } from "@/components/form/choices";
import { TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { portalLimits, type DocumentRejectReason } from "@/config/portal";
import { rejectReasons, uploadCopy, uploadErrors } from "@/copy/portal";
import type { DocumentRow } from "@/lib/portal/data";
import { useFormIds } from "./form-hooks";
import { LocalTime } from "./LocalTime";
import { Notice } from "./Notice";
import { acceptAttribute, fileProblem, labelFromFile, uploadDocument, type UploadPhase } from "./upload";

export const fileInputClasses =
  "block w-full text-[0.9375rem] text-platinum file:mr-4 file:min-h-11 file:cursor-pointer file:rounded-control file:border file:border-hairline-strong file:bg-forest file:px-4 file:font-semibold file:text-platinum hover:file:border-hairline-emphasis focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function phaseText(phase: UploadPhase): string {
  return phase.step === "checking" ? "Checking the file" : `Uploading, ${phase.percent}%`;
}

/** Adds one document to a case. */
export function DocumentUpload({
  reference,
  forSomeoneElse,
  memberRecordsAllowed,
}: {
  reference: string;
  forSomeoneElse: boolean;
  /** The service member agreed, so their own papers may be added. */
  memberRecordsAllowed: boolean;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const id = useFormIds();
  const [label, setLabel] = useState("");
  const [phase, setPhase] = useState<UploadPhase | null>(null);
  const [errors, setErrors] = useState<{ file?: string; label?: string; covered?: string; form?: string }>({});
  const [added, setAdded] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase) return;
    const data = new FormData(event.currentTarget);
    const file = data.get("file");
    const chosen = file instanceof File && file.name ? file : null;
    // A file picked before the page finished loading didn't fill in its name.
    const name = label.trim() || (chosen ? labelFromFile(chosen.name) : "");
    const next = {
      file: chosen ? (fileProblem(chosen) ?? undefined) : uploadErrors.file,
      label: name || !chosen ? undefined : uploadErrors.label,
      covered: data.get("covered") === "on" ? undefined : uploadErrors.covered,
    };
    setAdded(null);
    setErrors(next);
    if (!chosen || next.file || next.label || next.covered) return;

    setPhase({ step: "uploading", percent: 0 });
    const about = data.get("about") === "service-member" ? "service-member" : "applicant";
    const problem = await uploadDocument(reference, { file: chosen, label: name, about }, setPhase);
    setPhase(null);
    if (problem) setErrors({ form: problem });
    else {
      setAdded(`${name} is on the case.`);
      setLabel("");
      form.current?.reset();
    }
    router.refresh();
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-6 border border-hairline bg-forest p-5 md:p-6">
      <h3 className="text-[1.0625rem] font-semibold text-platinum">Add a document</h3>
      {forSomeoneElse && !memberRecordsAllowed && <Notice>{uploadCopy.memberRecord}</Notice>}
      {errors.form && <Notice tone="attention">{errors.form}</Notice>}
      <Field id={id("file")} label="File" help={uploadCopy.accepted} error={errors.file} required>
        {(p) => (
          <input
            {...p}
            type="file"
            name="file"
            accept={acceptAttribute}
            className={fileInputClasses}
            onChange={(e) => {
              const picked = e.target.files?.[0];
              if (picked && !label) setLabel(labelFromFile(picked.name));
            }}
          />
        )}
      </Field>
      <Field id={id("label")} label="What is it?" error={errors.label} required>
        {(p) => (
          <TextInput
            {...p}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={portalLimits.documentLabelMax}
            autoComplete="off"
            placeholder="Letter from the retirement office"
          />
        )}
      </Field>
      {forSomeoneElse && memberRecordsAllowed && (
        <RadioGroup
          legend="Whose paper is it?"
          name="about"
          defaultValue="applicant"
          required
          options={[
            { value: "applicant", label: "Mine" },
            { value: "service-member", label: "The service member's" },
          ]}
        />
      )}
      <div className="space-y-2">
        <Checkbox name="covered" required>
          {uploadCopy.covered}
        </Checkbox>
        {errors.covered && (
          <p role="alert" className="text-[0.875rem] text-signal">
            {errors.covered}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" variant="secondary" loading={!!phase} loadingLabel="Adding">
          Add document
        </Button>
        <p role="status" className="text-[0.9375rem] text-silver">
          {phase ? phaseText(phase) : added}
        </p>
      </div>
      <p className="text-[0.875rem] text-silver">{uploadCopy.privacy}</p>
    </form>
  );
}

function size(bytes: number | null) {
  if (!bytes) return null;
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * Documents on a case. "Open" is a plain link, never prefetched: following it
 * is written to the audit log, so only a real click may.
 */
export function DocumentList({
  documents,
  mode,
  empty,
}: {
  documents: Array<DocumentRow & { reference?: string }>;
  mode: "applicant" | "admin";
  empty: string;
}) {
  if (!documents.length) return <p className="text-silver">{empty}</p>;
  return (
    <ul className="divide-y divide-hairline border-y border-hairline">
      {documents.map((doc) => {
        const ready = doc.status === "ready";
        return (
          <li key={doc.id} className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 py-4">
            <div className="flex min-w-0 gap-3">
              <Icon name="document" size={20} className="mt-0.5 shrink-0 text-gold" />
              <div className="min-w-0 space-y-1">
                <p className="font-semibold break-words text-platinum">{doc.label}</p>
                <p className="flex flex-wrap gap-x-3 text-[0.875rem] text-silver">
                  {doc.reference && <span className="font-mono">{doc.reference}</span>}
                  {doc.about === "service-member" && <span>Service member&rsquo;s record</span>}
                  {ready ? (
                    <>
                      <span>
                        Added <LocalTime iso={doc.ready_at ?? doc.created_at} time={false} />
                      </span>
                      {doc.pages ? <span>{doc.pages === 1 ? "1 page" : `${doc.pages} pages`}</span> : null}
                      <span>{size(doc.bytes)}</span>
                    </>
                  ) : doc.status === "rejected" ? (
                    <span className="text-amber">
                      {rejectReasons[doc.reject_reason as DocumentRejectReason] ?? uploadErrors.failed}
                    </span>
                  ) : (
                    <span>Being checked</span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-start gap-3">
              {ready && (
                <a
                  href={`/portal/documents/${doc.id}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${doc.label} in a new tab`}
                  className="inline-flex min-h-10 items-center rounded-control border border-hairline-strong px-4 text-[0.875rem] font-semibold text-platinum no-underline hover:border-hairline-emphasis hover:bg-hairline-subtle"
                >
                  Open
                </a>
              )}
              {mode === "applicant" && (ready || doc.status === "rejected") && <DeleteButton doc={doc} />}
              {mode === "admin" && ready && <RemoveButton doc={doc} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function DeleteButton({ doc }: { doc: DocumentRow }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!asking)
    return (
      <Button
        size="sm"
        variant="quiet"
        className="min-h-10"
        aria-label={`Delete ${doc.label}`}
        onClick={() => setAsking(true)}
      >
        Delete
      </Button>
    );
  return (
    <div className="space-y-3">
      <p className="text-[0.9375rem] text-platinum">Delete it for good?</p>
      <div className="flex gap-4">
        <Button
          size="sm"
          variant="secondary"
          loading={pending}
          loadingLabel="Deleting"
          onClick={() =>
            start(async () => {
              const result = await deleteDocumentAction(doc.id);
              if (result.status === "error") setError(result.message);
              else router.refresh();
            })
          }
        >
          Delete
        </Button>
        <Button size="sm" variant="quiet" className="min-h-10" onClick={() => setAsking(false)} disabled={pending}>
          Keep it
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-[0.875rem] text-signal">
          {error}
        </p>
      )}
    </div>
  );
}

function RemoveButton({ doc }: { doc: DocumentRow }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [pending, start] = useTransition();
  if (!asking)
    return (
      <Button
        size="sm"
        variant="quiet"
        className="min-h-10"
        aria-label={`Remove ${doc.label}`}
        onClick={() => setAsking(true)}
      >
        Remove
      </Button>
    );
  return (
    <form
      className="w-full max-w-sm space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const reason = String(new FormData(event.currentTarget).get("reason") ?? "");
        start(async () => {
          const result = await removeDocumentAction(doc.id, reason);
          if (result.status === "error") setError(result.message);
          else router.refresh();
        });
      }}
    >
      <Field
        id={`remove-${doc.id}`}
        label="Why remove it?"
        help="The applicant sees this reason."
        error={error}
        required
      >
        {(p) => <TextInput {...p} name="reason" maxLength={100} />}
      </Field>
      <div className="flex gap-4">
        <Button type="submit" size="sm" variant="secondary" loading={pending} loadingLabel="Removing">
          Remove for good
        </Button>
        <Button size="sm" variant="quiet" className="min-h-10" onClick={() => setAsking(false)} disabled={pending}>
          Keep it
        </Button>
      </div>
    </form>
  );
}
