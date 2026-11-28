import { cx } from "@/lib/cx";

export type Phase = { id: string; label: string; number?: string };

/**
 * Phase lines: the homepage's journey indicator, borrowed from the control
 * lines on an operations map. A vertical rail of ticks on the right edge;
 * each tick is a real link to its section. The current phase carries the
 * gold tick and its label; others reveal their label on hover or focus.
 * (Scroll tracking is wired in Phase 05; `activeId` is controlled.)
 */
export function PhaseRail({
  phases,
  activeId,
  labels = "active",
  className,
}: {
  phases: readonly Phase[];
  activeId?: string;
  /** "active": the current label always shows. "hover": labels only on hover/focus (beside content). */
  labels?: "active" | "hover";
  className?: string;
}) {
  return (
    <nav aria-label="Journey" className={cx("w-56", className)}>
      <ol className="relative flex flex-col gap-3.5 border-r border-hairline pr-0">
        {phases.map((p) => {
          const active = p.id === activeId;
          return (
            <li key={p.id} className="flex justify-end">
              <a
                href={`#${p.id}`}
                aria-current={active ? "step" : undefined}
                className="group flex items-center gap-3 no-underline"
              >
                <span
                  className={cx(
                    "type-label whitespace-nowrap transition-opacity duration-(--duration-micro)",
                    active && labels === "active"
                      ? "text-platinum opacity-100"
                      : cx(
                          "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                          active ? "text-platinum" : "text-silver",
                        ),
                  )}
                >
                  {p.number && <span className="mr-2 text-silver">{p.number}</span>}
                  {p.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cx(
                    "-mr-px h-px transition-[width,background-color] duration-(--duration-ui) ease-standard",
                    active ? "w-6 bg-gold" : "w-3 bg-hairline-emphasis group-hover:w-5 group-hover:bg-platinum",
                  )}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
