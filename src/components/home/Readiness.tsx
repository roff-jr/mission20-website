import { ReadinessBezel } from "@/components/dataviz/ReadinessBezel";
import { MarginLog } from "@/components/layout/MarginLog";
import { ButtonLink } from "@/components/ui/Button";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { disclaimers } from "@/config/disclaimers";
import { routes } from "@/config/routes";
import { readiness } from "@/copy/home";

/** 02 · Prepare. Readiness as six factors, shown on an example profile. */
export function Readiness() {
  return (
    <MarginLog
      id="prepare"
      aria-labelledby="readiness-heading"
      wide
      aside={<MissionLabel number={readiness.number} name={readiness.label} />}
    >
      <div>
        <h2 id="readiness-heading" className="type-h2 max-w-[20ch] text-balance">
          {readiness.heading}
        </h2>
        <p className="type-lead mt-6 max-w-(--measure-lead) text-silver">{readiness.lead}</p>
      </div>
      <div className="mt-14">
        <p className="type-label mb-6 text-silver">{readiness.example.split(".")[0]}</p>
        <ReadinessBezel
          band={readiness.band}
          factors={readiness.factors}
          note={`${readiness.example} ${disclaimers.readinessEstimate.text}`}
        />
      </div>
      <div className="mt-10">
        <ButtonLink href={`${routes.calculator.path}?focus=readiness`} variant="secondary">
          {readiness.cta}
        </ButtonLink>
      </div>
    </MarginLog>
  );
}
