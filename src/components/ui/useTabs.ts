"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

/**
 * WAI-ARIA tabs with automatic activation: arrow keys move and select,
 * Home/End jump to the ends. Returns ids and props for tabs and panel.
 * `changed` turns true after the first change, so panels animate on a
 * person's action, never on page load.
 */
export function useTabs(count: number, initial = 0) {
  const [index, setIndex] = useState(initial);
  const [changed, setChanged] = useState(false);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const base = useId();

  const select = (next: number, focus = false) => {
    setIndex(next);
    setChanged(true);
    if (focus) refs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowRight: (index + 1) % count,
      ArrowDown: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      ArrowUp: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    select(keys[e.key], true);
  };

  const tab = (i: number) => ({
    ref: (el: HTMLButtonElement | null) => {
      refs.current[i] = el;
    },
    id: `${base}-tab-${i}`,
    role: "tab" as const,
    type: "button" as const,
    "aria-selected": i === index,
    "aria-controls": `${base}-panel`,
    tabIndex: i === index ? 0 : -1,
    onClick: () => select(i),
    onKeyDown,
  });

  const panel = {
    id: `${base}-panel`,
    role: "tabpanel" as const,
    "aria-labelledby": `${base}-tab-${index}`,
    tabIndex: 0,
  };

  return { index, changed, tab, panel };
}
