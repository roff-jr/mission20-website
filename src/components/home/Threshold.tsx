import { RoomStill } from "@/components/room/RoomStill";
import { MarginLog } from "@/components/layout/MarginLog";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { Opening } from "@/components/ui/Opening";
import { threshold } from "@/copy/home";

/**
 * 05 · Retire. The emotional hinge. The brand sentence is split across the
 * one full-scale opening on the site: the first half in the dark, then the
 * logo's gap widens into the far wall's opening and first light comes in.
 * The room here is a rendered still (wide on tablets and up, a closer crop
 * on phones). Phase 05 hands the moment itself to the live scene.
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
              <div aria-hidden="true" className="absolute inset-0">
                <RoomStill id="threshold-wide" narrow="threshold-tall" />
              </div>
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
