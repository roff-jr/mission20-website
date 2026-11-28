import Link from "next/link";
import type { Route } from "next";
import { Wordmark } from "@/components/brand/Wordmark";
import { SuppliedText } from "@/components/ui/Placeholder";
import { business } from "@/config/business";
import { company } from "@/config/company";
import { disclaimers } from "@/config/disclaimers";
import { legalDocs, primaryNav, routes } from "@/config/routes";
import { site } from "@/config/site";

const footerLinks = [
  ...primaryNav.map((r) => ({ href: r.path, label: r.navLabel })),
  { href: routes.contact.path, label: "Contact" },
  { href: routes.methodology.path, label: "Methodology" },
];

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-hairline">
      <div className="page-grid gap-y-12 py-16">
        <div className="col-span-full lg:col-span-6">
          <Wordmark />
          <p className="mt-6 max-w-(--measure-lead) text-silver">{site.secondaryTagline}</p>
        </div>

        <nav id="site-navigation" aria-label="Footer" className="col-span-2 md:col-span-3 lg:col-span-4">
          <ul className="space-y-2 text-[0.9375rem]">
            {footerLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href as Route} className="text-silver no-underline hover:text-platinum">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Legal" className="col-span-2 md:col-span-3 lg:col-span-4">
          <ul className="space-y-2 text-[0.9375rem]">
            {legalDocs.map((d) => (
              <li key={d.slug}>
                <Link href={`/legal/${d.slug}` as Route} className="text-silver no-underline hover:text-platinum">
                  {d.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className="col-span-full space-y-2 text-[0.9375rem] text-silver not-italic md:col-span-4 lg:col-span-6">
          <p>
            <SuppliedText value={company.legalName} />
          </p>
          <p>
            <SuppliedText value={company.address} />
          </p>
          <p>
            <SuppliedText value={company.phone} /> · <SuppliedText value={company.email} />
          </p>
          <p>
            <SuppliedText value={company.licenseInformation} />
          </p>
        </address>

        <div className="col-span-full space-y-4 border-t border-hairline pt-8 text-[0.875rem] leading-relaxed text-silver lg:col-start-1 lg:col-end-15">
          <p>{business.independence.full}</p>
          <p>{disclaimers.generalEducation.text}</p>
          {business.requiredDisclosures.length > 0 && (
            <ul className="flex gap-6">
              {business.requiredDisclosures.map((d) => (
                <li key={d.label}>
                  {d.label}: <SuppliedText value={d.href} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
