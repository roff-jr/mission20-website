import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/**
 * Header, main landmark and footer. Each route group draws its own, so public
 * pages can render the header directly while private pages wait for the
 * address (see SiteHeader).
 */
export function SiteChrome({
  children,
  deferHeader = false,
  invitation,
}: {
  children: ReactNode;
  deferHeader?: boolean;
  /** Passed on to the footer. */
  invitation?: boolean;
}) {
  return (
    <>
      <SiteHeader defer={deferHeader} />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <SiteFooter invitation={invitation} />
    </>
  );
}
