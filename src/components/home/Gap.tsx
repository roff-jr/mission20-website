import { GapBars } from "@/components/dataviz/GapBars";
import { MarginLog } from "@/components/layout/MarginLog";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import { gap } from "@/copy/home";

/**
 * Still 03 · Plan: the one question a plan has to answer, set against the
 * gap between expected income and estimated expenses. Example figures until
 * the visitor runs their own (phase 06 personalises this in the browser).
 */
export function Gap() {
  return (
    <MarginLog aria-labelledby="gap-heading" wide>
      <div className="max-w-(--measure-lead)">
        <p className="type-lead text-silver">{gap.question}</p>
        <h2 id="gap-heading" className="type-h2 mt-4 text-balance">
          {gap.heading}
        </h2>
      </div>
      <div className="mt-14">
        <GapBars expenses={gap.example.expenses} income={gap.example.income} note={gap.note} />
      </div>
      <div className="mt-10">
        <ButtonLink href={routes.investmentPlanning.path} variant="secondary">
          {gap.cta}
        </ButtonLink>
      </div>
    </MarginLog>
  );
}
