import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntriesInReview } from "@/components/content/EntriesInReview";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { TextLink } from "@/components/ui/TextLink";
import { resourcesCopy } from "@/copy/pages";
import { routes } from "@/config/routes";
import { getResourceCategory, resourceCategories } from "@/config/taxonomy";

export function generateStaticParams() {
  return resourceCategories.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/resources/[category]">): Promise<Metadata> {
  const category = getResourceCategory((await params).category);
  if (!category) return {};
  return {
    title: category.title,
    description: `${category.title} guides, checklists and explainers for service members, each with sources and review dates.`,
    alternates: { canonical: `/resources/${category.id}` },
    // From the earlier planning site: reachable by address, kept out of search.
    robots: { index: false, follow: false },
  };
}

export default async function ResourceCategoryPage({ params }: PageProps<"/resources/[category]">) {
  const category = getResourceCategory((await params).category);
  if (!category) notFound();
  return (
    <>
      <PageHeader
        label={routes.resources.label}
        heading={category.title}
        lead={resourcesCopy.categories[category.id]}
        aside={
          <>
            <p className="type-data text-silver">{category.code}</p>
            <TextLink href={routes.resources.path}>All resources</TextLink>
          </>
        }
      />
      <div className="pt-20 pb-40">
        <PageSection id="entries" heading="Guides, checklists and explainers">
          <EntriesInReview code={`${category.code}-01…`} />
        </PageSection>
      </div>
    </>
  );
}
