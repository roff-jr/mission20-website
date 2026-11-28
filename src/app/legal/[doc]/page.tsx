import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/layout/PageStub";
import { legalDocs } from "@/config/routes";

function getDoc(slug: string) {
  return legalDocs.find((d) => d.slug === slug);
}

export function generateStaticParams() {
  return legalDocs.map((d) => ({ doc: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[doc]">): Promise<Metadata> {
  const doc = getDoc((await params).doc);
  if (!doc) return {};
  return { title: doc.title, description: doc.description, alternates: { canonical: `/legal/${doc.slug}` } };
}

export default async function LegalPage({ params }: PageProps<"/legal/[doc]">) {
  const doc = getDoc((await params).doc);
  if (!doc) notFound();
  return (
    <PageStub
      route={{
        path: `/legal/${doc.slug}`,
        label: doc.label,
        title: doc.title,
        description: doc.description,
        indexable: true,
        changeFrequency: "yearly",
        priority: 0.3,
        plan: ["Drafted with counsel. MISSION 20 supplies the business details; nothing is assumed."],
        phase: "07",
      }}
    />
  );
}
