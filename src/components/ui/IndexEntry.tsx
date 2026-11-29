import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";
import { TitleBlock } from "./TitleBlock";

/**
 * A catalogue entry, used instead of cards for lists of resources: an index
 * code, a title, one line of summary and a title block. On hover a single
 * gold line appears at the left edge, light landing on the entry.
 */
export function IndexEntry({
  href,
  code,
  title,
  summary,
  meta,
}: {
  href: string;
  code: string;
  title: string;
  summary: string;
  meta?: ReadonlyArray<{ label: string; value: ReactNode }>;
}) {
  return (
    <article className="group relative grid gap-x-6 gap-y-3 py-6 md:grid-cols-[5rem_1fr]">
      <span
        aria-hidden="true"
        className="absolute top-6 bottom-6 -left-4 w-px origin-top scale-y-0 bg-gold transition-transform duration-(--duration-ui) ease-standard group-focus-within:scale-y-100 group-hover:scale-y-100 motion-reduce:transition-none"
      />
      <p className="type-data pt-1 text-silver">{code}</p>
      <div>
        <h3 className="type-h3">
          <Link
            href={href as Route}
            className="text-platinum no-underline after:absolute after:inset-0 group-hover:underline group-hover:decoration-hairline-emphasis group-hover:underline-offset-4"
          >
            {title}
          </Link>
        </h3>
        <p className="mt-2 max-w-(--measure-body) text-silver">{summary}</p>
        {meta && meta.length > 0 && <TitleBlock items={meta} columns={3} className="mt-4 max-w-xl" />}
      </div>
    </article>
  );
}
