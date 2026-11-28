import { RoomDrawing } from "@/components/brand/RoomDrawing";
import { ButtonLink } from "@/components/ui/Button";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { MissionPanel } from "@/components/ui/Status";
import { hero } from "@/copy/home";
import { business } from "@/config/business";
import { routes } from "@/config/routes";

/**
 * 00 · Service. The visitor arrives in the planning room before first light.
 * Text on columns 1–9, the mission panel on 14–19, the figure small between
 * them. The room is the still tier until the 3D scene arrives (phase 04);
 * every word here is HTML, so nothing depends on the scene.
 */
export function Hero() {
  return (
    <section
      id="service"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-32 pb-20 lg:pt-28"
    >
      <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-20 hidden w-[80%] lg:block">
        <RoomDrawing state="before" fit="cover" className="size-full text-platinum opacity-80" />
      </div>
      {/* Scrim from the text side only; on phones the whole scene steps back. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden lg:block lg:bg-linear-to-r lg:from-obsidian lg:from-35% lg:via-obsidian/80 lg:to-obsidian/5"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-obsidian to-transparent"
      />

      <div className="page-grid items-center gap-y-14">
        <div className="col-span-full lg:col-span-10">
          <MissionLabel name={hero.label} />
          <h1 id="hero-heading" className="type-h1 mt-6 max-w-[17ch] text-balance">
            {hero.heading}
          </h1>
          <p className="type-lead mt-8 max-w-(--measure-lead) text-silver">{hero.lead}</p>
          <div className="mt-10 flex flex-col gap-4 md:flex-row md:flex-wrap">
            <ButtonLink href={routes.calculator.path}>{hero.primary}</ButtonLink>
            <ButtonLink href={routes.retirementPlanning.path} variant="secondary">
              {hero.secondary}
            </ButtonLink>
          </div>
          <p className="mt-8 max-w-(--measure-body) text-[0.8125rem] text-silver">{business.independence.short}</p>
        </div>
        <div className="col-span-full md:col-span-6 lg:col-start-14 lg:col-end-21 xl:col-end-20">
          <MissionPanel title={hero.panel.title} status={hero.panel.status} rows={hero.panel.rows} />
        </div>
      </div>
    </section>
  );
}
