import { Logo } from "@/components/brand/Logo";
import { Mark } from "@/components/brand/Mark";
import { Icon } from "@/components/ui/Icon";
import { CHAMFER_DEPTH, GAP_WIDTH, LOCKUP, MARK_GRID, markPath, PILLAR_WIDTH, pixelFitMark } from "@/design/brand";
import { getLockup, logoColourways, lockupVariants } from "@/design/lockups";
import { Rules, Specimen, SystemSection, ScrollRegion } from "./Section";

function Construction() {
  const grid = Array.from({ length: MARK_GRID + 1 }, (_, i) => i);
  return (
    <svg
      viewBox="-3 -2 27 27"
      className="w-full max-w-md text-platinum"
      role="img"
      aria-label="Construction of the mark on a 20-unit grid: two pillars 8 units wide, a 4-unit gap, cut at 45 degrees from the outer corners to a valley at 40% of the height."
    >
      <g stroke="currentColor" strokeWidth="0.03" className="text-platinum/15">
        {grid.map((i) => (
          <g key={i}>
            <line x1={i} y1={0} x2={i} y2={MARK_GRID} />
            <line x1={0} y1={i} x2={MARK_GRID} y2={i} />
          </g>
        ))}
      </g>
      <path d={markPath} fill="currentColor" className="text-platinum/90" />
      {/* valley line */}
      <line
        x1={-1}
        y1={CHAMFER_DEPTH}
        x2={21}
        y2={CHAMFER_DEPTH}
        stroke="var(--color-gold)"
        strokeWidth="0.06"
        strokeDasharray="0.3 0.3"
      />
      <text x={21.4} y={CHAMFER_DEPTH + 0.35} fontSize="0.9" fill="var(--color-gold)" fontFamily="var(--font-display)">
        40%
      </text>
      {/* 45° cut */}
      <path d="M2.6 0.9 A 2 2 0 0 0 1.4 1.4" fill="none" stroke="var(--color-gold)" strokeWidth="0.06" />
      <text x={2.9} y={2.6} fontSize="0.9" fill="var(--color-gold)" fontFamily="var(--font-display)">
        45°
      </text>
      {/* dimensions */}
      <g stroke="currentColor" strokeWidth="0.05" className="text-silver">
        {[0, PILLAR_WIDTH, PILLAR_WIDTH + GAP_WIDTH, MARK_GRID].map((x) => (
          <line key={x} x1={x} y1={21} x2={x} y2={22.6} />
        ))}
        <line x1={0} y1={21.8} x2={MARK_GRID} y2={21.8} />
      </g>
      {[
        [PILLAR_WIDTH / 2, "8"],
        [PILLAR_WIDTH + GAP_WIDTH / 2, "4"],
        [MARK_GRID - PILLAR_WIDTH / 2, "8"],
      ].map(([x, t]) => (
        <text
          key={String(x)}
          x={Number(x)}
          y={24}
          fontSize="0.9"
          textAnchor="middle"
          fill="var(--color-silver)"
          fontFamily="var(--font-display)"
        >
          {t}
        </text>
      ))}
    </svg>
  );
}

function PixelGrid({ size, padding }: { size: number; padding: number }) {
  const fit = pixelFitMark(size, padding);
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-40"
      role="img"
      aria-label={`${size} pixel favicon, pillars ${fit.pillar}px, gap ${fit.gap}px`}
    >
      <rect width={size} height={size} fill="var(--color-obsidian)" />
      <path d={fit.path} fill="var(--color-platinum)" />
      <g stroke="var(--color-gold)" strokeOpacity="0.25" strokeWidth={size / 320}>
        {Array.from({ length: size + 1 }, (_, i) => (
          <g key={i}>
            <line x1={i} y1={0} x2={i} y2={size} />
            <line x1={0} y1={i} x2={size} y2={i} />
          </g>
        ))}
      </g>
    </svg>
  );
}

const lockupUse: Record<string, { name: string; use: string; min: string }> = {
  primary: {
    name: "Primary lockup",
    use: "The default. Navigation, footer, documents, the report.",
    min: `Minimum ${LOCKUP.minLockupWidthPx}px wide`,
  },
  horizontal: {
    name: "Horizontal lockup with descriptor",
    use: "Wide formats: letterhead, report header, email signature.",
    min: "Minimum 240px wide",
  },
  stacked: {
    name: "Stacked lockup",
    use: "Square and portrait formats: social covers, the footer, title pages.",
    min: "Minimum 72px wide",
  },
  symbol: { name: "Symbol", use: "Favicon, app icon, avatars, watermarks; anywhere under 120px.", min: "Minimum 16px" },
};

export function LogoSection() {
  const primary = getLockup("primary");
  const clearPx = (primary.clearSpace / primary.height) * 40;
  return (
    <SystemSection
      id="logo"
      number="01"
      title="Logo"
      intro={
        <>
          Two pillars and the space between them: the career you served and the life after it, with the transition in
          the middle, where planning happens. Cut at 45° so the peaks sit at the outer edges and the valley reads as an
          M. The number 20 lives in the construction (a 20-unit grid) and in the wordmark, not as a badge.
        </>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-16">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,28rem)_1fr]">
          <Construction />
          <Rules
            items={[
              "20 × 20 grid. Pillars 8, gap 4, pillars 8.",
              "Each pillar is cut at 45° from its outer top corner to the gap. The valley sits at 40% of the height.",
              "The gap runs to the baseline. It is the doorway the site opens through (the opening, §12).",
              "The mark is always solid and one colour. It never takes gold: gold is light, not a logo colour.",
            ]}
          />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-px border border-hairline bg-hairline md:grid-cols-2">
          {lockupVariants.map((v) => (
            <div key={v} className="flex flex-col justify-between gap-10 bg-obsidian p-8">
              <div className="flex min-h-28 items-center text-platinum">
                <Logo fluid variant={v} height={v === "stacked" ? 96 : v === "symbol" ? 64 : 40} />
              </div>
              <div>
                <p className="font-semibold text-platinum">{lockupUse[v].name}</p>
                <p className="mt-1 text-[0.875rem] text-silver">{lockupUse[v].use}</p>
                <p className="mt-1 text-[0.875rem] text-silver">{lockupUse[v].min}</p>
              </div>
            </div>
          ))}
        </div>

        <Specimen label="Light and dark applications">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-px border border-hairline bg-hairline md:grid-cols-2">
            <div className="flex min-h-40 items-center justify-center bg-obsidian p-8 text-platinum">
              <Logo fluid variant="horizontal" height={36} />
            </div>
            <div className="flex min-h-40 items-center justify-center bg-platinum p-8 text-obsidian">
              <Logo fluid variant="horizontal" height={36} />
            </div>
          </div>
        </Specimen>

        <Specimen label="Monochrome: four colourways, one colour each, no gradients">
          <div className="grid grid-cols-2 gap-px border border-hairline bg-hairline md:grid-cols-4">
            {(
              [
                ["On dark", "#0B0F0D", logoColourways["on-dark"]],
                ["On light", "#D8DAD6", logoColourways["on-light"]],
                ["Black", "#FFFFFF", logoColourways.black],
                ["White", "#4A504C", logoColourways.white],
              ] as const
            ).map(([name, bg, fg]) => (
              <div key={name} className="p-6" style={{ background: bg, color: fg }}>
                <Logo fluid variant="stacked" height={64} />
                <p className="mt-6 text-[0.8125rem]" style={{ color: fg, opacity: 0.75 }}>
                  {name}, {fg}
                </p>
              </div>
            ))}
          </div>
        </Specimen>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2">
          <Specimen label="Small sizes: the symbol at actual size">
            <div className="flex items-end gap-8 text-platinum">
              {[48, 32, 24, 20, 16].map((s) => (
                <div key={s} className="flex flex-col items-center gap-3">
                  <Mark size={s} />
                  <span className="type-data text-[0.75rem] text-silver">{s}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 max-w-(--measure-body) text-[0.875rem] text-silver">
              Below {LOCKUP.minLockupWidthPx}px wide the wordmark stops being legible, so use the symbol alone.
            </p>
          </Specimen>
          <Specimen label="Favicon: pixel-fitted so every vertical edge lands on a whole pixel">
            <div className="flex flex-wrap items-end gap-8">
              <div>
                <PixelGrid size={16} padding={2} />
                <p className="mt-2 text-[0.8125rem] text-silver">16px: 5 | 2 | 5</p>
              </div>
              <div>
                <PixelGrid size={32} padding={2} />
                <p className="mt-2 text-[0.8125rem] text-silver">32px: 11 | 6 | 11</p>
              </div>
            </div>
          </Specimen>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2">
          <Specimen label="Clear space: two gap-widths of the mark on every side">
            <div className="inline-block border border-dashed border-gold/50" style={{ padding: clearPx }}>
              <div className="text-platinum outline outline-1 outline-hairline">
                <Logo height={40} />
              </div>
            </div>
          </Specimen>
          <Specimen label="Never">
            <div className="grid grid-cols-2 gap-px border border-hairline bg-hairline">
              {[
                { label: "Stretch or squash it", style: { transform: "scaleX(1.45)", transformOrigin: "left" } },
                {
                  label: "Outline it",
                  className:
                    "[&_path]:fill-transparent [&_path]:stroke-platinum [&_path]:[stroke-width:1] [&_path]:[vector-effect:non-scaling-stroke]",
                },
                { label: "Make it gold", className: "text-gold" },
                { label: "Add glows or effects", style: { filter: "drop-shadow(0 0 10px rgb(199 167 91 / 0.9))" } },
              ].map((d) => (
                <div key={d.label} className="bg-obsidian p-6">
                  <div className={`text-platinum ${d.className ?? ""}`} style={d.style}>
                    <Logo height={22} title="" />
                  </div>
                  <p className="mt-5 flex items-center gap-2 text-[0.8125rem] text-silver">
                    <Icon name="close" size={16} className="text-signal" />
                    {d.label}
                  </p>
                </div>
              ))}
            </div>
          </Specimen>
        </div>

        <Specimen label="Files (outlined vectors; no font needed)">
          <ScrollRegion label="Logo files">
            <table className="w-full min-w-xl border-collapse text-left text-[0.875rem]">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-hairline-strong py-2 pr-6 font-semibold">
                    Lockup
                  </th>
                  {Object.keys(logoColourways).map((c) => (
                    <th key={c} scope="col" className="border-b border-hairline-strong py-2 pr-6 font-semibold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lockupVariants.map((v) => (
                  <tr key={v}>
                    <th scope="row" className="border-b border-hairline py-2 pr-6 font-normal text-platinum">
                      {lockupUse[v].name}
                    </th>
                    {Object.keys(logoColourways).map((c) => (
                      <td key={c} className="border-b border-hairline py-2 pr-6">
                        <a
                          href={`/brand/mission20-${v}-${c}.svg`}
                          download
                          className="text-silver underline decoration-hairline-emphasis underline-offset-4 hover:text-platinum"
                        >
                          SVG
                        </a>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
        </Specimen>
      </div>
    </SystemSection>
  );
}
