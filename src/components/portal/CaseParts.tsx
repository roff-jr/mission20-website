import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";
import { StatusLamp, type StatusState } from "@/components/ui/Status";
import {
  caseCategories,
  consentLabels,
  isCaseStatus,
  labelFor,
  statusBySlug,
  type CaseStatus,
  type ConsentState,
} from "@/config/family-cases";
import { caseCopy, documentsCopy, portalCopy } from "@/copy/portal";
import { cx } from "@/lib/cx";
import { formatMilitaryDate } from "@/lib/dates";
import type { CaseSummary, EventRow, MessageRow } from "@/lib/family/cases";

const lampFor: Record<CaseStatus, StatusState> = {
  "inquiry-received": "pending",
  "initial-review": "ready",
  "additional-information-required": "review",
  "documentation-preparation": "ready",
  "referred-to-authority": "ready",
  "awaiting-official-decision": "ahead",
  "guidance-completed": "complete",
  "case-closed": "idle",
};

/** "13 DEC 2026, 14:05 UTC". Times are shown in UTC so every reader sees the same thing. */
export function Timestamp({ iso, withTime }: { iso: string; withTime?: boolean }) {
  const d = new Date(iso);
  const date = formatMilitaryDate(d.toISOString().slice(0, 10));
  const time = `${d.toISOString().slice(11, 16)} UTC`;
  return (
    <time dateTime={d.toISOString()} className="tabular-nums">
      {date}
      {withTime && `, ${time}`}
    </time>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = isCaseStatus(status) ? statusBySlug[status] : null;
  return (
    <span className="type-label inline-flex items-center gap-2.5 text-platinum">
      <StatusLamp state={s ? lampFor[s.slug] : "idle"} />
      {s?.label ?? status}
    </span>
  );
}

/** The current status with what it means, and the reminder that it's ours, not the military's. */
export function StatusPanel({ status, children }: { status: string; children?: ReactNode }) {
  const s = isCaseStatus(status) ? statusBySlug[status] : null;
  return (
    <div className="border border-hairline border-t-2 border-t-gold bg-forest p-6">
      <StatusBadge status={status} />
      {s && <p className="mt-4 max-w-(--measure-body) text-platinum">{s.family}</p>}
      {children}
      <p className="mt-6 max-w-(--measure-body) border-t border-hairline pt-4 text-[0.875rem] text-silver">
        {portalCopy.statusNote}
      </p>
    </div>
  );
}

export function CaseTable({
  cases,
  hrefFor,
  columns = ["reference", "category", "status", "updated"],
  labels,
}: {
  cases: CaseSummary[];
  hrefFor: (reference: string) => string;
  columns?: ReadonlyArray<"reference" | "category" | "status" | "consent" | "updated">;
  labels: Record<"reference" | "category" | "status" | "updated", string> & { consent?: string };
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] border-collapse text-left text-[0.9375rem]">
        <thead>
          <tr className="border-b border-hairline-strong">
            {columns.map((c) => (
              <th key={c} scope="col" className="type-label py-3 pr-6 font-normal text-silver">
                {labels[c]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cases.map((row) => (
            <tr key={row.id} className="border-b border-hairline align-baseline">
              {columns.map((c) => (
                <td key={c} className={cx("py-4 pr-6", c === "reference" && "font-mono")}>
                  {c === "reference" && (
                    <Link
                      href={hrefFor(row.reference) as Route}
                      className="text-platinum underline decoration-hairline-emphasis underline-offset-4 hover:decoration-gold"
                    >
                      {row.reference}
                    </Link>
                  )}
                  {c === "category" && labelFor(caseCategories, row.category)}
                  {c === "status" && <StatusBadge status={row.status} />}
                  {c === "consent" && (
                    <span className="text-silver">{consentLabels[row.consent as ConsentState] ?? row.consent}</span>
                  )}
                  {c === "updated" && (
                    <span className="text-silver">
                      <Timestamp iso={row.updated_at} />
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** What happened to a case, oldest first. Families only ever receive the rows meant for them. */
/** Who a history line is about, so document lines can say who added or opened what. */
export type HistoryPeople = {
  viewerId?: string;
  applicantId: string | null;
  memberId: string | null;
  /** The person who asked is the service member (they asked about their own service). */
  applicantIsMember?: boolean;
};

export function History({
  events,
  showInternal,
  people = { applicantId: null, memberId: null },
}: {
  events: EventRow[];
  showInternal?: boolean;
  people?: HistoryPeople;
}) {
  const who = (actorId: string | null): string => {
    const w = documentsCopy.who;
    if (actorId && actorId === people.viewerId) return w.you;
    if (actorId && actorId === people.applicantId) return people.applicantIsMember ? w.member : w.applicant;
    if (actorId && actorId === people.memberId) return w.member;
    return w.staff;
  };
  const line = (e: EventRow): string | null => {
    if (e.kind === "opened") return caseCopy.events.opened;
    if (e.kind === "document" && e.document_label) {
      const h = documentsCopy.history;
      if (e.document_action === "removed") return h.removed(e.document_label);
      if (e.document_action === "added" || e.document_action === "opened" || e.document_action === "deleted") {
        return h[e.document_action](who(e.actor_id), e.document_label);
      }
    }
    if (e.kind === "status" && e.status && isCaseStatus(e.status)) {
      return caseCopy.events.status(statusBySlug[e.status].label);
    }
    if (e.kind === "consent" && e.consent && e.consent in caseCopy.events.consent) {
      return caseCopy.events.consent[e.consent as keyof typeof caseCopy.events.consent];
    }
    if (e.kind === "assigned" && showInternal) return "Assignment changed";
    return null;
  };
  return (
    <ol className="space-y-px border-l border-hairline-strong">
      {events.map((e) => {
        const text = line(e);
        if (!text) return null;
        return (
          <li key={e.id} className="relative pb-6 pl-6">
            <span aria-hidden="true" className="absolute top-2 -left-[3px] size-1.5 bg-gold" />
            <p className="text-[0.875rem] text-silver">
              <Timestamp iso={e.created_at} withTime />
            </p>
            <p className="mt-1 text-platinum">{text}</p>
            {e.note && <p className="mt-2 max-w-(--measure-body) whitespace-pre-line text-silver">{e.note}</p>}
          </li>
        );
      })}
    </ol>
  );
}

export function MessageList({
  messages,
  viewerId,
  applicantName,
}: {
  messages: MessageRow[];
  viewerId: string;
  applicantName: string;
}) {
  if (!messages.length) return <p className="text-silver">{caseCopy.noMessages}</p>;
  const author = (m: MessageRow) => {
    if (m.author_id === viewerId) return caseCopy.authors.you;
    if (m.author_kind === "staff") return caseCopy.authors.staff;
    if (m.author_kind === "member") return caseCopy.authors.member;
    return applicantName || caseCopy.authors.applicant;
  };
  return (
    <ol className="space-y-4">
      {messages.map((m) => (
        <li
          key={m.id}
          className={cx(
            "border border-hairline p-5",
            m.author_kind === "staff" ? "bg-forest" : "bg-ink",
            m.internal && "border-dashed border-amber/60",
          )}
        >
          <p className="flex flex-wrap items-baseline gap-x-3 text-[0.875rem] text-silver">
            <span className="font-semibold text-platinum">{author(m)}</span>
            <Timestamp iso={m.created_at} withTime />
            {m.internal && <span className="type-label text-amber">Internal</span>}
          </p>
          <p className="mt-3 max-w-(--measure-body) whitespace-pre-line text-platinum">{m.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** Label/value pairs for the facts of a case. */
export function Facts({ items }: { items: ReadonlyArray<[string, ReactNode]> }) {
  return (
    <dl className="grid gap-px border border-hairline bg-hairline md:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="bg-obsidian p-4">
          <dt className="type-label text-silver">{label}</dt>
          <dd className="mt-1.5 text-platinum">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
