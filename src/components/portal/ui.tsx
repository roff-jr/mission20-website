import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/components/ui/icons";
import { StatusLamp } from "@/components/ui/Status";
import { caseStatusLabel, caseStatusLamp, isCaseStatus } from "@/config/portal";
import { cx } from "@/lib/cx";

/** Building blocks shared by the applicant portal and the administrator pages. */

export function PortalPage({
  title,
  lead,
  actions,
  children,
}: {
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-b border-hairline pb-7">
        <div className="min-w-0 space-y-3">
          <h1 className="type-h2 break-words">{title}</h1>
          {lead && <div className="max-w-(--measure-body) text-silver">{lead}</div>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

export function Section({
  id,
  title,
  aside,
  children,
  className,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cx("scroll-mt-28 space-y-5", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id={`${id}-title`} className="type-h3 text-platinum">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("border border-hairline bg-forest p-5 shadow-plate md:p-6", className)}>{children}</div>;
}

/** A dashboard card. The whole card is the link. */
export function LinkCard({
  href,
  icon,
  title,
  children,
  count,
  countLabel,
}: {
  href: string;
  icon: IconName;
  title: string;
  children: ReactNode;
  count?: number;
  /** Read out with the number, such as "unread". */
  countLabel?: string;
}) {
  return (
    <Link
      href={href as Route}
      className="group flex h-full flex-col border border-hairline bg-forest p-5 text-platinum no-underline shadow-plate transition-colors duration-(--duration-micro) hover:border-hairline-emphasis hover:bg-command focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <span className="flex items-start justify-between gap-4">
        <Icon name={icon} size={24} className="text-gold" />
        {count !== undefined && (
          <span
            className={cx(
              "type-data text-[1.375rem] leading-none",
              count ? "text-platinum" : "text-silver group-hover:text-silver-300",
            )}
          >
            {count}
            {countLabel && <span className="sr-only"> {countLabel}</span>}
          </span>
        )}
      </span>
      <span className="mt-6 text-[1.0625rem] font-semibold">{title}</span>
      <span className="mt-1.5 text-[0.9375rem] text-silver group-hover:text-silver-300">{children}</span>
    </Link>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const known = isCaseStatus(status) ? status : null;
  return (
    <span className="inline-flex items-center gap-2.5 border border-hairline-strong bg-ink px-2.5 py-1 text-[0.8125rem] font-semibold whitespace-nowrap text-platinum">
      <StatusLamp state={known ? caseStatusLamp[known] : "idle"} />
      {known ? caseStatusLabel[known] : status}
    </span>
  );
}

/** A count of unread things. Hidden at zero. */
export function Count({ value, label }: { value: number; label: string }) {
  if (!value) return null;
  return (
    <span className="inline-flex min-w-6 items-center justify-center rounded-control bg-gold px-1.5 text-[0.8125rem] leading-6 font-semibold text-obsidian tabular-nums">
      {value > 99 ? "99+" : value}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="border border-dashed border-hairline-strong px-6 py-10 text-center text-silver">
      <p className="mx-auto max-w-(--measure-body)">{children}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

/** Label and value pairs. */
export function Facts({
  items,
  columns = 2,
}: {
  items: ReadonlyArray<{ label: string; value: ReactNode } | null | false>;
  columns?: 1 | 2 | 3;
}) {
  return (
    <dl
      className={cx(
        "grid gap-x-8 gap-y-5",
        columns === 2 && "md:grid-cols-2",
        columns === 3 && "md:grid-cols-2 xl:grid-cols-3",
      )}
    >
      {items.map(
        (item) =>
          item && (
            <div key={item.label} className="min-w-0">
              <dt className="text-[0.875rem] text-silver">{item.label}</dt>
              <dd className="mt-1 break-words text-platinum">{item.value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

export function TextA({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href as Route}
      className={cx(
        "text-platinum underline decoration-hairline-emphasis underline-offset-4 hover:decoration-gold",
        className,
      )}
    >
      {children}
    </Link>
  );
}

/** Holds the page's place while the session and the records load. */
export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="h-9 w-2/3 max-w-sm bg-hairline-subtle" />
      <div aria-hidden="true" className="grid gap-4 md:grid-cols-2">
        <div className="h-32 border border-hairline bg-forest" />
        <div className="h-32 border border-hairline bg-forest" />
      </div>
    </div>
  );
}
