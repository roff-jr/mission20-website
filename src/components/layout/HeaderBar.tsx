"use client";

import Link from "next/link";
import type { Route } from "next";
import { portalEntry } from "@/config/routes";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Supplied } from "@/lib/placeholder";
import { cx } from "@/lib/cx";
import { MobileMenu } from "./MobileMenu";

export type NavItem = { href: string; label: string };

type ScrollState = "top" | "scrolled" | "deep";

/** Longest registered path that matches the current one. */
function sectionLabel(pathname: string, labels: ReadonlyArray<{ path: string; label: string }>) {
  return labels
    .filter((l) => (l.path === "/" ? pathname === "/" : pathname === l.path || pathname.startsWith(`${l.path}/`)))
    .sort((a, b) => b.path.length - a.path.length)[0]?.label;
}

/**
 * The navigation bar. It belongs to the brand system, not a website template:
 * - top of page: transparent, roomy, no border (the scene shows through)
 * - scrolled: compact, the one glass surface on screen, a hairline below
 * - past the first screen: the CTA fills with gold, because by then the page's
 *   own primary action has scrolled away (one gold action per screen)
 * - below the nav breakpoint it hides while you read down and returns when you
 *   scroll up
 * The position label tells you where you are, like a page code in a briefing.
 */
type HeaderBarProps = {
  nav: NavItem[];
  secondary: NavItem[];
  labels: ReadonlyArray<{ path: string; label: string }>;
  /** The way into the applicant portal, shown beside the button. */
  portal?: NavItem;
  cta: NavItem;
  independence: string;
  contact: { phone: Supplied<string>; email: Supplied<string> };
  /** Style page only: render statically in a given scroll state. */
  preview?: ScrollState;
};

export function HeaderBar(props: HeaderBarProps) {
  return <HeaderBarView {...props} pathname={usePathname()} />;
}

/** The same bar before the address is known. Never reads the path, so it can always be prerendered. */
export function HeaderBarPlaceholder(props: HeaderBarProps) {
  return <HeaderBarView {...props} pathname="" />;
}

function HeaderBarView({
  nav,
  secondary,
  labels,
  portal,
  cta,
  independence,
  contact,
  preview,
  pathname,
}: HeaderBarProps & { pathname: string }) {
  const [scrollState, setScroll] = useState<ScrollState>("top");
  const scroll = preview ?? scrollState;
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    if (preview) return;
    let frame = 0;
    const compact = window.matchMedia("(max-width: 74.99rem)");
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScroll(y < 8 ? "top" : y > window.innerHeight * 0.8 ? "deep" : "scrolled");
      const delta = y - last.current;
      if (compact.matches && y > window.innerHeight && delta > 4) setHidden(true);
      else if (delta < -4 || y < window.innerHeight) setHidden(false);
      last.current = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [preview]);

  // One "you are here" at a time: on a page in the navigation, its underline says it.
  const inNav = nav.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  const label = inNav ? undefined : sectionLabel(pathname, labels);
  const onCtaPage = pathname === cta.href;

  return (
    <header
      data-scroll={scroll}
      className={cx(
        preview ? "relative" : "fixed inset-x-0 top-0 z-(--z-nav)",
        "border-b transition-[background-color,border-color,transform] duration-(--duration-ui) ease-standard motion-reduce:transition-none",
        scroll === "top" ? "border-transparent" : "border-hairline bg-obsidian/75 backdrop-blur-glass",
        hidden && !menuOpen && "-translate-y-full",
      )}
    >
      <div
        className={cx(
          "page-grid items-center transition-[padding] duration-(--duration-ui) ease-standard motion-reduce:transition-none",
          scroll === "top" ? "py-5" : "py-3",
        )}
      >
        <div className="col-span-2 flex items-center gap-5 md:col-span-5 lg:col-span-6 nav:col-span-5 xl:col-span-6">
          <Link href="/" aria-label="MISSION 20, home" className="text-platinum">
            <Logo height={20} title="" />
          </Link>
          {label && (
            <span className="type-label hidden items-center gap-5 text-silver xl:flex">
              <span aria-hidden="true" className="h-4 w-px bg-hairline-strong" />
              {label}
            </span>
          )}
        </div>

        <nav aria-label="Primary" className="hidden nav:col-span-8 nav:block">
          <ul className="flex justify-end gap-7">
            {nav.map((item) => {
              const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href as Route}
                    prefetch={item.href === portalEntry.path ? false : undefined}
                    aria-current={current ? "page" : undefined}
                    className="text-[0.875rem] font-medium whitespace-nowrap text-silver no-underline decoration-gold decoration-1 underline-offset-[6px] transition-colors duration-(--duration-micro) hover:text-platinum aria-[current=page]:text-platinum aria-[current=page]:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="col-span-2 flex items-center justify-end gap-4 md:col-span-5 lg:col-span-14 nav:col-span-7 xl:col-span-6">
          {portal && (
            <Link
              href={portal.href as Route}
              prefetch={false}
              aria-current={pathname === portal.href ? "page" : undefined}
              className="text-[0.875rem] font-medium whitespace-nowrap text-platinum no-underline decoration-gold decoration-1 underline-offset-[6px] hover:underline max-nav:hidden"
            >
              {portal.label}
            </Link>
          )}
          {!onCtaPage && (
            <ButtonLink
              href={cta.href}
              size="sm"
              variant={scroll === "deep" ? "primary" : "secondary"}
              className="max-nav:hidden"
            >
              {cta.label}
            </ButtonLink>
          )}
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="-mr-2 inline-flex min-h-11 items-center gap-2.5 px-2 text-[0.875rem] font-semibold text-platinum nav:hidden"
          >
            Menu
            <Icon name="menu" size={20} />
          </button>
        </div>
      </div>

      {!preview && (
        <MobileMenu
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          pathname={pathname}
          nav={nav}
          secondary={secondary}
          cta={cta}
          independence={independence}
          contact={contact}
        />
      )}
    </header>
  );
}
