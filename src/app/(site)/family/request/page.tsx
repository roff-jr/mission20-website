import { FamilyPhoto } from "@/components/family/FamilyPhoto";
import { EmergencyPanel } from "@/components/family/EmergencyPanel";
import { FamilyAside } from "@/components/family/FamilyAside";
import { RuleList } from "@/components/family/Statements";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { SuppliedText } from "@/components/ui/Placeholder";
import { familyService } from "@/config/family";
import { accountRoutes, routes } from "@/config/routes";
import { requestCopy as c } from "@/copy/family";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.familyRequest);

export default function Page() {
  return (
    <>
      <PageHeader
        label={routes.familyRequest.label}
        heading={routes.familyRequest.title}
        lead={c.lead}
        aside={<FamilyAside />}
      >
        <FamilyPhoto id="request" priority className="mt-12" />
      </PageHeader>
      <div className="space-y-28 pt-24 pb-40">
        <PageSection id="urgent" heading={c.urgentHeading}>
          <div className="max-w-3xl">
            <EmergencyPanel headingLevel={3} />
          </div>
        </PageSection>
        <PageSection id="question" heading={c.questionHeading}>
          <p className="max-w-(--measure-body) text-silver">{c.question}</p>
          <dl className="mt-10 grid max-w-3xl gap-px border border-hairline bg-hairline md:grid-cols-3">
            <div className="bg-obsidian p-5">
              <dt className="type-label text-silver">{c.costLabel}</dt>
              <dd className="mt-2 text-platinum">{c.cost}</dd>
            </div>
            <div className="bg-obsidian p-5">
              <dt className="type-label text-silver">{c.responseLabel}</dt>
              <dd className="mt-2 text-platinum first-letter:uppercase">{familyService.responseTime}</dd>
            </div>
            <div className="bg-obsidian p-5">
              <dt className="type-label text-silver">{c.staffLabel}</dt>
              <dd className="mt-2 text-platinum">
                <SuppliedText value={familyService.staff} />
              </dd>
            </div>
          </dl>
          <h3 className="type-h3 mt-16">{c.beforeHeading}</h3>
          <div className="mt-6">
            <RuleList items={c.before} />
          </div>
          <ButtonLink href={accountRoutes.portalNew.path} className="mt-12">
            {c.questionCta}
          </ButtonLink>
        </PageSection>
        <PageSection id="contact-form" heading={c.portalHeading}>
          <p className="max-w-(--measure-body) text-silver">{c.portal}</p>
          <ButtonLink href={routes.contact.path} variant="secondary" className="mt-10">
            {c.portalCta}
          </ButtonLink>
        </PageSection>
      </div>
    </>
  );
}
