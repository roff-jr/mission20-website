import { Suspense } from "react";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { MarginLog } from "@/components/layout/MarginLog";
import { AccountBadge } from "@/components/portal/AccountBadge";
import { CaseTable } from "@/components/portal/CaseParts";
import { NotConnected } from "@/components/portal/NotConnected";
import { Notice } from "@/components/portal/Notice";
import { accountRoutes } from "@/config/routes";
import { documentsCopy, portalCopy, staffCopy as c } from "@/copy/portal";
import { staffQueue, type CaseSummary } from "@/lib/family/cases";
import { requireStaff } from "@/lib/family/session";
import { pageMetadata } from "@/lib/seo/metadata";
import { familyPortalConfigured } from "@/lib/supabase/server";

const route = accountRoutes.staff;
export const metadata = pageMetadata(route);

export default function Page({ searchParams }: PageProps<"/staff">) {
  const configured = familyPortalConfigured();
  return (
    <>
      <PageHeader
        label={route.label}
        heading={route.title}
        lead={route.description}
        aside={
          configured ? (
            <Suspense fallback={null}>
              <AccountBadge />
            </Suspense>
          ) : undefined
        }
      />
      {configured ? (
        <Suspense
          fallback={
            <MarginLog as="div" className="pt-16 pb-40">
              <p className="text-silver">{portalCopy.loading}</p>
            </MarginLog>
          }
        >
          <Queue searchParams={searchParams} />
        </Suspense>
      ) : (
        <MarginLog as="div" className="pt-16 pb-40">
          <NotConnected />
        </MarginLog>
      )}
    </>
  );
}

const DAY = 24 * 60 * 60 * 1000;

/** Whole days the oldest of these cases has waited since it was opened. */
function longestWait(rows: CaseSummary[], now = Date.now()): number {
  const oldest = Math.min(...rows.map((x) => Date.parse(x.created_at)));
  return Number.isFinite(oldest) ? Math.floor((now - oldest) / DAY) : 0;
}

async function Queue({ searchParams }: Pick<PageProps<"/staff">, "searchParams">) {
  const viewer = await requireStaff(route.path);
  const [cases, query] = await Promise.all([staffQueue(), searchParams]);
  const open = cases.filter((x) => !x.closed_at);
  const groups: Array<[string, string, CaseSummary[]]> = [
    ["unassigned", c.queues.unassigned, open.filter((x) => !x.assigned_to)],
    ["mine", c.queues.mine, open.filter((x) => x.assigned_to === viewer.id)],
    ["others", c.queues.others, open.filter((x) => x.assigned_to && x.assigned_to !== viewer.id)],
    ["closed", c.queues.closed, cases.filter((x) => x.closed_at)],
  ];
  const waiting = longestWait(groups[0][2]);

  return (
    <div className="space-y-24 pt-16 pb-40">
      <MarginLog as="div" className="space-y-6">
        {query.document === "gone" && (
          <Notice tone="info" live="status" className="max-w-3xl">
            {documentsCopy.gone}
          </Notice>
        )}
        <Notice tone="info" className="max-w-3xl">
          {c.reminder}
        </Notice>
      </MarginLog>
      {groups.map(([id, heading, rows]) => (
        <PageSection key={id} id={`queue-${id}`} heading={heading} wide>
          {id === "unassigned" && waiting > 0 && <p className="type-label mb-6 text-amber">{c.overdue(waiting)}</p>}
          {rows.length ? (
            <CaseTable
              cases={rows}
              hrefFor={(ref) => `/staff/cases/${ref}`}
              columns={["reference", "category", "status", "consent", "updated"]}
              labels={c.columns}
            />
          ) : (
            <p className="text-silver">{c.empty}</p>
          )}
        </PageSection>
      ))}
    </div>
  );
}
