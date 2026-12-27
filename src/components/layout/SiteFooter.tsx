import Link from "next/link";
import type { Route } from "next";
import { Logo } from "@/components/brand/Logo";
import { business } from "@/config/business";
import { company } from "@/config/company";
import { legalDocs, portalEntry, primaryNav } from "@/config/routes";
import { site } from "@/config/site";
import { emailNotice } from "@/copy/consultancy";
import { inquiryHref } from "@/lib/inquiry";

const explore = [...primaryNav, portalEntry].map((r) => ({ href: r.path as string, label: r.navLabel as string }));

function LinkList({ heading, items }: { heading: string; items: Array<{ href: string; label: string }> }) {
  return (
    <nav aria-label={heading}>
      <h2 className="text-[0.8125rem] text-silver">{heading}</h2>
      <ul className="mt-4 space-y-2.5 text-[0.9375rem]">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href as Route}
              prefetch={item.href === portalEntry.path ? false : undefined}
              className="text-platinum/85 no-underline hover:text-platinum hover:underline hover:decoration-gold hover:underline-offset-4"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** `invitation` is the "email us" banner. Portal pages leave it out: people there write on their case. */
export function SiteFooter({ invitation = true }: { invitation?: boolean }) {
  return (
    <footer className="mission-site-footer mt-24 border-t border-hairline">
      {invitation && (
        <div className="mission-footer-banner page-grid">
          <div className="col-span-full lg:col-span-13">
            <span className="type-label text-gold">A CONVERSATION IS A GOOD PLACE TO BEGIN</span>
            <p className="mission-footer-banner__title mt-5">Clarity for the road ahead.</p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-silver">
              Share a brief outline of your concern. Our team can help you understand the appropriate next step and
              whether additional professional support may be relevant.
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-silver">{emailNotice}</p>
          </div>
          <div className="col-span-full flex items-end lg:col-span-6 lg:col-start-15">
            <a href={inquiryHref("General MISSION 20 Inquiry")} className="mission-footer-banner__button">
              Contact MISSION 20 <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      )}
      <div className="page-grid gap-y-12 pt-14 pb-10">
        <div className="col-span-full lg:col-span-7">
          <Logo variant="stacked" height={68} className="text-platinum" />
          <p className="mt-6 max-w-sm text-sm text-silver">{site.secondaryTagline}</p>
          <a
            href={`mailto:${company.email}`}
            className="mt-5 inline-block text-sm font-semibold text-gold no-underline hover:text-platinum"
          >
            {company.email}
          </a>
        </div>
        <div className="col-span-2 md:col-span-3 lg:col-span-4 lg:col-start-9">
          <LinkList heading="Explore" items={explore} />
        </div>
        <div className="col-span-2 md:col-span-3 lg:col-span-3">
          <LinkList
            heading="Legal"
            items={legalDocs.map((doc) => ({ href: `/legal/${doc.slug}`, label: doc.title }))}
          />
        </div>
        <div className="col-span-full border-t border-hairline pt-7 text-xs leading-relaxed text-silver lg:col-span-18">
          <p>{business.independence.full}</p>
          <p className="mt-3">
            MISSION 20 is a consultancy, not a law firm or military authority. It does not guarantee leave, retirement,
            medical separation or benefits decisions. Any legal advice or representation is provided by an independent
            attorney under a separate engagement.
          </p>
        </div>
      </div>
    </footer>
  );
}
