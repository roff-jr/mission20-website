import { icons, type IconDef, type IconName } from "./icons";

type IconProps = {
  name: IconName;
  size?: number;
  /** Accessible name. Omit for decorative icons next to visible text. */
  title?: string;
  className?: string;
};

export function Icon({ name, size = 20, title, className }: IconProps) {
  const def: IconDef = icons[name];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {def.paths.map((d) => (
        <path key={d} d={d} />
      ))}
      {def.circles?.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}-${r}`} cx={cx} cy={cy} r={r} />
      ))}
    </svg>
  );
}
