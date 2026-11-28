import { choreography } from "@/3d/choreography";
import { RoomStage } from "@/components/room/RoomStage";
import { MarginLog } from "@/components/layout/MarginLog";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { Opening } from "@/components/ui/Opening";
import { threshold } from "@/copy/home";

/**
 * 05 · Retire. The emotional hinge. The brand sentence is split across the
 * one full-scale opening on the site: the first half in the dark, then the
 * logo's gap widens into the far wall's opening and first light comes in.
 * On capable desktops the room is live and follows the scroll: the frame
 * opens from a slit, then the wall's opening widens and first light comes in
 * as it reaches the middle of the screen. Everywhere else it is the still
 * (wide on tablets and up, a closer crop on phones).
 */
export function Threshold() {
  return (
    <section id="retire" aria-labelledby="threshold-heading">
      <MarginLog as="div" aside={<MissionLabel number={threshold.number} name={threshold.label} />}>
        <h2 id="threshold-heading" className="type-h2 max-w-[18ch] text-balance">
          {threshold.line}
        </h2>
      </MarginLog>
      <div className="page-grid mt-14">
        <div className="col-span-full">
          <Opening trigger="view" origin="slit" duration="threshold">
            <div className="relative aspect-[4/3] overflow-hidden md:aspect-[21/9]">
              <RoomStage
                still="threshold-wide"
                narrow="threshold-tall"
                choreography={choreography.threshold}
                className="absolute inset-0"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-obsidian to-transparent"
              />
            </div>
          </Opening>
        </div>
      </div>
    </section>
  );
}
