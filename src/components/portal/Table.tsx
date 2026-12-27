import type { ReactNode } from "react";

/** A table on wide screens. On phones each row becomes a card with its own labels. */
export function Table({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: readonly string[];
  rows: ReadonlyArray<{ key: string; cells: ReactNode[] }>;
}) {
  return (
    <table className="w-full border-collapse text-left text-[0.9375rem] max-lg:block">
      <caption className="sr-only">{caption}</caption>
      <thead className="max-lg:sr-only">
        <tr className="border-b border-hairline-strong">
          {columns.map((c) => (
            <th key={c} scope="col" className="py-3 pr-5 text-[0.875rem] font-normal text-silver">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-lg:block max-lg:space-y-4">
        {rows.map((row) => (
          <tr
            key={row.key}
            className="align-top max-lg:block max-lg:border max-lg:border-hairline max-lg:bg-forest max-lg:p-4 lg:border-b lg:border-hairline"
          >
            {row.cells.map((cell, i) => (
              <td
                key={columns[i]}
                className="text-platinum max-lg:flex max-lg:justify-between max-lg:gap-6 max-lg:py-1.5 max-lg:text-right lg:py-4 lg:pr-5"
              >
                <span aria-hidden="true" className="shrink-0 text-[0.875rem] text-silver lg:hidden">
                  {columns[i]}
                </span>
                <span className="min-w-0 break-words">{cell}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
