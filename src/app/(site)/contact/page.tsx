import { ContactForm } from "@/components/contact/ContactForm";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { SuppliedText } from "@/components/ui/Placeholder";
import { business } from "@/config/business";
import { company } from "@/config/company";
import { routes } from "@/config/routes";
import { contactCopy as c } from "@/copy/pages";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.contact);

export default function Page() {
  return (
    <>
      <PageHeader
        label={routes.contact.label}
        heading={routes.contact.title}
        lead={c.lead}
        aside={
          <dl className="grid gap-4 text-[0.875rem]">
            <div>
              <dt className="type-label text-silver">Response time</dt>
              <dd className="mt-1 text-platinum">
                <SuppliedText value={company.responseTime} />
              </dd>
            </div>
          </dl>
        }
      />
      <div className="space-y-24 pt-20 pb-40">
        <PageSection id="form" heading="Your message" lead={<SuppliedText value={business.specialist.framing} />}>
          <ContactForm />
        </PageSection>
        <PageSection id="privacy" heading={c.privacyHeading}>
          <p className="max-w-(--measure-body) text-silver">{c.privacy}</p>
        </PageSection>
        <PageSection id="next" heading={c.nextHeading}>
          <ol className="grid max-w-(--measure-body) gap-3 text-silver">
            {c.next.map((n, i) => (
              <li key={n} className="flex gap-4">
                <span className="type-data w-6 shrink-0 text-silver">{String(i + 1).padStart(2, "0")}</span>
                {n}
              </li>
            ))}
          </ol>
        </PageSection>
      </div>
    </>
  );
}
