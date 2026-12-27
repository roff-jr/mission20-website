import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { business } from "@/config/business";
import { routes } from "@/config/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.about);

export default function AboutPage() {
  return (
    <>
      <PageHeader
        label={routes.about.label}
        heading="A steady guide through complicated processes."
        lead="MISSION 20 exists to help military members and the people who care about them understand the procedures and options that may apply when retirement, leave, benefits or a family emergency becomes difficult to navigate."
      />
      <div className="space-y-24 pt-20 pb-40">
        <PageSection id="mission" heading="Our mission">
          <div className="grid max-w-(--measure-body) gap-5 text-silver">
            <p>
              MISSION 20 is an independent military retirement and legal assistance consultancy. We help service
              members, spouses, relatives and loved ones understand administrative processes, organize questions and
              identify practical next steps.
            </p>
            <p>
              We believe the first step should be straightforward. You can contact us by email, explain the general
              nature of your concern and learn what kind of support may be appropriate before deciding whether to
              proceed.
            </p>
          </div>
        </PageSection>
        <PageSection id="legal" heading="How attorney support works">
          <div className="grid max-w-(--measure-body) gap-5 text-silver">
            <p>
              MISSION 20 is not a law firm and does not itself provide legal representation. When a matter requires
              legal advice or representation, we can coordinate with an independent attorney who is appropriately
              licensed for the relevant jurisdiction.
            </p>
            <p>
              Any attorney-client relationship is established directly between the client and the attorney under a
              separate engagement agreement. The attorney independently determines whether they can accept the matter
              and what services they can provide.
            </p>
          </div>
        </PageSection>
        <PageSection id="independence" heading="Our independence">
          <p className="max-w-(--measure-body) text-silver">{business.independence.full}</p>
        </PageSection>
        <PageSection id="limits" heading="What we cannot do">
          <ul className="grid max-w-(--measure-body) gap-4 text-silver">
            <li>We cannot approve leave, retirement, medical separation or military benefits.</li>
            <li>
              We cannot override a service member&rsquo;s wishes, bypass command or replace official military
              procedures.
            </li>
            <li>We do not guarantee that a request will be accepted or that a particular outcome will be achieved.</li>
            <li>We do not claim to be a government agency, military command office or law firm.</li>
          </ul>
        </PageSection>
      </div>
    </>
  );
}
