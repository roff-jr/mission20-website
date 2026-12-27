import Link from "next/link";
import type { Route } from "next";
import { portalEntry, routes } from "@/config/routes";

const ways = [
  { path: routes.home.path, label: "The start" },
  { path: routes.about.path, label: "About MISSION 20" },
  { path: routes.contact.path, label: "Contact our team" },
  { path: portalEntry.path, label: "The applicant portal" },
] as const;

/** The 404 body. The root not-found adds the site chrome; app/(site)/not-found.tsx sits inside it already. */
export function NotFoundContent() {
  return (
    <div className="page-grid gap-y-10 pt-36 pb-28 lg:pt-44">
      <div className="col-span-full space-y-2 lg:col-span-4">
        <p className="type-label text-silver">Not found</p>
        <p className="type-data text-silver">404</p>
      </div>
      <div className="col-span-full lg:col-start-5 lg:col-end-17">
        <h1 className="type-h1">{"We couldn't find that page."}</h1>
        <p className="type-lead mt-8 max-w-(--measure-lead) text-silver">
          It may have moved, or the address may be mistyped. One of these may be what you were looking for.
        </p>
        <ul className="mt-10 grid gap-3">
          {ways.map((r) => (
            <li key={r.path}>
              <Link
                href={r.path as Route}
                prefetch={r.path === portalEntry.path ? false : undefined}
                className="text-platinum underline decoration-hairline-emphasis underline-offset-4 hover:decoration-gold"
              >
                {r.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
