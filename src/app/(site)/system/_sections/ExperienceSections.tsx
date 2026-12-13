import { RoomDrawing, type RoomState } from "@/components/brand/RoomDrawing";
import { RoomStill } from "@/components/room/RoomStill";
import type { StillId } from "@/3d/stills";
import { Logo } from "@/components/brand/Logo";
import { GapBars } from "@/components/dataviz/GapBars";
import { RangeChart, type Scenario } from "@/components/dataviz/RangeChart";
import { ReadinessBezel } from "@/components/dataviz/ReadinessBezel";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { iconNames } from "@/components/ui/icons";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { MissionPanel } from "@/components/ui/Status";
import { disclaimers } from "@/config/disclaimers";
import { breakpoint, motion } from "@/design/tokens";
import { BreakpointIndicator, FormDemo, OpeningDemo } from "./widgets";
import { Rules, Specimen, SystemSection, ScrollRegion } from "./Section";

export function FormsSection() {
  return (
    <SystemSection
      id="forms"
      number="09"
      title="Forms"
      intro="Labels always visible above the field. Help text says why we ask. Required and optional are written out. Errors are sentences, with an icon, never colour alone. Submit the form empty to see the error summary; type 123-45-6789 in the message to see the privacy warning."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,42rem)_1fr]">
        <FormDemo />
        <Rules
          items={[
            "Inputs are 52px tall with 16px text, so phones don't zoom in.",
            "Dollar amounts open the number keypad and gain separators when you leave the field.",
            "Short exclusive choices (2–6) are one segmented control; longer lists are a native select, which phones handle best.",
            "We never ask for Social Security, military ID or account numbers. If someone starts typing one, we say so before they send it.",
          ]}
        />
      </div>
    </SystemSection>
  );
}

/** Example drawdown for the projection chart (illustrative only). */
function drawdown(start: number, annual: number, rate: number, years: number) {
  const values: number[] = [];
  let b = start;
  for (let i = 0; i < years; i++) {
    values.push(Math.max(0, Math.round(b)));
    b = (b - annual) * (1 + rate);
  }
  return values;
}

export function DataSection() {
  const years = 34;
  const scenarios: [Scenario, Scenario, Scenario] = [
    { key: "low", label: "Lower returns", values: drawdown(520_000, 34_000, 0.01, years) },
    { key: "base", label: "Base case", values: drawdown(520_000, 34_000, 0.03, years) },
    { key: "high", label: "Higher returns", values: drawdown(520_000, 34_000, 0.05, years) },
  ];
  return (
    <SystemSection
      id="data"
      number="10"
      title="Data visualisation"
      intro="Charts answer a question in words first, then show it. Gold is the visitor's own numbers, platinum is reference, amber hatching marks a shortfall. Projections are always ranges. Every chart has a table."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-24">
        <GapBars
          expenses={5200}
          income={[
            { label: "Military retired pay", value: 2850 },
            { label: "Other income", value: 1200 },
          ]}
          note="Example figures for layout. Not a projection for anyone."
        />
        <ReadinessBezel
          band="Building"
          note={disclaimers.readinessEstimate.text}
          factors={[
            { name: "Income", description: "How much of planned spending expected income covers.", score: 0.72 },
            { name: "Savings", description: "Projected savings against what the gap may need.", score: 0.46 },
            { name: "Expenses", description: "How well retirement spending is understood.", score: 0.6 },
            { name: "Investments", description: "How much is being set aside now.", score: 0.52 },
            { name: "Protection", description: "Emergency reserve, insurance, documents.", score: 0.3 },
            { name: "Time", description: "Years left to adjust the plan.", score: 0.8 },
          ]}
        />
        <RangeChart
          startAge={62}
          scenarios={scenarios}
          assumptions="Illustrative real returns of 1%, 3% and 5% after fees; today's dollars; taxes not modelled."
          note={disclaimers.calculatorProjection.text}
        />
        <Rules
          items={[
            "Lead with the sentence. The chart supports it; the table proves it.",
            "No single confident line into the future. Ranges, today's dollars, rounded figures.",
            "Words, not scores, where precision would mislead: “Building”, not “63”.",
            "A chart draws itself once when first seen. Already on screen, or with reduced motion, it simply appears.",
          ]}
        />
      </div>
    </SystemSection>
  );
}

export function IconsSection() {
  return (
    <SystemSection
      id="icons"
      number="11"
      title="Icons"
      intro="A small set drawn for MISSION 20: 24-unit grid, 1.5px stroke, square ends, mitred corners, and 45° wherever an angle is needed, the angle of the mark's cut. Icons support labels; they rarely replace them."
    >
      <ul className="grid grid-cols-3 border-t border-l border-hairline md:grid-cols-6 lg:grid-cols-8">
        {iconNames.map((name) => (
          <li
            key={name}
            className="flex flex-col items-center gap-3 border-r border-b border-hairline px-2 py-6 text-platinum"
          >
            <Icon name={name} size={24} />
            <span className="text-center text-[0.75rem] text-silver">{name}</span>
          </li>
        ))}
      </ul>
    </SystemSection>
  );
}

export function MotionSection() {
  return (
    <SystemSection
      id="motion"
      number="12"
      title="Motion: the opening"
      intro="One gesture for the whole brand. The logo's gap, a vault drawer and the room's far wall are the same idea at three scales: a narrow opening widens to show what is behind it. Content opens from a hairline; it doesn't fade up, slide or bounce."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-14">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-3">
          <OpeningDemo origin="top" label="Drawer: from the seam. Vault, menu, report.">
            <div className="flex h-full flex-col justify-end bg-forest p-5">
              <p className="type-h3">Retirement income</p>
              <p className="mt-1 text-[0.875rem] text-silver">The drawer opens from its top edge.</p>
            </div>
          </OpeningDemo>
          <OpeningDemo origin="center" label="Line: a section's one entrance, at most.">
            <div className="flex h-full items-center justify-center bg-forest">
              <p className="type-h3">Know what you&apos;ve earned.</p>
            </div>
          </OpeningDemo>
          <OpeningDemo origin="slit" label="Gap: once on the whole site, at the threshold.">
            <div className="h-full bg-[linear-gradient(180deg,rgb(216_218_214/0.18),rgb(199_167_91/0.28))]">
              <div className="flex h-full items-center justify-center text-obsidian/80">
                <Logo variant="symbol" height={56} title="" />
              </div>
            </div>
          </OpeningDemo>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2">
          <Specimen label="Timing">
            <table className="w-full border-collapse text-left text-[0.875rem]">
              <tbody className="tabular-nums">
                {Object.entries(motion.duration).map(([k, ms]) => (
                  <tr key={k}>
                    <th scope="row" className="border-b border-hairline py-2 pr-6 font-semibold capitalize">
                      {k}
                    </th>
                    <td className="border-b border-hairline py-2 pr-6">{ms}ms</td>
                    <td className="border-b border-hairline py-2 text-silver">
                      {
                        {
                          micro: "Hover, press",
                          ui: "Drawers, menus, tabs",
                          reveal: "A section's one entrance",
                          data: "A chart drawing itself",
                        }[k]
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[0.8125rem] text-silver">
              One curve for everything: {motion.ease}. No bounce, no overshoot.
            </p>
          </Specimen>
          <Rules
            items={[
              "Nothing moves unless you scroll or act. No idle loops, nothing spins.",
              "Motion that answers an action (opening a drawer) is welcome. Motion for its own sake isn't.",
              "With reduced motion switched on, every opening is instant and charts appear complete.",
            ]}
          />
        </div>
      </div>
    </SystemSection>
  );
}

const roomStates: Array<{ state: RoomState; still: StillId; name: string; text: string }> = [
  {
    state: "before",
    still: "hero-before",
    name: "Before first light",
    text: "Hero, briefing, vault. A pendant over the table, a hairline of pale light in the far wall.",
  },
  {
    state: "working",
    still: "working",
    name: "Working light",
    text: "Readiness to investment. The plan is drawn on the table; the scene steps back behind the interface.",
  },
  {
    state: "first-light",
    still: "threshold-wide",
    name: "First light",
    text: "The threshold. The slit opens and light comes across the floor. The figure stands at the opening.",
  },
  {
    state: "daylight",
    still: "debrief-daylight",
    name: "Daylight",
    text: "The debrief. The same room, open and evenly lit. The plan reads complete.",
  },
];

export function RoomSection() {
  return (
    <SystemSection
      id="room"
      number="13"
      title="The room: 3D and interface"
      intro="One planning room and the view beyond it, in four states of light, built entirely in code (src/3d/). The scene sets the mood and the progress; the interface carries every word and number. Capable devices get the live scene; everyone else gets these stills of the same scene, rendered by npm run render:stills. If WebGL never loads, nothing is lost."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-16">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-12 md:grid-cols-2">
          {roomStates.map((r) => (
            <figure key={r.state}>
              <div className="aspect-[16/9] overflow-hidden border border-hairline">
                <RoomStill id={r.still} sizes="(min-width: 1024px) 40vw, 100vw" />
              </div>
              <figcaption className="mt-3">
                <span className="font-semibold text-platinum">{r.name}.</span>{" "}
                <span className="text-[0.9375rem] text-silver">{r.text}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <Specimen label="Line drawings: the diagrams the scene was composed from">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {roomStates.map((r) => (
              <div key={r.state} className="border border-hairline">
                <RoomDrawing state={r.state} title={r.name} className="block h-auto w-full text-platinum" />
              </div>
            ))}
          </div>
        </Specimen>

        <Specimen label="Composition study: the hero, before first light">
          <div className="@container relative aspect-[16/9] overflow-hidden border border-hairline">
            <div className="absolute inset-0">
              <RoomStill id="hero-before" sizes="(min-width: 1024px) 70vw, 100vw" />
            </div>
            <div className="absolute inset-y-0 left-0 w-[62%] bg-linear-to-r from-obsidian/85 via-obsidian/45 to-transparent" />
            <div className="absolute top-[14%] left-[5%] w-[44%]">
              <MissionLabel name="Active service" className="text-[1.6cqw]" />
              <p className="mt-[1.5cqw] font-display text-[4.2cqw] leading-[1.02] font-medium tracking-[-0.02em] text-platinum">
                Your next mission starts before you retire.
              </p>
              <p className="mt-[1.6cqw] max-w-[36cqw] text-[1.35cqw] leading-relaxed text-silver">
                Your military career may have an end date. Your financial future shouldn&apos;t.
              </p>
              <div className="mt-[2.2cqw] flex gap-[1.2cqw]" inert aria-hidden="true">
                <ButtonLink href="#room" size="sm" className="min-h-0 px-[1.6cqw] py-[0.9cqw] text-[1.15cqw]">
                  Start your mission
                </ButtonLink>
                <ButtonLink
                  href="#room"
                  size="sm"
                  variant="secondary"
                  className="min-h-0 px-[1.6cqw] py-[0.9cqw] text-[1.15cqw]"
                >
                  Explore retirement planning
                </ButtonLink>
              </div>
            </div>
            <div
              className="absolute top-[18%] right-[5%] hidden origin-top-right scale-[0.6] @2xl:block @5xl:scale-[0.78]"
              inert
              aria-hidden="true"
            >
              <MissionPanel
                title="Retirement mission"
                status="Status: preparation"
                rows={[
                  { label: "Benefits", state: "review", status: "Review" },
                  { label: "Financial plan", state: "pending", status: "Pending" },
                  { label: "Investments", state: "pending", status: "Pending" },
                  { label: "Retirement", state: "pending", status: "Pending" },
                  { label: "Legacy", state: "pending", status: "Pending" },
                ]}
                className="w-[24rem]"
              />
            </div>
          </div>
          <p className="mt-3 max-w-(--measure-body) text-[0.875rem] text-silver">
            Text on columns 1–9, the panel on 14–19, the figure small between them. Light from the upper right. The
            scrim comes from the text side only.
          </p>
        </Specimen>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2">
          <Specimen label="Layers, front to back">
            <ol className="space-y-2">
              {[
                ["Navigation", "The one glass surface."],
                ["Content", "All meaning lives here, in HTML: words, numbers, controls."],
                ["Scrim", "Obsidian, only behind text. Panels for working sections."],
                ["Scene", "WebGL, or a rendered still of the same view. Decorative to assistive tech."],
              ].map(([name, text], i) => (
                <li
                  key={name}
                  className="flex gap-4 border border-hairline px-4 py-3"
                  style={{ marginLeft: `${i * 1.25}rem` }}
                >
                  <span className="w-24 shrink-0 font-semibold text-platinum">{name}</span>
                  <span className="text-[0.875rem] text-silver">{text}</span>
                </li>
              ))}
            </ol>
          </Specimen>
          <Rules
            items={[
              "The scene never carries information. Every stage of it has a text equivalent on the page.",
              "The figure is a measure of scale, never a character: about a sixth of the frame, featureless, branch- and gender-neutral, no weapon, no salute, never animated walking.",
              "Only three things glow: the pendant, the table display and the light beyond the wall. We never show the sun.",
              "Working sections dim the scene behind a panel. The room is there at the edges while you work.",
            ]}
          />
        </div>
      </div>
    </SystemSection>
  );
}

export function ResponsiveSection() {
  const rows: Array<[string, string, string, string]> = [
    [
      "Mobile",
      `< ${breakpoint.md}px`,
      "4 columns. Menu sheet. One question per screen in the console. Stills for the scene.",
      "Hero stacks; panel follows the CTAs",
    ],
    [
      "Tablet",
      `${breakpoint.md}–${breakpoint.lg - 1}px`,
      "10 columns. Menu sheet. Lite 3D.",
      "Two columns in landscape",
    ],
    [
      "Small laptop",
      `${breakpoint.lg}–${breakpoint.nav - 1}px`,
      "20 columns. Menu sheet (the full bar needs 1200px).",
      "Margin log appears",
    ],
    [
      "Laptop / desktop",
      `${breakpoint.nav}–${breakpoint["2xl"] - 1}px`,
      "Full navigation, position label from 1440px, phase lines.",
      "Full composition",
    ],
    [
      "Large desktop",
      `≥ ${breakpoint["2xl"]}px`,
      "Content stops widening at 1600px; type stops growing. The scene shows more of the room.",
      "More room, not bigger type",
    ],
  ];
  return (
    <SystemSection
      id="responsive"
      number="14"
      title="Responsive behaviour"
      intro="Phones get their own layout, not a shrunken desktop: vertical interactions, thumb-reach actions, 56px buttons, no hover-only information. Large screens get more of the room, not bigger type."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
        <BreakpointIndicator />
        <ScrollRegion label="Responsive behaviour by screen size">
          <table className="w-full min-w-2xl border-collapse text-left text-[0.875rem]">
            <thead>
              <tr>
                {["Screen", "Width", "Behaviour", "Composition"].map((h) => (
                  <th key={h} scope="col" className="border-b border-hairline-strong py-2 pr-6 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([a, b, c, d]) => (
                <tr key={a}>
                  <th scope="row" className="border-b border-hairline py-3 pr-6 font-semibold text-platinum">
                    {a}
                  </th>
                  <td className="type-data border-b border-hairline py-3 pr-6 whitespace-nowrap text-silver">{b}</td>
                  <td className="border-b border-hairline py-3 pr-6 text-platinum/90">{c}</td>
                  <td className="border-b border-hairline py-3 text-silver">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
        <p className="flex items-center gap-2 text-[0.875rem] text-silver">
          <Icon name="info" size={18} />
          Resize the window: the indicator above and the header both follow the breakpoints.
        </p>
      </div>
    </SystemSection>
  );
}
