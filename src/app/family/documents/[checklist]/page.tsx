import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChecklistView } from "@/components/family/ChecklistView";
import { SourcesSection } from "@/components/family/SourcesSection";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { TextLink } from "@/components/ui/TextLink";
import { routes } from "@/config/routes";
import { documentsCopy as c } from "@/copy/family";

const find = (slug: string) => c.checklists.find((l) => l.slug === slug);

export function generateStaticParams() {
  return c.checklists.map((l) => ({ checklist: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/family/documents/[checklist]">): Promise<Metadata> {
  const list = find((await params).checklist);
  if (!list) return {};
  return {
    title: `${list.title}: family checklist`,
    description: `${list.summary} A printable checklist for military families. Nothing to type, and nothing is sent anywhere.`,
    alternates: { canonical: `${routes.familyDocuments.path}/${list.slug}` },
  };
}

export default async function ChecklistPage({ params }: PageProps<"/family/documents/[checklist]">) {
  const list = find((await params).checklist);
  if (!list) notFound();
  return (
    <>
      <PageHeader
        label={routes.familyDocuments.label}
        heading={list.title}
        lead={list.summary}
        aside={
          <>
            <p className="type-data text-silver">{list.code}</p>
            <TextLink href={routes.familyDocuments.path}>{c.back}</TextLink>
          </>
        }
      />
      <div className="space-y-24 pt-20 pb-40">
        <PageSection id="list" heading="Checklist" lead={c.storage}>
          <ChecklistView
            slug={list.slug}
            items={list.items}
            labels={{ progress: c.progress, clear: c.clear, print: c.print }}
          />
          <p className="mt-10 max-w-(--measure-body) text-silver">{list.note}</p>
          <p className="mt-4 max-w-(--measure-body) font-semibold text-platinum">{c.keep}</p>
        </PageSection>
        {list.sources.length > 0 && <SourcesSection ids={list.sources} />}
      </div>
    </>
  );
}
