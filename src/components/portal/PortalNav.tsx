"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import type { PortalNavItem } from "@/config/routes";
import { cx } from "@/lib/cx";
import { useCounts } from "./Live";
import { Count } from "./ui";

/** The item for this address: the longest one that matches. */
function currentItem(pathname: string, items: readonly PortalNavItem[], root: string) {
  return items
    .filter((i) => (i.href === root ? pathname === root : pathname === i.href || pathname.startsWith(`${i.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0];
}

/**
 * The portal's own navigation: a sidebar on wide screens and a menu that
 * opens in place on phones and tablets.
 */
export function PortalNav({ items, root, label }: { items: readonly PortalNavItem[]; root: string; label: string }) {
  const pathname = usePathname();
  const counts = useCounts();
  const menu = useRef<HTMLDetailsElement>(null);
  const current = currentItem(pathname, items, root);
  const waiting = (counts?.messages ?? 0) + (counts?.notifications ?? 0);

  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);

  const list = (
    <>
      <ul className="space-y-0.5">
        {items.map((item) => {
          const active = item === current;
          return (
            <li key={item.href}>
              <Link
                href={item.href as Route}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "relative flex min-h-11 items-center justify-between gap-3 px-4 text-[0.9375rem] no-underline transition-colors duration-(--duration-micro) focus-visible:outline-2 focus-visible:outline-gold",
                  active
                    ? "bg-command font-semibold text-platinum before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-gold"
                    : "text-silver hover:bg-forest hover:text-platinum",
                )}
              >
                {item.label}
                {item.badge && <Count value={counts?.[item.badge] ?? 0} label="unread" />}
              </Link>
            </li>
          );
        })}
        {root === "/portal" && counts?.team && (
          <li>
            <Link
              href={"/admin" as Route}
              className="flex min-h-11 items-center px-4 text-[0.9375rem] text-silver no-underline hover:bg-forest hover:text-platinum"
            >
              Administration
            </Link>
          </li>
        )}
      </ul>
      <form action="/portal/sign-out" method="post" className="mt-3 border-t border-hairline pt-3">
        <button
          type="submit"
          className="flex min-h-11 w-full items-center px-4 text-left text-[0.9375rem] text-silver hover:text-platinum"
        >
          Sign out
        </button>
      </form>
    </>
  );

  return (
    <>
      <nav aria-label={label} className="sticky top-24 max-lg:hidden">
        <p className="type-label mb-4 px-4 text-gold">{label}</p>
        {list}
      </nav>
      <details ref={menu} className="group border border-hairline-strong bg-forest lg:hidden">
        <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 px-4 font-semibold text-platinum [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 items-center gap-3">
            <Icon name="menu" size={20} className="shrink-0 text-gold" />
            <span className="truncate">{current?.label ?? label}</span>
          </span>
          <span className="flex items-center gap-3">
            <Count value={waiting} label="unread messages and notifications" />
            <Icon name="chevron-down" size={20} className="text-silver transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <nav aria-label={label} className="border-t border-hairline py-3">
          {list}
        </nav>
      </details>
    </>
  );
}
