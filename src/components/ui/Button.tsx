import Link from "next/link";
import type { Route } from "next";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";
import type { IconName } from "./icons";

export type ButtonVariant = "primary" | "secondary" | "quiet";
export type ButtonSize = "sm" | "md";
/** Forces a visual state; only for documenting states on the style page. */
export type ForcedState = "hover" | "active" | "focus";

type StyleOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  forceState?: ForcedState;
};

/**
 * Primary: the one action that moves the visitor forward. One per screen.
 * Gold, because gold is light that has landed.
 * Secondary: an alternative. Quiet: back, skip, cancel.
 * Sentence case. No arrows; an icon only when it adds meaning (download, external).
 */
export function buttonClasses({ variant = "primary", size = "md", fullWidth, forceState }: StyleOptions = {}) {
  const base =
    "group/button relative inline-flex select-none items-center justify-center gap-2.5 rounded-control font-body font-semibold tracking-[0.01em] no-underline transition-[background-color,border-color,color] duration-(--duration-micro) ease-standard disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:opacity-40";
  const sizes: Record<ButtonSize, string> = {
    sm: "min-h-10 px-4 text-[0.875rem] whitespace-nowrap",
    md: "min-h-14 px-6 text-[0.9375rem] md:min-h-12",
  };
  const variants: Record<ButtonVariant, string> = {
    primary: "bg-gold text-obsidian hover:bg-gold-300 active:bg-gold-700",
    secondary:
      "border border-hairline-strong text-platinum hover:border-hairline-emphasis hover:bg-hairline-subtle active:bg-hairline",
    quiet: "px-1 text-silver underline-offset-4 hover:text-platinum hover:underline active:text-platinum",
  };
  const forced: Record<ButtonVariant, Record<ForcedState, string>> = {
    primary: { hover: "bg-gold-300", active: "bg-gold-700", focus: "outline-2 outline-offset-2 outline-gold" },
    secondary: {
      hover: "border-hairline-emphasis bg-hairline-subtle",
      active: "bg-hairline",
      focus: "outline-2 outline-offset-2 outline-gold",
    },
    quiet: {
      hover: "text-platinum underline",
      active: "text-platinum",
      focus: "outline-2 outline-offset-2 outline-gold",
    },
  };
  return cx(
    base,
    sizes[size],
    variants[variant],
    variant === "quiet" && "min-h-0 px-1",
    fullWidth && "w-full",
    forceState && forced[variant][forceState],
  );
}

type Shared = StyleOptions & {
  icon?: IconName;
  iconPosition?: "start" | "end";
  children: ReactNode;
};

function Content({ icon, iconPosition = "end", children }: Pick<Shared, "icon" | "iconPosition" | "children">) {
  const glyph = icon ? <Icon name={icon} size={18} className="shrink-0" /> : null;
  return (
    <>
      {iconPosition === "start" && glyph}
      <span>{children}</span>
      {iconPosition === "end" && glyph}
    </>
  );
}

type ButtonProps = Shared &
  Omit<ComponentProps<"button">, "children"> & {
    /** Replaces the label while an action runs. The width stays the same. */
    loading?: boolean;
    loadingLabel?: string;
  };

export function Button({
  variant,
  size,
  fullWidth,
  forceState,
  icon,
  iconPosition,
  loading,
  loadingLabel = "Working",
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(buttonClasses({ variant, size, fullWidth, forceState }), className)}
      aria-busy={loading || undefined}
      {...rest}
    >
      {/* Both labels share one grid cell, so the width never jumps. */}
      <span className="grid">
        <span
          className={cx(
            "col-start-1 row-start-1 inline-flex items-center justify-center gap-2.5",
            loading && "invisible",
          )}
        >
          <Content icon={icon} iconPosition={iconPosition}>
            {children}
          </Content>
        </span>
        {loading && (
          <span className="col-start-1 row-start-1 inline-flex items-center justify-center" role="status">
            {loadingLabel}…
          </span>
        )}
      </span>
    </button>
  );
}

type ButtonLinkProps = Shared & Omit<ComponentProps<typeof Link>, "children" | "href"> & { href: Route | string };

export function ButtonLink({
  variant,
  size,
  fullWidth,
  forceState,
  icon,
  iconPosition,
  className,
  children,
  href,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      href={href as Route}
      className={cx(buttonClasses({ variant, size, fullWidth, forceState }), className)}
      {...rest}
    >
      <Content icon={icon} iconPosition={iconPosition}>
        {children}
      </Content>
    </Link>
  );
}
