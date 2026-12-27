import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteChrome } from "@/components/layout/SiteChrome";

/**
 * The applicant portal and the administrator pages. Unlike app/(site), these
 * read the visitor's session, so they render per request: no ensureStatic
 * here. Each page keeps its session read inside <Suspense> so the page frame
 * still prerenders.
 *
 * next.config.ts adds no-store, noindex and no-referrer headers to every
 * response under /portal and /admin.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Case pages only learn their address on request, so the header waits for it. */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <SiteChrome deferHeader invitation={false}>
      {children}
    </SiteChrome>
  );
}
