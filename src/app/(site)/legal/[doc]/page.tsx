import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilledText } from "@/components/content/FilledText";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { StatusLamp } from "@/components/ui/Status";
import { counsel, legalCopy, legalDraftNotice } from "@/copy/legal";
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
  const sections = legalCopy[doc.slug];
  return (
    <>
      <PageHeader
        label={doc.label}
        heading={doc.title}
        lead={doc.description}
        aside={
          <p className="type-label flex items-center gap-2.5 text-amber">
            <StatusLamp state="review" />
            {counsel.approvedBy ? "Approved" : "Draft"}
          </p>
        }
      >
        {!counsel.approvedBy && <p className="mt-6 text-[0.875rem] text-amber">{legalDraftNotice}</p>}
      </PageHeader>
      <div className="space-y-20 pt-20 pb-40">
        {sections.map((s, i) => (
          <PageSection key={s.heading} id={`legal-${i}`} heading={s.heading}>
            <div className="grid max-w-(--measure-body) gap-4 text-silver">
              {s.body.map((p) => (
                <p key={p}>
                  <FilledText text={p} />
                </p>
              ))}
            </div>
          </PageSection>
        ))}
      </div>
    </>
  );
}
