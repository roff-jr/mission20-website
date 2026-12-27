import { followUpAction } from "@/app/(account)/admin/actions";
import { Button } from "@/components/ui/Button";
import { formatMilitaryDate, toIsoDate } from "@/lib/dates";
import { LocalTime } from "./LocalTime";
import { Empty, TextA } from "./ui";

export type FollowUp = {
  id: number;
  body: string;
  due_on: string | null;
  created_at: string;
  completed_at: string | null;
  case?: { reference: string; applicant: string; assigned: string | null };
};

/** What the team asked an applicant for, and whether it came. */
export function FollowUps({ items, empty }: { items: FollowUp[]; empty: string }) {
  if (!items.length) return <Empty>{empty}</Empty>;
  const today = toIsoDate(new Date());
  return (
    <ul className="divide-y divide-hairline border-y border-hairline">
      {items.map((r) => {
        const late = !r.completed_at && r.due_on !== null && r.due_on < today;
        return (
          <li key={r.id} className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 py-5">
            <div className="min-w-0 flex-1 space-y-1.5">
              {r.case && (
                <p className="text-[0.9375rem] text-silver">
                  <TextA href={`/admin/cases/${r.case.reference}`} className="font-mono whitespace-nowrap">
                    {r.case.reference}
                  </TextA>
                  , {r.case.applicant}. Assigned to {r.case.assigned ?? "nobody"}.
                </p>
              )}
              <p className="max-w-(--measure-body) break-words whitespace-pre-wrap text-platinum">{r.body}</p>
              <p className="flex flex-wrap gap-x-4 text-[0.875rem] text-silver">
                <span>
                  Asked <LocalTime iso={r.created_at} time={false} />
                </span>
                {r.completed_at ? (
                  <span>
                    Done <LocalTime iso={r.completed_at} time={false} />
                  </span>
                ) : r.due_on ? (
                  <span className={late ? "text-amber" : undefined}>
                    {late ? "Was due" : "Due"} {formatMilitaryDate(r.due_on)}
                  </span>
                ) : null}
              </p>
            </div>
            <form action={followUpAction}>
              <input type="hidden" name="request" value={r.id} />
              <input type="hidden" name="done" value={r.completed_at ? "0" : "1"} />
              <Button type="submit" variant="secondary" size="sm">
                {r.completed_at ? "Reopen" : "Mark done"}
              </Button>
            </form>
          </li>
        );
      })}
    </ul>
  );
}
