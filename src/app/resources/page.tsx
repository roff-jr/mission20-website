import { EntriesInReview } from "@/components/content/EntriesInReview";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { IndexEntry } from "@/components/ui/IndexEntry";
import { TextLink } from "@/components/ui/TextLink";
import { routes } from "@/config/routes";
import { resourceCategories } from "@/config/taxonomy";
import { resourcesCopy as c } from "@/copy/pages";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.resources);

export default function Page() {
  return (
    <>
      <PageHeader label={routes.resources.label} heading={c.heading} lead={c.lead}>
        <p className="mt-8">
          <TextLink href={routes.glossary.path}>{c.glossaryLink}</TextLink>
        </p>
      </PageHeader>
      <div className="pt-24 pb-40">
        <PageSection id="categories" heading={c.categoriesHeading}>
          <EntriesInReview />
          <ul className="mt-10 border-t border-hairline">
            {resourceCategories.map((cat) => (
              <li key={cat.id}>
                <IndexEntry
                  code={cat.code}
                  title={cat.title}
                  summary={c.categories[cat.id]}
                  href={`/resources/${cat.id}`}
                />
              </li>
            ))}
          </ul>
        </PageSection>
      </div>
    </>
  );
}
