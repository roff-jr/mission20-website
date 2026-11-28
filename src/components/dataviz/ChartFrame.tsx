import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Every chart: a plain-language summary first (the conclusion, in words), the
 * chart itself (decorative to assistive tech), a table alternative, and any
 * note about the figures (example data, assumptions).
 */
export function ChartFrame({
  summary,
  table,
  note,
  children,
  className,
}: {
  summary: ReactNode;
  table: { caption: string; columns: string[]; rows: Array<Array<ReactNode>> };
  note?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure className={cx("space-y-6", className)}>
      <figcaption className="type-lead max-w-(--measure-lead) text-platinum">{summary}</figcaption>
      <div aria-hidden="true">{children}</div>
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        {note && <p className="text-[0.8125rem] text-silver">{note}</p>}
        <details className="group text-[0.875rem]">
          <summary className="cursor-pointer text-silver underline decoration-hairline-emphasis underline-offset-4 hover:text-platinum">
            <span className="group-open:hidden">View as table</span>
            <span className="hidden group-open:inline">Hide table</span>
          </summary>
          <table className="mt-4 w-full min-w-72 border-collapse text-left">
            <caption className="visually-hidden">{table.caption}</caption>
            <thead>
              <tr>
                {table.columns.map((c) => (
                  <th
                    key={c}
                    scope="col"
                    className="border-b border-hairline-strong py-2 pr-6 font-semibold text-platinum"
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td
                      key={j}
                      className={cx("border-b border-hairline py-2 pr-6 text-platinum/90", j > 0 && "tabular-nums")}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    </figure>
  );
}
