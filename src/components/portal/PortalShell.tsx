import { Suspense, type ReactNode } from "react";
import type { PortalNavItem } from "@/config/routes";
import { LiveProvider } from "./Live";
import { PortalNav } from "./PortalNav";
import { Loading } from "./ui";

/**
 * The frame around every signed-in page. It reads nothing about the visitor
 * itself: each page checks the session, and the counts come from /live.
 */
export function PortalShell({
  items,
  root,
  label,
  children,
}: {
  items: readonly PortalNavItem[];
  root: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="page-grid pt-28 pb-24 lg:pt-32">
          <div className="col-span-full lg:col-start-5">
            <Loading />
          </div>
        </div>
      }
    >
      <LiveProvider as={root === "/admin" ? "admin" : "applicant"}>
        <div className="page-grid gap-y-8 pt-24 pb-24 lg:pt-32">
          <div className="col-span-full lg:col-span-4">
            <PortalNav items={items} root={root} label={label} />
          </div>
          <div className="col-span-full min-w-0 lg:col-start-5 lg:col-end-21 lg:pl-6">
            <Suspense fallback={<Loading />}>{children}</Suspense>
          </div>
        </div>
      </LiveProvider>
    </Suspense>
  );
}
