import type { ReactNode } from "react";
import { MarginLog } from "@/components/layout/MarginLog";
import { MissionLabel } from "@/components/ui/MissionLabel";

/** Page frame shared by the console, the report and the methodology. */
export function ConsolePage({
  label,
  heading,
  lead,
  children,
}: {
  label: string;
  heading: string;
  lead: ReactNode;
  children: ReactNode;
}) {
  return (
    <MarginLog className="pt-36 pb-28 lg:pt-44" aside={<MissionLabel name={label} />}>
      <h1 className="type-h1 max-w-[16ch] text-balance">{heading}</h1>
      <p className="type-lead mt-8 max-w-(--measure-lead) text-silver">{lead}</p>
      <div className="mt-20">{children}</div>
    </MarginLog>
  );
}
