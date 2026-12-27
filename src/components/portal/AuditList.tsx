import { assistanceLabel, caseStatusLabel } from "@/config/portal";
import type { AuditRow } from "@/lib/portal/data";
import { LocalTime } from "./LocalTime";
import { TextA } from "./ui";

const actions: Record<string, string> = {
  "account-created": "Opened an account",
  "account-registered": "Registered",
  "account-confirmed": "Confirmed their email",
  "applicant-opened": "Opened an applicant's record",
  "application-submitted": "Submitted an application",
  "authorization-confirmed": "Agreed to the authorization",
  "authorization-declined": "Declined the authorization",
  "authorization-withdrawn": "Withdrew the authorization",
  "authorization-recorded": "Recorded an authorization",
  "authorization-requested": "Asked for an authorization",
  "case-assigned": "Assigned the case",
  "case-opened": "Opened the case",
  "case-unassigned": "Unassigned the case",
  "display-name-changed": "Changed their display name",
  "document-added": "Added a document",
  "document-deleted": "Deleted a document",
  "document-opened": "Opened a document",
  "document-removed": "Removed a document",
  "follow-up-completed": "Completed a follow-up",
  "follow-up-reopened": "Reopened a follow-up",
  "information-requested": "Asked for more information",
  "message-sent": "Sent a message",
  "next-steps-updated": "Updated next steps",
  "note-added": "Added an internal note",
  "password-changed": "Changed their password",
  "password-reset": "Reset their password",
  "profile-updated": "Updated their profile",
  "status-changed": "Changed the status",
};
const who: Record<string, string> = {
  applicant: "Applicant",
  admin: "Team",
  "service-member": "Service member",
  system: "System",
};

/** Details are stored as codes ("submitted to under-review"). Say them in words. */
function detailText({ action, detail }: AuditRow): string | null {
  if (!detail) return null;
  if (action === "application-submitted") return (assistanceLabel as Record<string, string>)[detail] ?? detail;
  if (action === "status-changed")
    return detail
      .split(" to ")
      .map((s) => (caseStatusLabel as Record<string, string>)[s] ?? s)
      .join(" to ");
  return detail;
}

export function AuditList({ rows, showCase = true }: { rows: AuditRow[]; showCase?: boolean }) {
  if (!rows.length) return <p className="text-silver">Nothing recorded.</p>;
  return (
    <ul className="divide-y divide-hairline border-y border-hairline text-[0.9375rem]">
      {rows.map((r) => (
        <li key={r.id} className="grid gap-x-6 gap-y-1 py-3 md:grid-cols-[13rem_minmax(0,1fr)]">
          <p className="text-[0.875rem] text-silver">
            <LocalTime iso={r.created_at} />
          </p>
          <div className="min-w-0">
            <p className="break-words text-platinum">
              {actions[r.action] ?? r.action}
              {r.detail && <span className="text-silver">: {detailText(r)}</span>}
            </p>
            <p className="text-[0.875rem] text-silver">
              {r.actor_name ?? who[r.actor_kind] ?? r.actor_kind}
              {r.actor_name && ` (${(who[r.actor_kind] ?? "").toLowerCase()})`}
              {showCase && r.reference && (
                <>
                  , <TextA href={`/admin/cases/${r.reference}`}>{r.reference}</TextA>
                </>
              )}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
