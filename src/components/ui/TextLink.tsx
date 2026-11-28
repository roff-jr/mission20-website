import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";

/**
 * Inline link. A quiet underline at rest; the underline turns gold on hover
 * (light lands where you point). External links show the external icon and
 * say so to screen readers; they open in the same tab.
 */
export function TextLink({
  href,
  children,
  external,
  className,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
}) {
  const classes = cx(
    "text-platinum underline decoration-hairline-emphasis decoration-1 underline-offset-4 transition-colors duration-(--duration-micro) hover:decoration-gold",
    className,
  );
  if (external) {
    return (
      <a href={href} rel="noopener" className={cx(classes, "inline-flex items-baseline gap-1")}>
        {children}
        <Icon name="external" size={14} className="translate-y-[2px] self-center" />
        <span className="visually-hidden"> (external site)</span>
      </a>
    );
  }
  return (
    <Link href={href as Route} className={classes}>
      {children}
    </Link>
  );
}
