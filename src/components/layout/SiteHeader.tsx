import Link from "next/link";
import type { Route } from "next";
import { Wordmark } from "@/components/brand/Wordmark";
import { primaryNav, routes } from "@/config/routes";
import { NavLink } from "./NavLink";

/**
 * Phase 01 header: correct structure and links only. Phase 02 designs the
 * navigation (scroll states, position label, mobile menu).
 */
export function SiteHeader() {
  return (
    <header className="border-b border-hairline">
      <div className="page-grid items-center py-4">
        <Link href="/" className="col-span-2 no-underline md:col-span-3 lg:col-span-5" aria-label="MISSION 20, home">
          <Wordmark />
        </Link>
        <nav aria-label="Primary" className="hidden lg:col-span-11 lg:block">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {primaryNav.map((r) => (
              <li key={r.path}>
                <NavLink href={r.path as Route}>{r.navLabel}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="col-span-2 flex items-center justify-end gap-5 md:col-span-7 lg:col-span-4">
          {/* Interim until the Phase 02 menu: jumps to the full navigation in the footer. */}
          <a href="#site-navigation" className="type-label text-silver no-underline hover:text-platinum lg:hidden">
            Menu
          </a>
          <Link
            href={routes.calculator.path}
            className="type-label hidden min-h-11 items-center border whitespace-nowrap md:inline-flex border-hairline-strong px-4 text-platinum no-underline transition-colors duration-(--duration-micro) hover:border-gold"
          >
            Start your mission
          </Link>
        </div>
      </div>
    </header>
  );
}
