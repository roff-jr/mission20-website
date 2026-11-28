import { isPlaceholder, type Supplied } from "@/lib/placeholder";

/**
 * Visible marker for information MISSION 20 hasn't supplied yet. The launch
 * gate finds these in the built pages and blocks production until they are
 * replaced with real, verified information.
 */
export function PlaceholderToken({ name }: { name: string }) {
  return (
    <span
      data-placeholder={name}
      className="inline-block rounded-control border border-dashed border-amber px-1.5 font-display text-[0.8125rem] tracking-[0.06em] text-amber"
    >
      [{name}]
    </span>
  );
}

/** Renders a supplied value, or its placeholder token. */
export function SuppliedText({ value }: { value: Supplied<string> }) {
  return isPlaceholder(value) ? <PlaceholderToken name={value.__placeholder} /> : <>{value}</>;
}
