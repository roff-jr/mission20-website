import type { RouteDef } from "@/config/routes";
import { StatusLamp } from "@/components/ui/Status";
import { MarginLog } from "./MarginLog";

/**
 * Body for a route a later phase builds. Shows the page's real heading and
 * what the finished page will contain, so the whole structure can be reviewed.
 */
export function PageStub({ route, heading }: { route: RouteDef; heading?: string }) {
  return (
    <MarginLog
      className="pt-36 pb-8 lg:pt-44"
      aside={
        <div className="space-y-3">
          <p className="type-label text-silver">{route.label}</p>
          <p className="type-label flex items-center gap-2.5 text-amber">
            <StatusLamp state="pending" />
            In development
          </p>
          <p className="text-[0.8125rem] text-silver">Built in phase {route.phase}</p>
        </div>
      }
    >
      <h1 className="type-h1 max-w-[18ch] text-balance">{heading ?? route.title}</h1>
      <p className="type-lead mt-8 max-w-(--measure-lead) text-silver">{route.description}</p>

      <section aria-labelledby="plan-heading" className="mt-20">
        <h2 id="plan-heading" className="text-[0.8125rem] text-silver">
          This page will contain
        </h2>
        <ul className="mt-5 space-y-3">
          {route.plan.map((item) => (
            <li key={item} className="flex gap-4">
              <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-hairline-emphasis" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </MarginLog>
  );
}
