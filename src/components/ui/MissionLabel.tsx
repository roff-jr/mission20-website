import { cx } from "@/lib/cx";

/**
 * Marks a section that is part of the mission sequence (the seven journey
 * sections, the timeline stages). Not a generic eyebrow: if the content is not
 * a step in the sequence, it gets no label.
 */
export function MissionLabel({
  number,
  name,
  className,
}: {
  /** "01"–"06", or omitted for the briefing and debrief. */
  number?: string;
  /** The journey verb, e.g. "Understand". Rendered uppercase. */
  name: string;
  className?: string;
}) {
  return (
    <p className={cx("type-label flex flex-col gap-1.5", className)}>
      {number && <span className="text-platinum">Mission {number}</span>}
      <span className="text-silver">{name}</span>
    </p>
  );
}
