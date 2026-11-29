import { RoomStill } from "@/components/room/RoomStill";
import { ButtonLink } from "@/components/ui/Button";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { SuppliedText } from "@/components/ui/Placeholder";
import { MissionPanel } from "@/components/ui/Status";
import { business } from "@/config/business";
import { routes } from "@/config/routes";
import { debrief } from "@/copy/home";

/**
 * Debrief. The same room as the hero, from the same place, now in daylight:
 * the journey's bookend. The figure has gone through the opening. The status board reads complete; the second of the site's two
 * uppercase statements; one gold action.
 */
export function Debrief() {
  return (
    <section
      id="debrief"
      aria-labelledby="debrief-heading"
      className="relative isolate flex min-h-[90svh] items-center overflow-hidden py-28"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-20 hidden lg:block">
        <RoomStill id="debrief-daylight" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden lg:block lg:bg-linear-to-r lg:from-obsidian/90 lg:from-25% lg:via-obsidian/55 lg:via-45% lg:to-transparent lg:to-62%"
      />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-48 bg-linear-to-b from-dawn to-transparent" />

      <div className="page-grid items-center gap-y-14">
        <div className="col-span-full lg:col-span-10">
          <MissionLabel name={debrief.label} />
          <h2 id="debrief-heading" className="type-statement mt-6 max-w-[13ch] text-balance">
            {debrief.statement}
          </h2>
          <div className="mt-12 flex flex-col gap-4 md:flex-row md:flex-wrap">
            <ButtonLink href={routes.calculator.path}>{debrief.primary}</ButtonLink>
            <ButtonLink href={routes.contact.path} variant="secondary">
              {debrief.secondary}
            </ButtonLink>
          </div>
          <p className="mt-6 max-w-(--measure-body) text-[0.875rem] text-silver">
            <SuppliedText value={business.specialist.framing} />
          </p>
        </div>
        <div aria-hidden="true" className="col-span-full aspect-[4/3] overflow-hidden lg:hidden">
          <RoomStill id="debrief-tall" sizes="100vw" />
        </div>
        <div className="col-span-full md:col-span-6 lg:col-start-15 lg:col-end-21">
          <MissionPanel title={debrief.panel.title} rows={debrief.panel.rows} />
        </div>
      </div>
    </section>
  );
}
