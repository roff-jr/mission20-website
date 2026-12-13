import { MissionLabel } from "@/components/ui/MissionLabel";
import { TitleBlock } from "@/components/ui/TitleBlock";
import { DateStamp } from "@/components/ui/DateStamp";
import { contrastRatio } from "@/design/contrast";
import { color, contrastPairs, forbiddenTextPairs, grid, spacing, type, viewport } from "@/design/tokens";
import { cx } from "@/lib/cx";
import { GridOverlayToggle } from "./widgets";
import { Rules, Specimen, SystemSection, ScrollRegion } from "./Section";

const roles: Array<{ token: keyof typeof color; name: string; role: string; core: boolean }> = [
  { token: "obsidian", name: "Obsidian", role: "The field. Never flat: grain and one light direction.", core: true },
  { token: "forest", name: "Deep Forest", role: "Panels and raised surfaces.", core: true },
  { token: "command", name: "Command Green", role: "Selected and active areas.", core: true },
  { token: "platinum", name: "Platinum", role: "Primary text, the mark, the line.", core: true },
  { token: "silver", name: "Muted Silver", role: "Secondary text, axes, quiet labels.", core: true },
  {
    token: "gold",
    name: "Champagne Gold",
    role: "Light that has landed: the next action, the visitor's own numbers.",
    core: true,
  },
  {
    token: "amber",
    name: "Amber",
    role: "Attention: pending states and shortfalls. Always outlined or hatched.",
    core: true,
  },
  { token: "silver-300", name: "Silver 300", role: "Secondary text on Command Green.", core: false },
  { token: "ink", name: "Ink", role: "Input wells.", core: false },
  { token: "dawn", name: "Dawn", role: "Field for Life After Service and Legacy only.", core: false },
  { token: "signal", name: "Signal", role: "Form errors only, with icon and words.", core: false },
];

/** Approximate share of a typical screen. Gold stays scarce. */
const proportion: Array<[keyof typeof color, number]> = [
  ["obsidian", 60],
  ["forest", 14],
  ["command", 5],
  ["platinum", 12],
  ["silver", 6],
  ["gold", 2.5],
  ["amber", 0.5],
];

export function ColourSection() {
  return (
    <SystemSection
      id="colour"
      number="02"
      title="Colour"
      intro="A dark, restrained palette that gets its depth from light, texture and surface rather than from flat blocks of colour. Gold is scarce on purpose: when it appears, it means something."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {roles.map((r) => (
            <div key={r.token}>
              <div
                className={cx(
                  "aspect-[4/3] border",
                  r.token === "obsidian" ? "border-hairline-strong" : "border-transparent",
                )}
                style={{ background: color[r.token] }}
              />
              <p className="mt-3 font-semibold text-platinum">{r.name}</p>
              <p className="type-data text-[0.8125rem] text-silver">{color[r.token]}</p>
              <p className="mt-1.5 text-[0.8125rem] text-silver">{r.role}</p>
              {!r.core && <p className="mt-1 text-[0.75rem] text-silver/80">Derived from the core palette</p>}
            </div>
          ))}
        </div>

        <Specimen label="Proportion on a typical screen">
          <div className="flex h-10 border border-hairline">
            {proportion.map(([t, share]) => (
              <div key={t} title={`${t}: ${share}%`} style={{ width: `${share}%`, background: color[t] }} />
            ))}
          </div>
          <p className="mt-3 max-w-(--measure-body) text-[0.875rem] text-silver">
            Gold covers no more than about five per cent of any screen: one primary action, the visitor&rsquo;s own
            figures, the focus ring, light in the scene.
          </p>
        </Specimen>

        <Specimen label="Approved text pairs (WCAG 2.1, calculated from the tokens)">
          <ScrollRegion label="Approved text pairs">
            <table className="w-full min-w-xl border-collapse text-left text-[0.875rem]">
              <thead>
                <tr>
                  {["Sample", "Text on background", "Use", "Contrast", "Needs"].map((h) => (
                    <th key={h} scope="col" className="border-b border-hairline-strong py-2 pr-6 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {contrastPairs.map((p) => {
                  const ratio = contrastRatio(color[p.fg], color[p.bg]);
                  return (
                    <tr key={`${p.fg}-${p.bg}`}>
                      <td className="border-b border-hairline py-2 pr-6">
                        <span
                          className="inline-block px-2.5 py-1 font-semibold"
                          style={{ background: color[p.bg], color: color[p.fg] }}
                        >
                          Aa
                        </span>
                      </td>
                      <td className="border-b border-hairline py-2 pr-6 text-platinum">
                        {p.fg} on {p.bg}
                      </td>
                      <td className="border-b border-hairline py-2 pr-6 text-silver">{p.use}</td>
                      <td className="type-data border-b border-hairline py-2 pr-6 text-platinum">
                        {ratio.toFixed(1)}:1
                      </td>
                      <td className="type-data border-b border-hairline py-2 pr-6 text-silver">{p.min}:1</td>
                    </tr>
                  );
                })}
                {forbiddenTextPairs.map((p) => (
                  <tr key={`no-${p.fg}-${p.bg}`}>
                    <td className="border-b border-hairline py-2 pr-6">
                      <svg width="40" height="28" role="img" aria-label={`Failing sample: ${p.fg} text on ${p.bg}`}>
                        <rect width="40" height="28" fill={color[p.bg]} />
                        <text
                          x="10"
                          y="19"
                          fontSize="14"
                          fontWeight="600"
                          fill={color[p.fg]}
                          fontFamily="var(--font-body)"
                        >
                          Aa
                        </text>
                      </svg>
                    </td>
                    <td className="border-b border-hairline py-2 pr-6 text-platinum">
                      {p.fg} on {p.bg}
                    </td>
                    <td className="border-b border-hairline py-2 pr-6 text-signal">Not for text. Use silver-300.</td>
                    <td className="type-data border-b border-hairline py-2 pr-6 text-signal">
                      {contrastRatio(color[p.fg], color[p.bg]).toFixed(1)}:1
                    </td>
                    <td className="type-data border-b border-hairline py-2 pr-6 text-silver">4.5:1</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
        </Specimen>

        <Rules
          items={[
            "Gold and amber are close in hue, so they never sit side by side at the same weight. Gold is solid and means light or action; amber is outlined or hatched and means attention.",
            "Colour never carries meaning alone: every status has a word, every error has an icon and a sentence.",
            "Light comes from the upper right. Gradients, highlights and shadows all agree with it.",
          ]}
        />
      </div>
    </SystemSection>
  );
}

const typeSamples: Array<{ token: keyof typeof type; sample: string; use: string }> = [
  { token: "statement", sample: "It's the beginning of your next one.", use: "Two moments on the whole site" },
  { token: "h1", sample: "Your next mission starts before you retire.", use: "One per page" },
  { token: "h2", sample: "Know what you've earned.", use: "Section headings" },
  { token: "h3", sample: "Retirement income", use: "Sub-sections, drawers, menu links" },
  {
    token: "lead",
    sample:
      "Your military career may have an end date. Your financial future shouldn't. Understand your retirement options, organize your benefits and prepare for life beyond service.",
    use: "Introductions",
  },
  {
    token: "body",
    sample:
      "Retirement decisions can involve more than a monthly income. Understanding the benefits and financial resources relevant to your situation is the first step toward making informed decisions.",
    use: "Reading text, 62 characters a line at most",
  },
  {
    token: "small",
    sample: "Confirm what applies to you with the official sources listed below.",
    use: "Notes, captions",
  },
  { token: "label", sample: "Mission 01", use: "Mission labels, status words, position labels" },
  { token: "figure", sample: "$1,150", use: "The one number that matters in a view" },
  { token: "data", sample: "28 NOV 2026", use: "Tables, axes, codes, dates" },
];

/** Literal class names, so Tailwind generates every type utility. */
const typeClass: Record<keyof typeof type, string> = {
  statement: "type-statement",
  h1: "type-h1",
  h2: "type-h2",
  h3: "type-h3",
  lead: "type-lead",
  body: "type-body",
  small: "type-small",
  label: "type-label",
  figure: "type-figure",
  data: "type-data",
};

export function TypeSection() {
  return (
    <SystemSection
      id="type"
      number="03"
      title="Typography"
      intro={
        <>
          Space Grotesk for headings, labels and figures: precise and a little technical. Manrope for everything you
          read and operate: calm and open. Headlines in sentence case. Uppercase is rare, so it still means something:
          mission labels, status words, codes and dates.
        </>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12">
        {typeSamples.map(({ token, sample, use }) => {
          const t = type[token];
          return (
            <div
              key={token}
              className="grid grid-cols-[minmax(0,1fr)] gap-4 border-t border-hairline-subtle pt-6 lg:grid-cols-[12rem_1fr]"
            >
              <div className="text-[0.8125rem] text-silver">
                <p className="font-semibold text-platinum">{token}</p>
                <p className="mt-1">
                  {t.family === "display" ? "Space Grotesk" : "Manrope"} {t.weight}
                </p>
                <p className="type-data text-[0.8125rem]">
                  {t.min === t.max ? `${t.min}px` : `${t.min}–${t.max}px`}, {t.lineHeight}
                </p>
                <p className="mt-1">{use}</p>
              </div>
              <p className={cx(typeClass[token], "max-w-[62ch] text-platinum", token === "lead" && "text-silver")}>
                {sample}
              </p>
            </div>
          );
        })}

        <Specimen label="Composed: margin log, heading, introduction and title block">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-8 border border-hairline p-8 lg:grid-cols-[10rem_1fr]">
            <MissionLabel number="01" name="Understand" />
            <div>
              <h3 className="type-h2">Know what you&apos;ve earned.</h3>
              <p className="type-lead mt-5 max-w-(--measure-lead) text-silver">
                Retirement decisions can involve more than a monthly income. Understanding the benefits and financial
                resources relevant to your situation is the first step toward making informed decisions.
              </p>
              <TitleBlock
                className="mt-8 max-w-2xl"
                items={[
                  { label: "Source", value: "Official guidance" },
                  { label: "Updated", value: <DateStamp iso="2026-11-14" /> },
                  { label: "Jurisdiction", value: "US federal" },
                  { label: "Applies to", value: "All systems" },
                ]}
              />
            </div>
          </div>
        </Specimen>

        <Rules
          items={[
            `Sizes scale fluidly between ${viewport.min}px and ${viewport.max}px screens and stop growing after that. Large screens get more room, not bigger type.`,
            "Headings never use bold. Medium weight and tight spacing carry their authority.",
            "Numbers in tables, labels and figures use tabular figures, so columns line up.",
            "Dates use the military style: 28 NOV 2026. Screen readers hear “28 November 2026”.",
          ]}
        />
      </div>
    </SystemSection>
  );
}

export function GridSection() {
  return (
    <SystemSection
      id="grid"
      number="04"
      title="Grid and spacing"
      intro="Twenty columns on laptops and up, ten on tablets, four on phones. Twenty divides into halves, quarters, fifths and tenths, and quietly carries the name. Layouts are asymmetric by default: the margin log on the left, content from column five."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-14">
        <div>
          <div className="grid grid-cols-20 gap-1 max-lg:hidden" aria-hidden="true">
            {Array.from({ length: 20 }, (_, i) => (
              <div
                key={i}
                className={cx(
                  "flex h-28 items-end justify-center pb-2 text-[0.6875rem] tabular-nums",
                  i < 4
                    ? "bg-command text-silver-300"
                    : i < 16
                      ? "bg-forest text-silver"
                      : "border border-dashed border-hairline text-silver",
                )}
              >
                {i + 1}
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-4 text-[0.875rem] text-silver md:grid-cols-3">
            <p>
              <span className="font-semibold text-platinum">Columns 1–4: margin log.</span> Mission label, position,
              metadata.
            </p>
            <p>
              <span className="font-semibold text-platinum">Columns 5–16: content.</span> Headings, reading text,
              components.
            </p>
            <p>
              <span className="font-semibold text-platinum">Columns 17–20: room.</span> Notes, panels, or nothing at
              all.
            </p>
          </div>
          <div className="mt-6">
            <GridOverlayToggle />
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2">
          <Specimen label="Spacing scale (4px base)">
            <div className="space-y-2">
              {spacing.scale.map((s) => (
                <div key={s} className="flex items-center gap-4">
                  <span className="type-data w-10 text-right text-[0.8125rem] text-silver">{s}</span>
                  <span className="h-3 bg-platinum/70" style={{ width: Math.min(s, 192) * 1.5 }} />
                </div>
              ))}
            </div>
          </Specimen>
          <Specimen label="Grid by breakpoint">
            <table className="w-full border-collapse text-left text-[0.875rem]">
              <thead>
                <tr>
                  {["Screen", "Columns", "Gutter", "Margin"].map((h) => (
                    <th key={h} scope="col" className="border-b border-hairline-strong py-2 pr-4 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="tabular-nums">
                <tr>
                  <td className="border-b border-hairline py-2 pr-4">Phone</td>
                  <td className="border-b border-hairline py-2 pr-4">{grid.mobile.columns}</td>
                  <td className="border-b border-hairline py-2 pr-4">{grid.mobile.gutter}px</td>
                  <td className="border-b border-hairline py-2 pr-4">{grid.mobile.margin}px</td>
                </tr>
                <tr>
                  <td className="border-b border-hairline py-2 pr-4">Tablet</td>
                  <td className="border-b border-hairline py-2 pr-4">{grid.tablet.columns}</td>
                  <td className="border-b border-hairline py-2 pr-4">{grid.tablet.gutter}px</td>
                  <td className="border-b border-hairline py-2 pr-4">{grid.tablet.margin}px</td>
                </tr>
                <tr>
                  <td className="border-b border-hairline py-2 pr-4">Laptop and up</td>
                  <td className="border-b border-hairline py-2 pr-4">{grid.desktop.columns}</td>
                  <td className="border-b border-hairline py-2 pr-4">{grid.desktop.gutter}px</td>
                  <td className="border-b border-hairline py-2 pr-4">
                    {grid.desktop.margin.min}–{grid.desktop.margin.max}px
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-4 text-[0.875rem] text-silver">
              Content stops widening at {grid.maxContent}px. Sections are 160–192px apart on desktop, 72–96px on phones.
            </p>
          </Specimen>
        </div>
      </div>
    </SystemSection>
  );
}
