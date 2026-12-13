"use client";

import { useId, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/**
 * A family checklist with ticks kept in this browser's local storage.
 *
 * Only ticks are stored: the item text from the copy deck, under one key per
 * list. There is no free text, so nothing a family types can end up on the
 * device or anywhere else. The first render matches the static page (nothing
 * ticked); saved ticks appear once the page is interactive.
 */
const KEY = "m20.family.checklists.v1";
const EVENT = "m20:family-checklists";

type Stored = Record<string, string[]>;

let memory: string | null = null;

function read(): Stored {
  let raw: string | null = memory;
  try {
    raw = window.localStorage.getItem(KEY) ?? memory;
  } catch {
    // Storage can be blocked (private windows, strict settings). Ticks then last for this page view.
  }
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const out: Stored = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (Array.isArray(v)) out[k] = v.filter((x): x is string => typeof x === "string");
    }
    return out;
  } catch {
    return {};
  }
}

function write(next: Stored) {
  const raw = JSON.stringify(next);
  memory = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Kept in memory only.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function snapshot(): string {
  try {
    return window.localStorage.getItem(KEY) ?? memory ?? "";
  } catch {
    return memory ?? "";
  }
}

export function ChecklistView({
  slug,
  items,
  labels,
}: {
  slug: string;
  items: readonly string[];
  labels: { progress: string; clear: string; print: string };
}) {
  const id = useId();
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const ticked = new Set(raw === null ? [] : (read()[slug] ?? []).filter((t) => items.includes(t)));
  const done = ticked.size;

  function toggle(item: string, on: boolean) {
    const all = read();
    const current = new Set((all[slug] ?? []).filter((t) => items.includes(t)));
    if (on) current.add(item);
    else current.delete(item);
    if (current.size) all[slug] = [...current];
    else delete all[slug];
    write(all);
  }

  function clear() {
    const all = read();
    delete all[slug];
    write(all);
  }

  return (
    <div>
      <ul className="grid max-w-(--measure-body) gap-px border border-hairline bg-hairline">
        {items.map((item, i) => (
          <li key={item} className="bg-obsidian">
            <label
              htmlFor={`${id}-${i}`}
              className="flex cursor-pointer items-start gap-4 px-5 py-4 text-platinum print:py-2"
            >
              <span className="relative mt-0.5 inline-flex size-5 shrink-0">
                <input
                  id={`${id}-${i}`}
                  type="checkbox"
                  checked={ticked.has(item)}
                  onChange={(e) => toggle(item, e.target.checked)}
                  className="peer size-5 cursor-pointer appearance-none rounded-control border border-hairline-emphasis bg-ink transition-colors checked:border-gold checked:bg-gold hover:border-platinum focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                />
                <Icon
                  name="check"
                  size={16}
                  className="pointer-events-none absolute top-0.5 left-0.5 text-obsidian opacity-0 peer-checked:opacity-100"
                />
              </span>
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 print:hidden">
        <p role="status" className="type-data text-[0.875rem] text-silver">
          {labels.progress.replace("{done}", String(done)).replace("{total}", String(items.length))}
        </p>
        <Button variant="secondary" size="sm" onClick={() => window.print()}>
          {labels.print}
        </Button>
        <Button variant="quiet" size="sm" onClick={clear} disabled={done === 0}>
          {labels.clear}
        </Button>
      </div>
    </div>
  );
}
