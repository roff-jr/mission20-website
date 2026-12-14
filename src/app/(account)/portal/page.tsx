import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { MarginLog } from "@/components/layout/MarginLog";
import { AccountBadge } from "@/components/portal/AccountBadge";
import { CaseTable } from "@/components/portal/CaseParts";
import { NotConnected } from "@/components/portal/NotConnected";
import { Notice } from "@/components/portal/Notice";
import { ButtonLink } from "@/components/ui/Button";
import { accountRoutes } from "@/config/routes";
import { casesCopy as c, documentsCopy, portalCopy } from "@/copy/portal";
import { familyCases } from "@/lib/family/cases";
import { requireViewer } from "@/lib/family/session";
import { pageMetadata } from "@/lib/seo/metadata";
import { familyPortalConfigured } from "@/lib/supabase/server";

const route = accountRoutes.portal;
export const metadata = pageMetadata(route);

export default function Page({ searchParams }: PageProps<"/portal">) {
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
      <div className="pt-16 pb-40">
        <MarginLog as="div" wide>
          {configured ? (
            <Suspense fallback={<p className="text-silver">{portalCopy.loading}</p>}>
              <Cases searchParams={searchParams} />
            </Suspense>
          ) : (
            <NotConnected />
          )}
        </MarginLog>
      </div>
    </>
  );
}

async function Cases({ searchParams }: Pick<PageProps<"/portal">, "searchParams">) {
  const viewer = await requireViewer(route.path);
  const [cases, query] = await Promise.all([familyCases(viewer), searchParams]);
  return (
    <div className="space-y-10">
      {query.document === "gone" && (
        <Notice tone="info" live="status" className="max-w-2xl">
          {documentsCopy.gone}
        </Notice>
      )}
      {query.withdrawn === "1" && (
        <Notice tone="info" live="status" className="max-w-2xl">
          {c.withdrawn}
        </Notice>
      )}
      {cases.length ? (
        <CaseTable cases={cases} hrefFor={(ref) => `/portal/cases/${ref}`} labels={c} />
      ) : (
        <p className="text-platinum">{c.empty}</p>
      )}
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <ButtonLink href={accountRoutes.portalNew.path}>{c.newCta}</ButtonLink>
        <p className="text-[0.875rem] text-silver">{c.limit}</p>
      </div>
      <p className="max-w-(--measure-body) text-[0.875rem] text-silver">{c.memberNote}</p>
    </div>
  );
}
