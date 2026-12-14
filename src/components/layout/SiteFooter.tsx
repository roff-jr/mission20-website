import Link from "next/link";
import type { Route } from "next";
import { Logo } from "@/components/brand/Logo";
import { SuppliedEmail, SuppliedText } from "@/components/ui/Placeholder";
import { business } from "@/config/business";
import { company } from "@/config/company";
import { disclaimers } from "@/config/disclaimers";
import { legalDocs, primaryNav, routes } from "@/config/routes";
import { site } from "@/config/site";

const explore = [
  ...primaryNav.map((r) => ({ href: r.path, label: r.navLabel })),
  { href: routes.about.path, label: "About" },
  { href: routes.contact.path, label: "Contact" },
  { href: routes.methodology.path, label: "Methodology" },
];

function LinkList({ heading, items }: { heading: string; items: Array<{ href: string; label: string }> }) {
  return (
    <nav aria-label={heading}>
      <h2 className="text-[0.8125rem] text-silver">{heading}</h2>
      <ul className="mt-4 space-y-2.5 text-[0.9375rem]">
        {items.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href as Route}
              className="text-platinum/85 no-underline hover:text-platinum hover:underline hover:decoration-gold hover:underline-offset-4"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * A colophon rather than a link farm: the stacked lockup, two short link
 * lists, the company's (still to be supplied) details, and the statements
 * that keep MISSION 20 honest: independence and the limits of education.
 */
export function SiteFooter() {
  return (
    <footer className="mt-40 border-t border-hairline">
      <div className="page-grid gap-y-14 pt-16 pb-12">
        <div className="col-span-full lg:col-span-7">
          <Logo variant="stacked" height={68} className="text-platinum" />
          <p className="mt-8 text-silver">{site.secondaryTagline}</p>
        </div>

        <div className="col-span-2 md:col-span-3 lg:col-span-4 lg:col-start-9">
          <LinkList heading="Explore" items={explore} />
        </div>
        <div className="col-span-2 md:col-span-3 lg:col-span-3">
          <LinkList heading="Legal" items={legalDocs.map((d) => ({ href: `/legal/${d.slug}`, label: d.title }))} />
        </div>

        <div className="col-span-full md:col-span-4 lg:col-span-5">
          <h2 className="text-[0.8125rem] text-silver">Company</h2>
          <address className="mt-4 space-y-2 text-[0.9375rem] text-platinum/85 not-italic">
            <p>
              <SuppliedText value={company.legalName} />
            </p>
            <p>
              <SuppliedText value={company.address} />
            </p>
            <p>
              <SuppliedText value={company.phone} />
            </p>
            <p>
              <SuppliedEmail value={company.email} />
            </p>
            <p>
              <SuppliedText value={company.licenseInformation} />
            </p>
          </address>
        </div>

        <div className="col-span-full grid gap-4 border-t border-hairline pt-8 text-[0.8125rem] leading-relaxed text-silver lg:col-span-14">
          <p>{business.independence.full}</p>
          <p>{disclaimers.generalEducation.text}</p>
          {business.requiredDisclosures.length > 0 && (
            <ul className="flex flex-wrap gap-6">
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
