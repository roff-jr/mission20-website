import type { ReactNode } from "react";
import type { Cited } from "@/copy/family";
import { Cites } from "./Cites";

/** Numbered steps, each with its sources. Used for procedures that happen in order. */
export function Steps({ steps }: { steps: ReadonlyArray<Cited & { title: string }> }) {
  return (
    <ol className="grid max-w-(--measure-body) gap-10">
      {steps.map((s, i) => (
        <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4">
          <span aria-hidden="true" className="type-data pt-0.5 text-silver">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            <h3 className="font-semibold text-platinum">{s.title}</h3>
            <p className="mt-2 text-silver">{s.text}</p>
            <Cites ids={s.sources} />
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Statements that aren't a sequence, each with its sources. */
export function CitedList({ items, marker = "rule" }: { items: readonly Cited[]; marker?: "rule" | "none" }) {
  return (
    <ul className="grid max-w-(--measure-body) gap-6">
      {items.map((s) => (
        <li key={s.text} className="flex gap-4">
          {marker === "rule" && (
            <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-hairline-emphasis" />
          )}
          <div>
            <p className="text-silver">{s.text}</p>
            <Cites ids={s.sources} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A plain list with the site's hairline marker. */
export function RuleList({ items }: { items: readonly ReactNode[] }) {
  return (
    <ul className="grid max-w-(--measure-body) gap-3 text-silver">
      {items.map((d, i) => (
        <li key={i} className="flex gap-4">
          <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-hairline-emphasis" />
          <span>{d}</span>
        </li>
      ))}
    </ul>
  );
}

/** Pairs of term and explanation, each with sources, in two columns on wide screens. */
export function CitedTerms({ items }: { items: ReadonlyArray<Cited & { name: string }> }) {
  return (
    <dl className="grid gap-px border border-hairline bg-hairline md:grid-cols-2">
      {items.map((k) => (
        <div key={k.name} className="bg-obsidian p-6">
          <dt className="font-semibold text-platinum">{k.name}</dt>
          <dd className="mt-3 text-[0.9375rem] text-silver">
            {k.text}
            <Cites ids={k.sources} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
