import { OfficialSources } from "@/components/content/OfficialSources";
import { Vault } from "@/components/home/Vault";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { ReviewStatus } from "@/components/layout/ReviewStatus";
import { disclaimers } from "@/config/disclaimers";
import { retirementSystems } from "@/config/retirement-systems";
import { routes } from "@/config/routes";
import { benefitsCopy, pagesCopyReview } from "@/copy/pages";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.benefits);

export default function Page() {
  return (
    <>
      <PageHeader label={routes.benefits.label} heading={routes.benefits.title} lead={benefitsCopy.lead} />
      <div className="space-y-32 pt-24 pb-40">
        <PageSection id="config" heading={benefitsCopy.configHeading} lead={benefitsCopy.config}>
          <ul className="grid max-w-2xl gap-px border border-hairline bg-hairline md:grid-cols-2">
            {retirementSystems.map((s) => (
              <li key={s.id} className="bg-obsidian p-5">
                <p className="font-semibold text-platinum">{s.name}</p>
                <p className="mt-1 text-[0.8125rem] text-silver">
                  {s.verified ? "Reviewed" : "Details pending benefits review"}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-(--measure-body) text-[0.875rem] text-silver">{disclaimers.benefitsVerify.text}</p>
        </PageSection>
        <Vault heading={benefitsCopy.vaultHeading} />
        <PageSection id="confirm" heading="Confirm with official sources">
          <div className="grid gap-16">
            <OfficialSources ids={["militaryPay", "dfas", "tricare", "va", "tsp", "militaryOneSource"]} />
            <ReviewStatus review={pagesCopyReview} />
          </div>
        </PageSection>
      </div>
    </>
  );
}
