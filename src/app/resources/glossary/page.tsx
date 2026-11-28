import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { ReviewStatus } from "@/components/layout/ReviewStatus";
import { TextLink } from "@/components/ui/TextLink";
import { routes } from "@/config/routes";
import { pagesCopyReview, resourcesCopy as c } from "@/copy/pages";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.glossary);

export default function Page() {
  const terms = [...c.glossary].sort((a, b) => a.term.localeCompare(b.term));
  return (
    <>
      <PageHeader
        label={routes.glossary.label}
        heading={routes.glossary.title}
        lead={c.glossaryLead}
        aside={<TextLink href={routes.resources.path}>All resources</TextLink>}
      />
      <div className="space-y-24 pt-20 pb-40">
        <PageSection id="terms" heading="Terms">
          <dl className="border-t border-hairline">
            {terms.map((t) => (
              <div
                key={t.term}
                id={t.term.toLowerCase().replace(/\s+/g, "-")}
                className="grid gap-2 border-b border-hairline py-6 md:grid-cols-[14rem_1fr] md:gap-8"
              >
                <dt className="font-semibold text-platinum">{t.term}</dt>
                <dd className="max-w-(--measure-body) text-silver">{t.definition}</dd>
              </div>
            ))}
          </dl>
        </PageSection>
        <PageSection id="review" heading="Review">
          <ReviewStatus review={pagesCopyReview} />
        </PageSection>
      </div>
    </>
  );
}
