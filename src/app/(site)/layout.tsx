import type { ReactNode } from "react";
import { SiteChrome } from "@/components/layout/SiteChrome";

/**
 * Every public page is static: each route must prerender completely. A change
 * that adds request-time rendering here fails the build instead of quietly
 * slowing the site down. (Server Actions and route handlers are unaffected.)
 *
 * Only the applicant portal and the administrator pages, which need the
 * visitor's session, sit outside this group and render per request.
 */
export const ensureStatic = "navigation";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
