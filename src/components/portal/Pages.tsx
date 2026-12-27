import { pageSize } from "@/lib/portal/data";
import { TextA } from "./ui";

/** "Showing 26 to 50 of 61", with links to the pages either side. */
export function Pages({
  page,
  total,
  size = pageSize,
  hrefFor,
}: {
  page: number;
  total: number;
  size?: number;
  hrefFor: (page: number) => string;
}) {
  if (total <= size && page === 1) return null;
  const first = (page - 1) * size + 1;
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-4 text-[0.9375rem] text-silver">
      <p>
        Showing {first} to {Math.min(page * size, total)} of {total}
      </p>
      <p className="flex gap-6">
        {page > 1 && <TextA href={hrefFor(page - 1)}>Previous</TextA>}
        {page * size < total && <TextA href={hrefFor(page + 1)}>Next</TextA>}
      </p>
    </nav>
  );
}

export function pageNumber(value: unknown): number {
  const n = typeof value === "string" ? Number(value) : 1;
  return Number.isInteger(n) && n > 0 && n < 10_000 ? n : 1;
}

/** An address with only the filters that are set. */
export function withQuery(base: string, query: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query))
    if (v !== undefined && v !== "" && !(k === "page" && v === 1)) params.set(k, String(v));
  return params.size ? `${base}?${params}` : base;
}
