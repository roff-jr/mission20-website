import type { ReactNode } from "react";
import { MarginLog } from "@/components/layout/MarginLog";

/** One chapter of the standards document. */
export function SystemSection({
  id,
  number,
  title,
  intro,
  children,
  fullWidth,
}: {
  id: string;
  number: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
  /** Specimens that must render at true page width (e.g. the navigation bar). */
  fullWidth?: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-hairline pt-14 pb-24">
      <MarginLog
        as="div"
        wide
        aside={
          <p className="type-label flex gap-4 text-silver lg:sticky lg:top-24">
            <span className="text-platinum">{number}</span>
            {title}
          </p>
        }
      >
        <h2 id={`${id}-title`} className="type-h2 max-w-[20ch]">
          {title}
        </h2>
        <div className="mt-5 max-w-(--measure-body) text-silver">{intro}</div>
        <div className="mt-14">{children}</div>
      </MarginLog>
      {fullWidth && <div className="mt-14 space-y-12">{fullWidth}</div>}
    </section>
  );
}

/** A labelled specimen inside a section. */
export function Specimen({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="mb-4 text-[0.8125rem] text-silver">{label}</p>
      {children}
    </div>
  );
}

export function Rules({ items }: { items: ReactNode[] }) {
  return (
    <ul className="max-w-(--measure-body) space-y-2.5 text-[0.9375rem] text-platinum/90">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.75em] h-px w-3 shrink-0 bg-hairline-emphasis" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** A table that may scroll sideways on phones: focusable and named, so keyboard users can scroll it. */
export function ScrollRegion({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto">
      {children}
    </div>
  );
}
