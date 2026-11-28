import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/layout/PageStub";
import { routes } from "@/config/routes";
import { benefitCategories, getBenefitCategory } from "@/config/taxonomy";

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
  };
}

export default async function BenefitCategoryPage({ params }: PageProps<"/benefits/[category]">) {
  const category = getBenefitCategory((await params).category);
  if (!category) notFound();
  return (
    <PageStub
      heading={category.title}
      route={{
        ...routes.benefits,
        path: `/benefits/${category.id}`,
        label: `${category.code} · ${category.title.toUpperCase()}`,
        plan: [
          "Topics in this drawer",
          "Applies to: system and component tags",
          "Sources, review dates and jurisdiction",
        ],
      }}
    />
  );
}
