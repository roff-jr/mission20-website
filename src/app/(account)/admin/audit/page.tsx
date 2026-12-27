import type { Metadata } from "next";
import { AuditList } from "@/components/portal/AuditList";
import { pageNumber, withQuery } from "@/components/portal/Pages";
import { PortalPage, TextA } from "@/components/portal/ui";
import { TextInput } from "@/components/form/controls";
import { Button } from "@/components/ui/Button";
import { referencePattern } from "@/config/portal";
import { auditLog } from "@/lib/portal/data";
import { requireTeam } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditPage({ searchParams }: PageProps<"/admin/audit">) {
  const viewer = await requireTeam("/admin/audit");
  const q = await searchParams;
  const typed = typeof q.case === "string" ? q.case.trim().toUpperCase().slice(0, 20) : "";
  const reference = referencePattern.test(typed) ? typed : undefined;
  const page = pageNumber(q.page);
  const rows = typed && !reference ? [] : await auditLog({ reference, page });
  return (
    <PortalPage
      title="Audit log"
      lead={
        <p>
          Who opened, changed or sent what. Nobody can edit it from the site.
          {viewer.role === "staff" && " You see the cases you can open."}
        </p>
      }
    >
      <form action="/admin/audit" role="search" className="flex max-w-xl gap-3">
        <TextInput
          name="case"
          aria-label="Case number"
          placeholder="M20-2026-00001"
          defaultValue={typed}
          maxLength={20}
        />
        <Button type="submit" variant="secondary" className="shrink-0">
          Show case
        </Button>
      </form>
      <AuditList rows={rows} />
      <p className="flex gap-6 text-[0.9375rem]">
        {page > 1 && <TextA href={withQuery("/admin/audit", { case: reference, page: page - 1 })}>Newer</TextA>}
        {rows.length === 50 && (
          <TextA href={withQuery("/admin/audit", { case: reference, page: page + 1 })}>Older</TextA>
        )}
      </p>
    </PortalPage>
  );
}
