import { FamilyAside } from "@/components/family/FamilyAside";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { IndexEntry } from "@/components/ui/IndexEntry";
import { routes } from "@/config/routes";
import { documentsCopy as c } from "@/copy/family";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.familyDocuments);

export default function Page() {
  return (
    <>
      <PageHeader
        label={routes.familyDocuments.label}
        heading={routes.familyDocuments.title}
        lead={c.lead}
        aside={<FamilyAside code="D" />}
      />
      <div className="space-y-28 pt-24 pb-40">
        <PageSection id="lists" heading={c.listsHeading} lead={c.storage}>
          <div className="divide-y divide-hairline border-y border-hairline">
            {c.checklists.map((l) => (
              <IndexEntry
                key={l.slug}
                href={`${routes.familyDocuments.path}/${l.slug}`}
                code={l.code}
                title={l.title}
                summary={l.summary}
              />
            ))}
          </div>
          <p className="mt-10 max-w-(--measure-body) font-semibold text-platinum">{c.keep}</p>
        </PageSection>
      </div>
    </>
  );
}
