import type { ReactNode } from "react";
import { countryName } from "@/config/countries";
import {
  applyingForLabel,
  assistanceLabel,
  branchLabel,
  caseStatusLabel,
  isCaseStatus,
  retirementStatusLabel,
  serviceStatusLabel,
  type AuthorizationState,
} from "@/config/portal";
import { authorizationCopy, notificationText, statusCopy, statusNote, nextWhenAsked } from "@/copy/portal";
import { formatMilitaryDate } from "@/lib/dates";
import { markNotificationsReadAction } from "@/app/(account)/message-actions";
import type { CaseDetail, Conversation, NotificationRow } from "@/lib/portal/data";
import { cx } from "@/lib/cx";
import { LocalTime } from "./LocalTime";
import { Card, Count, Empty, Facts, StatusBadge, TextA } from "./ui";

/** Pieces of a case that the applicant's and the administrator's pages share. */

const pick = (labels: Record<string, string>, value: string) => labels[value] ?? value;
export const categoryName = (value: string) => pick(assistanceLabel, value);

export function branchName(member: CaseDetail["applications"]["service_member_profiles"]) {
  return member.branch === "other" ? (member.branch_other ?? "") : pick(branchLabel, member.branch);
}

export function StatusCard({
  found,
  asked = false,
  children,
}: {
  found: CaseDetail;
  /** The team is waiting for something from the applicant, listed in children. */
  asked?: boolean;
  children?: ReactNode;
}) {
  const known = isCaseStatus(found.status) ? statusCopy[found.status] : null;
  return (
    <div className="border border-hairline border-t-2 border-t-gold bg-forest p-5 shadow-plate md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 className="type-label text-silver">Current status</h2>
        <p className="text-[0.875rem] text-silver">
          Since <LocalTime iso={found.status_changed_at} />
        </p>
      </div>
      <div className="mt-4">
        <StatusBadge status={found.status} />
      </div>
      <p className="mt-4 max-w-(--measure-body) text-platinum">{known?.meaning}</p>
      <div className="mt-6 border-t border-hairline pt-5">
        <h3 className="text-[0.9375rem] font-semibold text-platinum">Next steps</h3>
        <p className="mt-2 max-w-(--measure-body) whitespace-pre-wrap text-silver">
          {found.next_steps || (asked ? nextWhenAsked : known?.next)}
        </p>
      </div>
      {children}
      <p className="mt-6 max-w-(--measure-body) border-t border-hairline pt-4 text-[0.875rem] text-silver">
        {statusNote}
      </p>
    </div>
  );
}

export function AuthorizationCard({ state, children }: { state: string; children?: ReactNode }) {
  const copy = authorizationCopy[state as AuthorizationState] ?? authorizationCopy.none;
  return (
    <Card>
      <h3 className="text-[1.0625rem] font-semibold text-platinum">Service member&rsquo;s authorization</h3>
      <p className={cx("mt-2 text-[0.9375rem]", state === "confirmed" ? "text-gold" : "text-amber")}>{copy.label}</p>
      <p className="mt-3 max-w-(--measure-body) text-silver">{copy.applicant}</p>
      {children}
    </Card>
  );
}

/** Everything the applicant filled in. */
export function ApplicationAnswers({ found }: { found: CaseDetail }) {
  const a = found.applications;
  const m = a.service_member_profiles;
  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <h3 className="type-label text-gold">Applicant information</h3>
        <Facts
          items={[
            { label: "Applying for", value: pick(applyingForLabel, a.applying_for) },
            { label: "Full name", value: a.applicant_name },
            { label: "Email address", value: a.applicant_email },
            { label: "Phone number", value: a.applicant_phone },
            { label: "Country", value: countryName(a.applicant_country) },
            { label: "Relationship to the service member", value: a.relationship },
          ]}
        />
      </div>
      <div className="space-y-5 border-t border-hairline pt-6">
        <h3 className="type-label text-gold">Service member information</h3>
        <Facts
          items={[
            { label: "Full legal name", value: m.full_name },
            { label: "Military branch", value: branchName(m) },
            { label: "Country of service", value: countryName(m.country) },
            { label: "Current service status", value: pick(serviceStatusLabel, m.service_status) },
            { label: "Years of service", value: m.years_of_service },
            m.rank ? { label: "Current rank", value: m.rank } : null,
            { label: "Retirement status", value: pick(retirementStatusLabel, m.retirement_status) },
            m.estimated_retirement
              ? { label: "Estimated retirement date", value: formatMilitaryDate(m.estimated_retirement) }
              : null,
          ]}
        />
      </div>
      <div className="space-y-4 border-t border-hairline pt-6">
        <h3 className="type-label text-gold">Assistance request</h3>
        <p className="font-semibold text-platinum">{categoryName(a.assistance_type)}</p>
        <p className="max-w-(--measure-body) break-words whitespace-pre-wrap text-silver">{a.situation}</p>
      </div>
    </div>
  );
}

export function StatusHistory({
  rows,
}: {
  rows: ReadonlyArray<{ id: number; to_status: string; note: string | null; created_at: string }>;
}) {
  return (
    <ol className="space-y-5 border-l border-hairline-strong pl-6">
      {rows.map((row, i) => (
        <li key={row.id} className="relative">
          <span
            aria-hidden="true"
            className={cx(
              "absolute top-2 -left-[1.78rem] size-2 border-[1.5px] border-gold",
              i === 0 ? "bg-gold" : "bg-obsidian",
            )}
          />
          <p className="font-semibold text-platinum">
            {isCaseStatus(row.to_status) ? caseStatusLabel[row.to_status] : row.to_status}
          </p>
          <p className="text-[0.875rem] text-silver">
            <LocalTime iso={row.created_at} />
          </p>
          {row.note && <p className="mt-2 max-w-(--measure-body) whitespace-pre-wrap text-silver">{row.note}</p>}
        </li>
      ))}
    </ol>
  );
}

/** The list side of the inbox. */
export function ConversationList({
  items,
  base,
  side,
  current,
  empty,
}: {
  items: Conversation[];
  base: string;
  side: "applicant" | "admin";
  current?: string;
  empty: ReactNode;
}) {
  if (!items.length) return <Empty>{empty}</Empty>;
  return (
    <ul className="divide-y divide-hairline border border-hairline bg-forest">
      {items.map((c) => (
        <li
          key={c.case_id}
          className={cx("relative", c.reference === current ? "bg-command text-silver-300" : "text-silver")}
        >
          <div className="space-y-1.5 px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <TextA
                href={`${base}/${c.reference}`}
                className={cx(
                  "min-w-0 break-words no-underline before:absolute before:inset-0 hover:underline",
                  c.unread > 0 && "font-semibold",
                )}
              >
                {side === "admin" ? c.applicant_name : categoryName(c.assistance_type)}
              </TextA>
              <Count value={c.unread} label="unread" />
            </div>
            <p className="font-mono text-[0.8125rem]">{c.reference}</p>
            <p className={cx("line-clamp-2 text-[0.9375rem]", c.unread > 0 && "text-platinum")}>
              {c.last_body ? (
                <>
                  {c.last_sender === side && "You: "}
                  {c.last_body}
                </>
              ) : (
                "No messages yet"
              )}
            </p>
            <p className="text-[0.8125rem]">
              <LocalTime iso={c.last_at} />
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function notificationHref(n: NotificationRow, accounts: ReadonlyMap<string, string>): string | null {
  const root = n.audience === "admin" ? "/admin" : "/portal";
  if (n.reference) {
    const talk = ["message", "reply", "information-request"].includes(n.kind);
    return `${root}/${talk ? "messages" : "cases"}/${n.reference}`;
  }
  const account = n.subject_id ? accounts.get(n.subject_id) : undefined;
  if (n.kind === "new-applicant") return account ? `/admin/applicants/${account}` : "/admin/applicants";
  return n.kind === "account-created" ? "/portal/settings" : null;
}

export function NotificationList({
  items,
  accounts = new Map(),
  compact,
}: {
  items: NotificationRow[];
  /** Applicant id to account number, for links to an applicant's page. */
  accounts?: ReadonlyMap<string, string>;
  compact?: boolean;
}) {
  if (!items.length) return <Empty>Nothing yet. News about your cases will show up here.</Empty>;
  return (
    <ul className="divide-y divide-hairline border-y border-hairline">
      {items.map((n) => {
        const href = notificationHref(n, accounts);
        const text = notificationText(n);
        return (
          <li key={n.id} className="flex items-start gap-4 py-4">
            <span
              aria-hidden="true"
              className={cx("mt-2 size-2 shrink-0", n.read_at ? "border border-hairline-strong" : "bg-gold")}
            />
            <div className="min-w-0 flex-1 space-y-1">
              <p className={cx("break-words", n.read_at ? "text-silver" : "font-semibold text-platinum")}>
                {!n.read_at && <span className="sr-only">Unread: </span>}
                {href ? <TextA href={href}>{text}</TextA> : text}
              </p>
              <p className="text-[0.8125rem] text-silver">
                <LocalTime iso={n.created_at} />
              </p>
            </div>
            {!compact && !n.read_at && (
              <form action={markNotificationsReadAction}>
                <input type="hidden" name="notification" value={n.id} />
                <button
                  type="submit"
                  className="min-h-10 text-[0.875rem] text-silver underline decoration-hairline-emphasis underline-offset-4 hover:text-platinum"
                >
                  Mark read<span className="sr-only">: {text}</span>
                </button>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
