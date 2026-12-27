import type { Metadata } from "next";
import { categoryName } from "@/components/portal/CaseViews";
import { LocalTime } from "@/components/portal/LocalTime";
import { Notice } from "@/components/portal/Notice";
import { pageNumber, Pages, withQuery } from "@/components/portal/Pages";
import { Table } from "@/components/portal/Table";
import { Count, Empty, PortalPage, StatusBadge, TextA } from "@/components/portal/ui";
import { Select, TextInput } from "@/components/form/controls";
import { Button } from "@/components/ui/Button";
import { caseStatuses } from "@/config/portal";
import { listCases } from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Applications and cases" };

const statuses: string[] = ["open", ...caseStatuses.map((s) => s.value)];
const owners = ["mine", "unassigned"];
const oneOf = (value: unknown, allowed: string[]) =>
  typeof value === "string" && allowed.includes(value) ? value : undefined;

export default async function AdminCasesPage({ searchParams }: PageProps<"/admin/cases">) {
  await requireTeam("/admin/cases");
  const q = await searchParams;
  const search = typeof q.q === "string" ? q.q.slice(0, 100) : undefined;
  const status = oneOf(q.status, statuses);
  const owner = oneOf(q.owner, owners);
  const page = pageNumber(q.page);
  const cases = await listCases({ search, status, owner, page });
  const filtered = !!(search || status || owner);
  return (
    <PortalPage
      title="Applications and cases"
      lead={<p>Every application has one case. Search by name, email or number.</p>}
    >
      {q.document === "gone" && (
        <Notice tone="attention">That document isn&rsquo;t available. It may have been deleted.</Notice>
      )}
      <form
        action="/admin/cases"
        role="search"
        className="grid items-end gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto]"
      >
        <label className="block space-y-2">
          <span className="block text-[0.9375rem] font-semibold text-platinum">Search</span>
          <TextInput
            name="q"
            type="search"
            defaultValue={search}
            maxLength={100}
            placeholder="Name, email, M20-2026-00001"
          />
        </label>
        <label className="block space-y-2">
          <span className="block text-[0.9375rem] font-semibold text-platinum">Status</span>
          <Select name="status" defaultValue={status ?? ""}>
            <option value="">All</option>
            <option value="open">All open</option>
            {caseStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="block space-y-2">
          <span className="block text-[0.9375rem] font-semibold text-platinum">Assigned to</span>
          <Select name="owner" defaultValue={owner ?? ""}>
            <option value="">Anyone</option>
            <option value="mine">Me</option>
            <option value="unassigned">Nobody</option>
          </Select>
        </label>
        <Button type="submit" variant="secondary">
          Show
        </Button>
      </form>
      {cases.length === 0 ? (
        <Empty>{filtered ? "No cases match." : "No applications yet."}</Empty>
      ) : (
        <>
          <Table
            caption="Cases"
            columns={["Case", "Applicant", "Service member", "Request", "Submitted", "Assigned to", "Status"]}
            rows={cases.map((c) => ({
              key: c.case_id,
              cells: [
                <span key="r" className="inline-flex items-center gap-2">
                  <TextA href={`/admin/cases/${c.reference}`} className="font-mono whitespace-nowrap">
                    {c.reference}
                  </TextA>
                  <Count value={c.unread} label="unread messages" />
                </span>,
                c.applicant_name,
                c.member_name,
                categoryName(c.assistance_type),
                <LocalTime key="d" iso={c.created_at} time={false} />,
                c.assigned_name ?? "Nobody",
                <StatusBadge key="s" status={c.status} />,
              ],
            }))}
          />
          <Pages
            page={page}
            total={cases[0].total}
            hrefFor={(n) => withQuery("/admin/cases", { q: search, status, owner, page: n })}
          />
        </>
      )}
    </PortalPage>
  );
}
