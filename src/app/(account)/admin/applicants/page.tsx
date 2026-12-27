import type { Metadata } from "next";
import { LocalTime } from "@/components/portal/LocalTime";
import { pageNumber, Pages, withQuery } from "@/components/portal/Pages";
import { Table } from "@/components/portal/Table";
import { Empty, PortalPage, TextA } from "@/components/portal/ui";
import { TextInput } from "@/components/form/controls";
import { Button } from "@/components/ui/Button";
import { listApplicants } from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Applicants" };

export default async function ApplicantsPage({ searchParams }: PageProps<"/admin/applicants">) {
  await requireTeam("/admin/applicants");
  const q = await searchParams;
  const search = typeof q.q === "string" ? q.q.slice(0, 100) : undefined;
  const page = pageNumber(q.page);
  const people = await listApplicants(search, page);
  return (
    <PortalPage title="Applicants" lead={<p>Everyone with an account, newest first.</p>}>
      <form action="/admin/applicants" role="search" className="flex max-w-2xl gap-3">
        <TextInput
          name="q"
          type="search"
          aria-label="Search applicants"
          placeholder="Name, email or account number"
          defaultValue={search}
          maxLength={100}
        />
        <Button type="submit" variant="secondary" className="shrink-0">
          Search
        </Button>
      </form>
      {people.length === 0 ? (
        <Empty>{search ? "Nobody matches." : "No accounts yet."}</Empty>
      ) : (
        <>
          <Table
            caption="Applicants"
            columns={["Account", "Name", "Email", "Registered", "Email confirmed", "Applications"]}
            rows={people.map((p) => ({
              key: p.id,
              cells: [
                <TextA key="a" href={`/admin/applicants/${p.account_number}`} className="font-mono whitespace-nowrap">
                  {p.account_number}
                </TextA>,
                p.full_name ?? "Not given",
                <span key="e" className="break-all">
                  {p.email}
                </span>,
                <LocalTime key="r" iso={p.created_at} time={false} />,
                p.confirmed_at ? "Yes" : "Not yet",
                p.open_cases ? `${p.applications} (${p.open_cases} open)` : p.applications,
              ],
            }))}
          />
          <Pages
            page={page}
            total={people[0].total}
            hrefFor={(n) => withQuery("/admin/applicants", { q: search, page: n })}
          />
        </>
      )}
    </PortalPage>
  );
}
