import type { ReactNode } from "react";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { StatusLamp } from "@/components/ui/Status";
import { Fresh } from "./form-hooks";

/** The frame for pages outside the portal: signing in, registering, passwords. */
export function EntryPage({
  heading,
  lead,
  points,
  children,
}: {
  heading: string;
  lead: ReactNode;
  points?: readonly string[];
  children: ReactNode;
}) {
  return (
    <div className="page-grid gap-y-12 pt-32 pb-24 lg:pt-44">
      <div className="col-span-full lg:col-span-9">
        <MissionLabel name="APPLICANT PORTAL" />
        <h1 className="type-h1 mt-6 max-w-[14ch] text-balance">{heading}</h1>
        <div className="mt-6 max-w-(--measure-lead) text-[1.0625rem] leading-relaxed text-silver">{lead}</div>
        {points && (
          <ul className="mt-8 max-w-(--measure-lead) space-y-4 max-lg:hidden">
            {points.map((point) => (
              <li key={point} className="flex items-baseline gap-4 text-silver">
                <StatusLamp state="ready" className="translate-y-[-1px]" />
                {point}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="col-span-full lg:col-span-9 lg:col-start-12">
        <div className="border border-hairline bg-forest p-5 shadow-plate md:p-8">
          <Fresh>{children}</Fresh>
        </div>
      </div>
    </div>
  );
}
