import { HeaderBar } from "@/components/layout/HeaderBar";
import { PhaseRail } from "@/components/layout/PhaseRail";
import { Button, ButtonLink, type ButtonVariant, type ForcedState } from "@/components/ui/Button";
import { DateStamp } from "@/components/ui/DateStamp";
import { Disclosure } from "@/components/ui/Disclosure";
import { IndexEntry } from "@/components/ui/IndexEntry";
import { MissionLabel } from "@/components/ui/MissionLabel";
import { Panel } from "@/components/ui/Panel";
import { PlaceholderToken } from "@/components/ui/Placeholder";
import { MissionPanel, StatusLamp, type StatusState } from "@/components/ui/Status";
import { TextLink } from "@/components/ui/TextLink";
import { TitleBlock } from "@/components/ui/TitleBlock";
import { business } from "@/config/business";
import { primaryNav, routes } from "@/config/routes";
import { RoomDrawing } from "@/components/brand/RoomDrawing";
import { MenuDemo, demoContact } from "./widgets";
import { Rules, Specimen, SystemSection, ScrollRegion } from "./Section";

export function SurfacesSection() {
  return (
    <SystemSection
      id="surfaces"
      number="05"
      title="Surfaces"
      intro="Square corners and real depth: one light direction, a single soft shadow falling down and to the left, never a coloured glow. There are no card grids. Content sits on the field, in a panel, in a well, or in a list."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-16">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Specimen label="Field: the page">
            <div className="h-36 border border-hairline-strong" />
          </Specimen>
          <Specimen label="Panel: one per section at most">
            <Panel className="h-36" />
          </Specimen>
          <Specimen label="Well: inputs and calculations">
            <Panel tone="well" className="h-36" />
          </Specimen>
          <Specimen label="Command: selected">
            <Panel tone="command" className="h-36" />
          </Specimen>
        </div>

        <Specimen label="Scrim and glass over the scene">
          <div className="relative h-64 overflow-hidden border border-hairline">
            <RoomDrawing state="before" className="absolute inset-0 size-full text-platinum" />
            <div className="absolute inset-y-0 left-0 w-3/5 bg-linear-to-r from-obsidian via-obsidian/90 to-transparent" />
            <div className="absolute top-0 inset-x-0 border-b border-hairline bg-obsidian/75 px-5 py-3 backdrop-blur-glass">
              <p className="text-[0.8125rem] text-platinum">
                Glass: the navigation bar only. One glass surface on screen.
              </p>
            </div>
            <p className="absolute bottom-6 left-6 max-w-64 text-[0.9375rem] text-platinum">
              Scrim: obsidian from the text side, so reading never depends on what the scene is doing.
            </p>
          </div>
        </Specimen>

        <Specimen label="Instead of cards: index entries">
          <div className="border-t border-hairline">
            <IndexEntry
              href="#surfaces"
              code="RB-03"
              title="How retirement eligibility is determined"
              summary="What decides whether, and when, retired pay begins: component, service history and the retirement system you serve under."
              meta={[
                { label: "Updated", value: <DateStamp iso="2026-11-14" /> },
                { label: "Jurisdiction", value: "US federal" },
                { label: "Sources", value: "3" },
              ]}
            />
            <IndexEntry
              href="#surfaces"
              code="FP-01"
              title="Building an emergency reserve before you separate"
              summary="Why the months around separation are the most expensive to get wrong, and how to size a reserve for them."
              meta={[
                { label: "Updated", value: <DateStamp iso="2026-10-02" /> },
                { label: "Jurisdiction", value: "US federal" },
                { label: "Sources", value: "2" },
              ]}
            />
          </div>
          <p className="mt-4 text-[0.8125rem] text-silver">Example entries for layout only. Not published content.</p>
        </Specimen>

        <Specimen label="Instead of cards: drawers (the benefits vault uses these)">
          <div className="max-w-3xl border-b border-hairline">
            <Disclosure summary="Healthcare" defaultOpen>
              <p className="max-w-(--measure-body) text-silver">
                Coverage can change when you retire, and again later in life. Know which options may apply to you and
                your family, what they may cost and when decisions are due.
              </p>
            </Disclosure>
            <Disclosure summary="Family">
              <p className="max-w-(--measure-body) text-silver">
                Some decisions about survivor coverage are made at or before retirement and can be hard to change later.
              </p>
            </Disclosure>
          </div>
          <p className="mt-4 text-[0.8125rem] text-silver">Example wording, pending benefits review.</p>
        </Specimen>
      </div>
    </SystemSection>
  );
}

const variants: ButtonVariant[] = ["primary", "secondary", "quiet"];
const states: Array<{ label: string; state?: ForcedState; disabled?: boolean; loading?: boolean }> = [
  { label: "Rest" },
  { label: "Hover", state: "hover" },
  { label: "Pressed", state: "active" },
  { label: "Focus", state: "focus" },
  { label: "Disabled", disabled: true },
  { label: "Working", loading: true },
];

export function ButtonsSection() {
  return (
    <SystemSection
      id="buttons"
      number="06"
      title="Buttons and links"
      intro="One gold action per screen: the one that moves the visitor forward. Everything else steps back. Sentence case, no arrows; an icon only when it adds meaning."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-14">
        <div className="flex flex-wrap items-center gap-6">
          <ButtonLink href={routes.calculator.path}>Start your mission</ButtonLink>
          <ButtonLink href={routes.retirementPlanning.path} variant="secondary">
            Explore retirement planning
          </ButtonLink>
          <Button variant="quiet">Back</Button>
          <Button variant="secondary" icon="download" iconPosition="start">
            Download report
          </Button>
          <Button variant="secondary" size="sm">
            Small
          </Button>
        </div>

        <Specimen label="States">
          <ScrollRegion label="Button states">
            <table className="w-full min-w-3xl border-collapse text-left text-[0.8125rem]">
              <thead>
                <tr>
                  <th scope="col" className="w-28 pb-4 font-normal text-silver">
                    <span className="visually-hidden">Variant</span>
                  </th>
                  {states.map((s) => (
                    <th key={s.label} scope="col" className="pb-4 font-normal text-silver">
                      {s.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {variants.map((v) => (
                  <tr key={v}>
                    <th scope="row" className="py-3 pr-4 font-semibold text-platinum capitalize">
                      {v}
                    </th>
                    {states.map((s) => (
                      <td key={s.label} className="py-3 pr-4" inert>
                        <Button
                          variant={v}
                          size="sm"
                          forceState={s.state}
                          disabled={s.disabled}
                          loading={s.loading}
                          loadingLabel="Saving"
                          tabIndex={-1}
                        >
                          Continue
                        </Button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
        </Specimen>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2">
          <Specimen label="Links in text">
            <p className="max-w-(--measure-body)">
              Read <TextLink href={routes.methodology.path}>how the console works</TextLink>, or check the{" "}
              <TextLink href="https://example.com" external>
                official source
              </TextLink>{" "}
              directly. Official sources open in the same tab and say they leave the site.
            </p>
          </Specimen>
          <Rules
            items={[
              "Primary: gold fill, obsidian text. One per screen. The header's button fills only after the page's own primary has scrolled away.",
              "Secondary: a hairline outline. Hover strengthens the line; it never turns gold.",
              "Quiet: back, skip, cancel.",
              "48px tall on desktop, 56px on phones. Labels say exactly what happens.",
            ]}
          />
        </div>
      </div>
    </SystemSection>
  );
}

const journey = [
  { number: undefined, name: "Service" },
  { number: undefined, name: "Briefing" },
  { number: "01", name: "Understand" },
  { number: "02", name: "Prepare" },
  { number: "03", name: "Plan" },
  { number: "04", name: "Invest" },
  { number: "05", name: "Retire" },
  { number: "06", name: "Next mission" },
];

const legend: Array<{ state: StatusState; word: string; meaning: string }> = [
  { state: "pending", word: "Pending", meaning: "Nothing has happened yet." },
  { state: "review", word: "Review", meaning: "Needs attention now." },
  { state: "ready", word: "Ready", meaning: "Prepared, not yet done." },
  { state: "complete", word: "Complete", meaning: "Done." },
  { state: "ahead", word: "Ahead", meaning: "The future: open, not pending." },
];

export function LabelsSection() {
  return (
    <SystemSection
      id="labels"
      number="07"
      title="Mission labels and status"
      intro="The structure borrowed from planning, not the costume. Mission labels mark only the steps of the journey. Status words and lamps report state, as a board in an operations room would. Metadata lives in a title block, like the corner of a technical drawing."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-16">
        <Specimen label="Mission labels: the journey's sequence, and nothing else">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {journey.map((j) => (
              <MissionLabel key={j.name} number={j.number} name={j.name} />
            ))}
          </div>
        </Specimen>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2">
          <Specimen label="Status: a word, always, with a lamp">
            <dl className="space-y-3">
              {legend.map((l) => (
                <div key={l.state} className="flex items-center gap-4">
                  <dt
                    className={`type-label flex w-32 items-center gap-2.5 ${l.state === "pending" || l.state === "review" ? "text-amber" : "text-gold"}`}
                  >
                    <StatusLamp state={l.state} />
                    {l.word}
                  </dt>
                  <dd className="text-[0.875rem] text-silver">{l.meaning}</dd>
                </div>
              ))}
            </dl>
          </Specimen>
          <Specimen label="Dates and title blocks">
            <p className="type-data text-platinum">
              <DateStamp iso="2026-11-28" />
            </p>
            <TitleBlock
              className="mt-6"
              columns={2}
              items={[
                { label: "Source", value: "Official guidance" },
                { label: "Last reviewed", value: <DateStamp iso="2026-11-14" /> },
                { label: "Jurisdiction", value: "US federal" },
                { label: "Retirement system", value: "All" },
              ]}
            />
          </Specimen>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2">
          <Specimen label="Mission panel: arrival (hero)">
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
            />
          </Specimen>
          <Specimen label="Mission panel: debrief (final call to action)">
            <MissionPanel
              title="Mission status"
              rows={[
                { label: "Service", state: "complete", status: "Complete" },
                { label: "Benefits", state: "complete", status: "Reviewed" },
                { label: "Plan", state: "ready", status: "Ready" },
                { label: "Future", state: "ahead", status: "Ahead" },
              ]}
            />
          </Specimen>
        </div>

        <Specimen label="Information still to be supplied">
          <p className="max-w-(--measure-body) text-silver">
            Shown exactly like this until MISSION 20 provides it: <PlaceholderToken name="LICENSE INFORMATION" />. A
            production build refuses to ship while any remain.
          </p>
        </Specimen>
      </div>
    </SystemSection>
  );
}

export function NavigationSection() {
  const nav = primaryNav.map((r) => ({ href: r.path, label: r.navLabel }));
  const secondary = [
    { href: routes.contact.path, label: "Contact" },
    { href: routes.methodology.path, label: "Methodology" },
  ];
  const labels = Object.values(routes).map((r) => ({ path: r.path, label: r.label }));
  const shared = {
    nav,
    secondary,
    labels,
    cta: { href: routes.calculator.path, label: "Start your mission" },
    independence: business.independence.short,
    contact: demoContact,
  };
  return (
    <SystemSection
      id="navigation"
      number="08"
      title="Navigation"
      fullWidth={
        <>
          {(
            [
              ["top", "At the top of a page: transparent and roomy, so the scene shows through."],
              [
                "deep",
                "While reading: compact, the one glass surface, a hairline below. The button fills once the page's own primary has scrolled away.",
              ],
            ] as const
          ).map(([state, caption]) => (
            <figure key={state}>
              <div className="relative h-36 overflow-hidden border-y border-hairline" inert aria-hidden="true">
                <RoomDrawing
                  state="before"
                  className="absolute top-[-140%] left-1/2 h-[380%] w-auto max-w-none -translate-x-1/2 text-platinum opacity-45"
                />
                <HeaderBar {...shared} preview={state} />
              </div>
              <figcaption className="page-grid mt-3">
                <span className="col-span-full text-[0.8125rem] text-silver lg:col-start-5 lg:col-end-17">
                  {caption}
                </span>
              </figcaption>
            </figure>
          ))}
        </>
      }
      intro="Part of the brand, not a website template. It stays out of the way at the top of a page, compacts into the one glass surface as you read, and tells you where you are with a position label. Below 1200px the links move into a full-screen sheet."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-14">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2">
          <Specimen label="Menu sheet (phones, tablets, small laptops)">
            <p className="mb-5 max-w-(--measure-body) text-[0.9375rem] text-silver">
              Opens like a drawer from the hairline under the bar. Focus stays inside; Escape closes it and returns you
              to the button you came from.
            </p>
            <MenuDemo {...shared} />
          </Specimen>
          <Specimen label="Phase lines: the homepage journey indicator">
            <div className="flex justify-end border border-hairline p-6">
              <PhaseRail
                activeId="nav-understand"
                phases={[
                  { id: "nav-service", label: "Service" },
                  { id: "nav-briefing", label: "Briefing" },
                  { id: "nav-understand", label: "Understand", number: "01" },
                  { id: "nav-prepare", label: "Prepare", number: "02" },
                  { id: "nav-plan", label: "Plan", number: "03" },
                  { id: "nav-invest", label: "Invest", number: "04" },
                  { id: "nav-retire", label: "Retire", number: "05" },
                  { id: "nav-next", label: "Next mission", number: "06" },
                ]}
              />
            </div>
            <p className="mt-3 text-[0.8125rem] text-silver">
              Hover the ticks to read them. Wired to scrolling in phase 05.
            </p>
          </Specimen>
        </div>
      </div>
    </SystemSection>
  );
}
