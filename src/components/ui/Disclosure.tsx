"use client";

import { useId, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";

/**
 * A heading-level toggle that opens its panel like a drawer: the height
 * grows while the content opens from the seam. Accessible disclosure pattern
 * (button + aria-expanded + controlled region).
 */
export function Disclosure({
  summary,
  tab,
  children,
  defaultOpen = false,
  headingLevel = 3,
  className,
}: {
  summary: ReactNode;
  /** Index tab shown before the summary (vault drawers: "RI", "HC"…). */
  tab?: string;
  children: ReactNode;
  defaultOpen?: boolean;
  headingLevel?: 2 | 3 | 4;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <div className={cx("border-t border-hairline", open && "border-t-gold", className)}>
      <Heading className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="group flex w-full items-center justify-between gap-6 py-5 text-left text-platinum"
        >
          <span className="flex items-center gap-4">
            {tab && (
              <span
                aria-hidden="true"
                className={cx(
                  "type-data inline-flex h-7 w-11 items-center justify-center text-[0.75rem] transition-colors duration-(--duration-micro) [clip-path:polygon(0_0,calc(100%-7px)_0,100%_7px,100%_100%,0_100%)]",
                  open ? "bg-gold text-obsidian" : "bg-hairline-strong text-platinum group-hover:bg-hairline-emphasis",
                )}
              >
                {tab}
              </span>
            )}
            <span className="type-h3">{summary}</span>
          </span>
          <Icon
            name={open ? "minus" : "plus"}
            size={20}
            className="shrink-0 text-silver transition-colors duration-(--duration-micro) group-hover:text-platinum"
          />
        </button>
      </Heading>
      <div
        id={id}
        role="region"
        aria-label={typeof summary === "string" ? summary : undefined}
        inert={!open}
        className="grid transition-[grid-template-rows] duration-(--duration-ui) ease-standard"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div data-state={open ? "open" : "closed"} data-origin="top" className="opening opening-ui pb-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
