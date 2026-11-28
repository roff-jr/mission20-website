import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Metadata as a title block, the labelled cells in the corner of a technical
 * drawing: source, updated, jurisdiction, system. Used instead of strings of
 * values joined by dots. Labels are sentence case; values carry the data.
 */
export function TitleBlock({
  items,
  className,
  columns = 4,
}: {
  items: ReadonlyArray<{ label: string; value: ReactNode }>;
  className?: string;
  columns?: 2 | 3 | 4;
}) {
  const cols = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" }[columns];
  return (
    <dl className={cx("grid grid-cols-2 border-t border-l border-hairline", cols, className)}>
      {items.map((item) => (
        <div key={item.label} className="border-r border-b border-hairline px-3 pt-2 pb-2.5">
          <dt className="text-[0.75rem] leading-tight text-silver">{item.label}</dt>
          <dd className="type-data mt-1 text-platinum">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
