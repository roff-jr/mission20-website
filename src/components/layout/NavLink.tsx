"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";

/** Navigation link that marks the current section with aria-current. */
export function NavLink({ href, children }: { href: Route; children: React.ReactNode }) {
  const pathname = usePathname();
  const current = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="text-[0.875rem] font-medium text-silver no-underline transition-colors duration-(--duration-micro) hover:text-platinum aria-[current=page]:text-platinum aria-[current=page]:underline aria-[current=page]:decoration-gold"
    >
      {children}
    </Link>
  );
}
