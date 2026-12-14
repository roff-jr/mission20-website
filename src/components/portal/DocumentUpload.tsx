"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import {
  beginDocumentAction,
  deleteDocumentAction,
  finishDocumentAction,
  type BeginError,
} from "@/app/(account)/portal/documents-actions";
import { Checkbox } from "@/components/form/choices";
import { TextInput } from "@/components/form/controls";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { caseLimits } from "@/config/family-cases";
import { documentsCopy as d } from "@/copy/portal";
import { Notice } from "./Notice";

const accepted = ["application/pdf", "image/jpeg", "image/png"];
type Problem = { field?: "label" | "file" | "covered"; message: string };

const fieldFor: Partial<Record<BeginError, Problem["field"]>> = {
  label: "label",
  covered: "covered",
  "not-supported": "file",
  "too-large": "file",
};

/**
 * Adds one document. The browser checks the type and size first, asks the
 * server for a one-time upload link, sends the file straight to storage, then
 * asks the server to check it. Nothing is shown as added until that check has
 * rebuilt the file. Progress is read out in a live region.
 */
export function DocumentUpload({ reference }: { reference: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [phase, setPhase] = useState<"idle" | "uploading" | "checking">("idle");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const busy = phase !== "idle";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return; // one file, one upload, however many clicks
    const data = new FormData(event.currentTarget);
    const label = String(data.get("label") ?? "").trim();
    const file = data.get("file");
    const covered = data.get("covered") === "on";
    setAdded(null);

    if (!label || label.length > caseLimits.documentLabelMax)
      return setProblem({ field: "label", message: d.errors.label });
    if (!(file instanceof File) || file.size === 0) return setProblem({ field: "file", message: d.errors.file });
    if (!accepted.includes(file.type)) return setProblem({ field: "file", message: d.errors["not-supported"] });
    if (file.size > caseLimits.documentBytes) return setProblem({ field: "file", message: d.errors["too-large"] });
    if (!covered) return setProblem({ field: "covered", message: d.errors.covered });

    setProblem(null);
    setPhase("uploading");
    try {
      const begun = await beginDocumentAction(reference, { label, mime: file.type, bytes: file.size, covered });
      if (begun.status === "error") {
        setProblem({ field: fieldFor[begun.code], message: d.errors[begun.code] });
        return;
      }
      try {
        await fetch(begun.uploadUrl, { method: "PUT", headers: { "content-type": file.type }, body: file });
      } catch {
        // The check below finds no file and reports the upload as interrupted.
      }
      setPhase("checking");
      const finished = await finishDocumentAction(begun.docId);
      if (finished.status === "ready") {
        setAdded(d.added(label));
        form.current?.reset();
      } else if (finished.status === "rejected") {
        setProblem({ field: "file", message: d.reasons[finished.reason] });
      } else {
        setProblem({ message: d.errors.failed });
      }
      router.refresh();
    } catch {
      setProblem({ message: d.errors.failed });
    } finally {
      setPhase("idle");
    }
  }

  const errorFor = (field: NonNullable<Problem["field"]>) =>
    problem && problem.field === field ? problem.message : undefined;

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid max-w-2xl gap-6">
      <h3 className="text-[1.0625rem] font-semibold text-platinum">{d.formHeading}</h3>
      {problem && !problem.field && <Notice tone="attention">{problem.message}</Notice>}
      <Field label={d.labelField} help={d.labelHelp} error={errorFor("label")} required>
        {(props) => <TextInput {...props} name="label" maxLength={caseLimits.documentLabelMax} autoComplete="off" />}
      </Field>
      <Field label={d.fileField} help={d.fileHelp} error={errorFor("file")} required>
        {(props) => (
          <input
            {...props}
            type="file"
            name="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            className="block w-full text-[0.9375rem] text-platinum file:mr-4 file:min-h-10 file:cursor-pointer file:rounded-control file:border file:border-hairline-strong file:bg-forest file:px-4 file:font-semibold file:text-platinum focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          />
        )}
      </Field>
      <div className="space-y-4 border border-hairline bg-forest px-5 py-4">
        <p className="font-semibold text-platinum">{d.howToHeading}</p>
        <ul className="list-disc space-y-2 pl-5 text-[0.9375rem] text-silver">
          {d.howTo.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
        <Checkbox name="covered" required>
          {d.covered}
        </Checkbox>
        {errorFor("covered") && (
          <p role="alert" className="text-[0.875rem] text-signal">
            {errorFor("covered")}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button
          type="submit"
          variant="secondary"
          loading={busy}
          loadingLabel={phase === "checking" ? d.checking : d.uploading}
        >
          {d.submit}
        </Button>
        <p role="status" aria-live="polite" className="text-[0.9375rem] text-silver">
          {phase === "uploading" ? d.uploading : phase === "checking" ? d.checking : (added ?? "")}
        </p>
      </div>
      {/* Field errors show under their field; this reads them out. "covered" has its own alert. */}
      {problem?.field && problem.field !== "covered" && (
        <p role="alert" className="sr-only">
          {problem.message}
        </p>
      )}
    </form>
  );
}

/** Deletes a document the viewer added, after a second click to confirm. */
export function DeleteDocumentButton({ reference, docId, label }: { reference: string; docId: string; label: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="quiet"
        size="sm"
        aria-label={d.deleteLabel(label)}
        onClick={() => setConfirming(true)}
      >
        {d.delete}
      </Button>
    );
  }
  return (
    <div className="space-y-3">
      <p className="text-[0.9375rem] text-platinum">{d.deleteConfirm(label)}</p>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={pending}
          loadingLabel={d.deleting}
          onClick={() =>
            start(async () => {
              const result = await deleteDocumentAction(reference, docId);
              if (result.status === "failed") setFailed(true);
              else router.refresh();
            })
          }
        >
          {d.delete}
        </Button>
        <Button type="button" variant="quiet" size="sm" onClick={() => setConfirming(false)} disabled={pending}>
          {d.keep}
        </Button>
      </div>
      {failed && (
        <p role="alert" className="text-[0.875rem] text-signal">
          {d.deleteFailed}
        </p>
      )}
    </div>
  );
}
