import { Briefing } from "@/components/home/Briefing";
import { ConsoleEntry } from "@/components/home/ConsoleEntry";
import { Debrief } from "@/components/home/Debrief";
import { FamilySection } from "@/components/home/FamilySection";
import { Gap } from "@/components/home/Gap";
import { Hero } from "@/components/home/Hero";
import { Invest } from "@/components/home/Invest";
import { JourneyRail } from "@/components/home/JourneyRail";
import { Legacy } from "@/components/home/Legacy";
import { LifeAfterService } from "@/components/home/LifeAfterService";
import { Readiness } from "@/components/home/Readiness";
import { Threshold } from "@/components/home/Threshold";
import { Vault } from "@/components/home/Vault";
import { routes } from "@/config/routes";
import { journey } from "@/copy/home";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata(routes.home);

/**
 * The journey: Service → Understand → Prepare → Plan → Invest → Retire →
 * Next mission → Debrief. The family section, the site's second journey,
 * sits between Next mission and Debrief. Phase 03: complete without WebGL. The room appears
 * as line drawings (the still tier); phases 04–05 add the scene behind it.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="space-y-40 pt-24 pb-40 lg:space-y-48 lg:pt-32">
        <Briefing />
        <Vault />
        <Readiness />
        <ConsoleEntry />
        <Gap />
        <Invest />
      </div>
      <Threshold />
      <LifeAfterService />
      <Legacy />
      <FamilySection />
      <Debrief />
      <JourneyRail phases={journey} />
    </>
  );
}
