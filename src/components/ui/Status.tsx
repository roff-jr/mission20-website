import { cx } from "@/lib/cx";

/**
 * System states. The status word is always shown next to the lamp; colour
 * never carries meaning on its own.
 *   pending  · amber outline      nothing has happened yet
 *   review   · amber, half filled  needs attention now
 *   ready    · gold outline        prepared, not yet done
 *   complete · gold filled        done
 *   ahead    · gold outline        the future: open, not pending
 *   idle     · hairline outline    not reached yet (steps in a sequence)
 */
export type StatusState = "pending" | "review" | "ready" | "complete" | "ahead" | "idle";

const lamp: Record<StatusState, string> = {
  pending: "border-amber",
  review: "border-amber bg-[linear-gradient(90deg,var(--color-amber)_50%,transparent_50%)]",
  ready: "border-gold",
  complete: "border-gold bg-gold",
  ahead: "border-gold",
  idle: "border-hairline-emphasis",
};

const word: Record<StatusState, string> = {
  pending: "text-amber",
  review: "text-amber",
  ready: "text-gold",
  complete: "text-gold",
  ahead: "text-gold",
  idle: "text-silver",
};

export function StatusLamp({ state, className }: { state: StatusState; className?: string }) {
  return (
    <span aria-hidden="true" className={cx("inline-block size-2 shrink-0 border-[1.5px]", lamp[state], className)} />
  );
}

/** One row of a status board: LABEL ........ STATUS ■ */
export function StatusRow({ label, state, status }: { label: string; state: StatusState; status: string }) {
  return (
    <div className="flex items-baseline gap-3 py-2">
      <dt className="type-label flex min-w-0 flex-1 items-baseline gap-3 text-platinum">
        <span className="shrink-0">{label}</span>
        <span
          aria-hidden="true"
          className="min-w-6 flex-1 translate-y-[-3px] border-b border-dotted border-hairline-strong"
        />
      </dt>
      <dd className={cx("type-label flex shrink-0 items-center gap-2.5", word[state])}>
        {status}
        <StatusLamp state={state} className="translate-y-[-1px]" />
      </dd>
    </div>
  );
}

/** The mission panel: a status board for the retirement mission. */
export function MissionPanel({
  title,
  status,
  rows,
  className,
}: {
  title: string;
  status?: string;
  rows: ReadonlyArray<{ label: string; state: StatusState; status: string }>;
  className?: string;
}) {
  return (
    <section
      aria-label={title}
      className={cx("border border-hairline bg-forest/80 px-6 pt-5 pb-4 shadow-plate", className)}
    >
      <header className="mb-3 border-b border-hairline pb-4">
        <p className="type-label text-platinum">{title}</p>
        {status && <p className="type-label mt-2 text-silver">{status}</p>}
      </header>
      <dl>
        {rows.map((r) => (
          <StatusRow key={r.label} {...r} />
        ))}
      </dl>
    </section>
  );
}
