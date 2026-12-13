import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * The page's basic composition: a margin log in the left four columns
 * (mission label, metadata) and content from column 5. Asymmetric on purpose.
 * Below 1024px the log sits above the content.
 */
export function MarginLog({
  aside,
  children,
  wide,
  as: Tag = "section",
  className,
  ...rest
}: Omit<ComponentProps<"section">, "children" | "ref"> & {
  aside?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  as?: "section" | "div";
}) {
  return (
    <Tag className={cx("page-grid gap-y-8", className)} {...rest}>
      <div className="col-span-full lg:col-span-4">{aside}</div>
      {/* min-w-0: a grid item would otherwise grow to fit a wide child (a scrolling table), widening the page. */}
      <div
        className={cx("col-span-full min-w-0", wide ? "lg:col-start-5 lg:col-end-21" : "lg:col-start-5 lg:col-end-17")}
      >
        {children}
      </div>
    </Tag>
  );
}
