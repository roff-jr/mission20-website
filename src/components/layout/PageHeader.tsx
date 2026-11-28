import type { ReactNode } from "react";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { MarginLog } from "./MarginLog";

/** The top of a supporting page: its label in the margin log, the H1 and the lead. */
export function PageHeader({
  label,
  heading,
  lead,
  aside,
  children,
}: {
  label: string;
  heading: string;
  lead: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <MarginLog
      as="div"
      className="pt-36 pb-4 lg:pt-44"
      aside={
        <div className="space-y-4">
          <MissionLabel name={label} />
          {aside}
        </div>
      }
    >
      <h1 className="type-h1 max-w-[18ch] text-balance">{heading}</h1>
      <p className="type-lead mt-8 max-w-(--measure-lead) text-silver">{lead}</p>
      {children}
    </MarginLog>
  );
}

/** A titled section on a supporting page, aligned to the page's text column. */
export function PageSection({
  id,
  heading,
  lead,
  children,
  wide,
}: {
  id: string;
  heading: string;
  lead?: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <MarginLog as="section" aria-labelledby={`${id}-heading`} wide={wide}>
      <h2 id={`${id}-heading`} className="type-h2 max-w-[22ch] text-balance">
        {heading}
      </h2>
      {lead && <p className="mt-6 max-w-(--measure-body) text-silver">{lead}</p>}
      <div className="mt-12">{children}</div>
    </MarginLog>
  );
}
