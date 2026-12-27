import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarginLog } from "@/components/layout/MarginLog";
import { StatusLamp } from "@/components/ui/Status";
import { TitleBlock } from "@/components/ui/TitleBlock";
import { DateStamp } from "@/components/ui/DateStamp";
import { routes } from "@/config/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { ButtonsSection, LabelsSection, NavigationSection, SurfacesSection } from "./_sections/ComponentSections";
import {
  DataSection,
  FormsSection,
  IconsSection,
  MotionSection,
  ResponsiveSection,
  RoomSection,
} from "./_sections/ExperienceSections";
import { ColourSection, GridSection, TypeSection } from "./_sections/FoundationSections";
import { LogoSection } from "./_sections/LogoSection";

export const metadata: Metadata = pageMetadata(routes.system);

const chapters = [
  ["logo", "Logo"],
  ["colour", "Colour"],
  ["type", "Typography"],
  ["grid", "Grid and spacing"],
  ["surfaces", "Surfaces"],
  ["buttons", "Buttons and links"],
  ["labels", "Mission labels and status"],
  ["navigation", "Navigation"],
  ["forms", "Forms"],
  ["data", "Data visualisation"],
  ["icons", "Icons"],
  ["motion", "Motion"],
  ["room", "The room"],
  ["responsive", "Responsive"],
] as const;

/**
 * The living style page. Available in development and on preview
 * deployments; production builds serve a 404 (it is a working document).
 */
export default function SystemPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <>
      <MarginLog
        className="pt-36 pb-20 lg:pt-44"
        aside={
          <div className="space-y-3">
            <p className="type-label text-silver">{routes.system.label}</p>
            <p className="type-label flex items-center gap-2.5 text-gold">
              <StatusLamp state="ready" />
              Phase 02 for review
            </p>
          </div>
        }
      >
        <h1 className="type-h1 max-w-[16ch]">MISSION 20 design system</h1>
        <p className="type-lead mt-8 max-w-(--measure-lead) text-silver">
          The visual language in one place: what each part is, why it looks the way it does, and the rules that keep it
          recognisable before the logo is even visible. Everything on this page is the real component.
        </p>
        <TitleBlock
          className="mt-10 max-w-2xl"
          items={[
            { label: "Version", value: "0.2" },
            { label: "Updated", value: <DateStamp iso="2026-11-28" /> },
            { label: "Status", value: "For review" },
            { label: "Direction", value: "First Light" },
          ]}
        />
        <nav aria-label="Chapters" className="mt-14">
          <ol className="grid gap-x-8 gap-y-2 text-[0.9375rem] md:grid-cols-2 lg:grid-cols-3">
            {chapters.map(([id, name], i) => (
              <li key={id} className="flex gap-3">
                <span className="type-data w-6 text-silver">{String(i + 1).padStart(2, "0")}</span>
                <a
                  href={`#${id}`}
                  className="text-platinum/90 no-underline hover:text-platinum hover:underline hover:decoration-gold hover:underline-offset-4"
                >
                  {name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </MarginLog>

      <LogoSection />
      <ColourSection />
      <TypeSection />
      <GridSection />
      <SurfacesSection />
      <ButtonsSection />
      <LabelsSection />
      <NavigationSection />
      <FormsSection />
      <DataSection />
      <IconsSection />
      <MotionSection />
      <RoomSection />
      <ResponsiveSection />
    </>
  );
}
