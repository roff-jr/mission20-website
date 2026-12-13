import { choreography } from "@/3d/choreography";
import { RoomStage } from "@/components/room/RoomStage";
import { RoomStill } from "@/components/room/RoomStill";
import { ButtonLink } from "@/components/ui/Button";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { MissionPanel } from "@/components/ui/Status";
import { TextLink } from "@/components/ui/TextLink";
import { familyHomeCopy } from "@/copy/family";
import { hero } from "@/copy/home";
import { business } from "@/config/business";
import { routes } from "@/config/routes";

/**
 * 00 · Service. The visitor arrives in the planning room before first light.
 * Text on columns 1–9, the mission panel on 14–19, the figure small between
 * them. The room is a still that the live scene replaces on capable devices
 * (src/components/room/RoomStage.tsx); every word here is HTML, so nothing
 * depends on the scene.
 */
export function Hero() {
  return (
    <section
      id="service"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-32 pb-20 lg:pt-28"
    >
      <RoomStage
        still="hero-before"
        choreography={choreography.hero}
        priority
        className="absolute inset-0 -z-20 hidden lg:block"
      />
      {/* Scrim from the text side only, so reading never depends on the scene. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden lg:block lg:bg-linear-to-r lg:from-obsidian/85 lg:from-25% lg:via-obsidian/45 lg:via-45% lg:to-transparent lg:to-60%"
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
          <p className="mt-6 text-[0.9375rem] text-silver">
            {familyHomeCopy.switchPrompt} <TextLink href={routes.family.path}>{familyHomeCopy.switchLink}</TextLink>
          </p>
          <p className="mt-8 max-w-(--measure-body) text-[0.8125rem] text-silver">{business.independence.short}</p>
        </div>
        {/* Phones and tablets: the room as a band between the words and the panel. */}
        <div aria-hidden="true" className="col-span-full aspect-[4/3] overflow-hidden lg:hidden">
          <RoomStill id="hero-tall" sizes="100vw" />
        </div>
        <div className="col-span-full md:col-span-6 lg:col-start-14 lg:col-end-21 xl:col-end-20">
          <MissionPanel title={hero.panel.title} status={hero.panel.status} rows={hero.panel.rows} />
        </div>
      </div>
    </section>
  );
}
