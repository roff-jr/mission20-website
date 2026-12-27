import Link from "next/link";
import { PageHeader, PageSection } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { company } from "@/config/company";
import { routes } from "@/config/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.contact);

export default function ContactPage() {
  const subject = encodeURIComponent("General MISSION 20 Inquiry");
  const body = encodeURIComponent(
    "Hello MISSION 20,\n\nI would like to ask about your assistance services. Please let me know the appropriate next steps.\n\nThank you.",
  );
  const mailto = `mailto:${company.email}?subject=${subject}&body=${body}`;

  return (
    <>
      <PageHeader
        label={routes.contact.label}
        heading="Start with a conversation."
        lead="Tell us, in general terms, what kind of military retirement or assistance question you have. You do not need to complete an online application to make an initial inquiry."
      />
      <div className="space-y-24 pt-20 pb-40">
        <PageSection id="email" heading="Email the MISSION 20 team">
          <div className="max-w-2xl border border-hairline bg-forest p-8">
            <p className="text-silver">
              Select the button below to open a new email addressed to our team. Include only a brief description of the
              assistance you are looking for. An email to MISSION 20 is not an official military application or request.
            </p>
            <a
              href={mailto}
              className="mt-7 inline-flex min-h-12 items-center justify-center bg-gold px-7 py-3 text-sm font-semibold text-obsidian no-underline hover:bg-gold-300"
            >
              Email {company.email}{" "}
              <span aria-hidden="true" className="ml-3">
                ↗
              </span>
            </a>
          </div>
        </PageSection>
        <PageSection id="apply" heading="Or apply online">
          <div className="max-w-2xl border border-hairline bg-forest p-8">
            <p className="text-silver">
              Open an account in the applicant portal to send an application for yourself or for a family member. You
              get a case number, a private place to write to our team and add documents, and a record of where your case
              stands.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
              <ButtonLink href="/portal/register" prefetch={false} variant="secondary">
                Create an account
              </ButtonLink>
              <Link href="/portal/sign-in" prefetch={false} className="text-sm font-semibold text-platinum">
                Sign in
              </Link>
            </div>
          </div>
        </PageSection>
        <PageSection id="next" heading="What happens after you contact us">
          <ol className="grid max-w-2xl gap-5 text-silver">
            <li>
              <strong className="text-platinum">01. Initial review.</strong> Our team reviews your inquiry and may ask a
              few clarifying questions.
            </li>
            <li>
              <strong className="text-platinum">02. Explanation.</strong> We explain the general process, potential
              support options and whether independent attorney involvement may be appropriate.
            </li>
            <li>
              <strong className="text-platinum">03. Your decision.</strong> If you choose to proceed, we explain the
              proposed scope and any engagement terms before work begins.
            </li>
          </ol>
        </PageSection>
        <PageSection id="privacy" heading="Please protect sensitive information">
          <p className="max-w-2xl text-silver">
            Do not send Social Security numbers, military identification numbers, passwords, account credentials,
            medical records or sensitive service documents in your first email. A family member may contact us for
            general guidance, but official requests and decisions must follow the service member&rsquo;s rights,
            participation and the applicable military approval process. If your case needs documents, you can add them
            privately in the applicant portal.
          </p>
        </PageSection>
      </div>
    </>
  );
}
