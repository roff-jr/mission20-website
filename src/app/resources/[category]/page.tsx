import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/layout/PageStub";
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
  };
}

export default async function ResourceCategoryPage({ params }: PageProps<"/resources/[category]">) {
  const category = getResourceCategory((await params).category);
  if (!category) notFound();
  return (
    <PageStub
      heading={category.title}
      route={{
        ...routes.resources,
        path: `/resources/${category.id}`,
        label: `${category.code} · ${category.title.toUpperCase()}`,
        plan: ["Index entries in this category", "Filters", "Related console steps"],
      }}
    />
  );
}
