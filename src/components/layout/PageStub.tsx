import type { RouteDef } from "@/config/routes";

/**
 * Placeholder body for a route that a later phase builds. It shows the page's
 * real heading and what the finished page will contain, so reviewers can walk
 * the full site structure now.
 */
export function PageStub({ route, heading }: { route: RouteDef; heading?: string }) {
  return (
    <div className="page-grid gap-y-10 pt-24 pb-8 lg:pt-32">
      <div className="col-span-full lg:col-span-4">
        <p className="type-label text-silver">{route.label}</p>
        <p className="type-label mt-2 text-amber">In development · Phase {route.phase}</p>
      </div>
      <div className="col-span-full lg:col-start-5 lg:col-end-17">
        <h1 className="type-h1 max-w-[18ch] text-balance">{heading ?? route.title}</h1>
        <p className="type-lead mt-8 max-w-(--measure-lead) text-silver">{route.description}</p>

        <section aria-labelledby="plan-heading" className="mt-16 border-t border-hairline pt-6">
          <h2 id="plan-heading" className="type-label text-silver">
            This page will contain
          </h2>
          <ol className="mt-4">
            {route.plan.map((item, i) => (
              <li key={item} className="flex items-baseline gap-6 border-b border-hairline-subtle py-3">
                <span className="type-data w-6 shrink-0 text-silver">{String(i + 1).padStart(2, "0")}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
