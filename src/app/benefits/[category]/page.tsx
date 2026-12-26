import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntriesInReview } from "@/components/content/EntriesInReview";
import { OfficialSources } from "@/components/content/OfficialSources";
import { QuestionList } from "@/components/content/QuestionList";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { TextLink } from "@/components/ui/TextLink";
import { disclaimers } from "@/config/disclaimers";
import { routes } from "@/config/routes";
import { benefitCategories, getBenefitCategory } from "@/config/taxonomy";
import { benefitsCopy, entriesCopy } from "@/copy/pages";

export function generateStaticParams() {
  return benefitCategories.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/benefits/[category]">): Promise<Metadata> {
  const category = getBenefitCategory((await params).category);
  if (!category) return {};
  return {
    title: `${category.title} benefits`,
    description: `${category.title}: what to understand, what to ask and where to confirm it. Source-referenced education for service members.`,
    alternates: { canonical: `/benefits/${category.id}` },
    // From the earlier planning site: reachable by address, kept out of search.
    robots: { index: false, follow: false },
  };
}

export default async function BenefitCategoryPage({ params }: PageProps<"/benefits/[category]">) {
  const category = getBenefitCategory((await params).category);
  if (!category) notFound();
  const c = benefitsCopy.categories[category.id];
  return (
    <>
      <PageHeader
        label={routes.benefits.label}
        heading={category.title}
        lead={c.intro}
        aside={
          <>
            <p className="type-data text-silver">{category.code}</p>
            <TextLink href={routes.benefits.path}>All six drawers</TextLink>
          </>
        }
      />
      <div className="space-y-24 pt-20 pb-40">
        <PageSection id="ask" heading="Before the details: what to ask">
          <QuestionList heading="Questions to ask" questions={c.questions} />
        </PageSection>
        <PageSection id="entries" heading={`${category.title} explained`}>
          <EntriesInReview code={`${category.code}-01…`} />
        </PageSection>
        <PageSection id="sources" heading={entriesCopy.sourcesHeading}>
          <OfficialSources ids={c.sources} />
          <p className="mt-10 max-w-(--measure-body) text-[0.875rem] text-silver">{disclaimers.benefitsVerify.text}</p>
        </PageSection>
      </div>
    </>
  );
}
