import { cx } from "@/lib/cx";
import { ChartFrame } from "./ChartFrame";
import { DrawOnView } from "./DrawOnView";

/** score is null when the visitor skipped the question that feeds it. */
export type Factor = { name: string; description: string; score: number | null };

/** Words, not numbers: a precise score would imply a validated assessment. */
export function levelFor(score: number): "Limited" | "Developing" | "Solid" | "Strong" {
  if (score < 0.35) return "Limited";
  if (score < 0.6) return "Developing";
  if (score < 0.85) return "Solid";
  return "Strong";
}

const C = 120;
const R = 94;
const SPAN = 60;
const GAP = 7;

function point(angle: number, r: number) {
  const a = ((angle - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
}

function arc(start: number, end: number, r: number) {
  const [x1, y1] = point(start, r);
  const [x2, y2] = point(end, r);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${end - start > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/**
 * Retirement readiness as an instrument bezel: fine ticks around the edge,
 * six factor arcs clockwise from the top, and a band word in the centre.
 */
const NOT_ANSWERED = "Not answered";
const level = (score: number | null) => (score === null ? NOT_ANSWERED : levelFor(score));

export function ReadinessBezel({ factors, band, note }: { factors: readonly Factor[]; band: string; note?: string }) {
  const ticks = Array.from({ length: 120 }, (_, i) => i * 3);
  const answered = factors.filter((f): f is Factor & { score: number } => f.score !== null);
  return (
    <ChartFrame
      summary={
        <>
          Readiness reads <strong className="font-semibold">{band.toLowerCase()}</strong>. Strongest:{" "}
          {[...answered].sort((a, b) => b.score - a.score)[0]?.name.toLowerCase()}. Most room to improve:{" "}
          {[...answered].sort((a, b) => a.score - b.score)[0]?.name.toLowerCase()}.
        </>
      }
      note={note}
      table={{
        caption: "Retirement readiness by factor",
        columns: ["Factor", "Level"],
        rows: factors.map((f) => [f.name, level(f.score)]),
      }}
    >
      <div className="grid items-center gap-10 md:grid-cols-[minmax(0,18rem)_1fr]">
        <DrawOnView className="relative mx-auto aspect-square w-full max-w-72">
          <svg viewBox="0 0 240 240" className="size-full">
            {ticks.map((t) => {
              const major = t % SPAN === 0;
              const [x1, y1] = point(t, major ? 104 : 112);
              const [x2, y2] = point(t, 117);
              return (
                <line
                  key={t}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="currentColor"
                  strokeWidth={major ? 1 : 0.75}
                  className={major ? "text-platinum/60" : "text-platinum/20"}
                />
              );
            })}
            {factors.map((f, i) => {
              const start = i * SPAN + GAP / 2;
              const end = start + SPAN - GAP;
              const filled = start + (end - start) * Math.max(0, Math.min(1, f.score ?? 0));
              return (
                <g key={f.name}>
                  <path
                    d={arc(start, end, R)}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={6}
                    className="text-platinum/10"
                  />
                  {(f.score ?? 0) > 0 && (
                    <path
                      d={arc(start, filled, R)}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={6}
                      pathLength={1}
                      className="chart-draw text-gold"
                      style={{ transitionDelay: `${i * 90}ms` }}
                    />
                  )}
                </g>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="type-label text-silver">Readiness</span>
            <span className="type-h3 mt-1 text-platinum">{band}</span>
          </div>
        </DrawOnView>

        <ol className="grid gap-x-8 gap-y-4 md:grid-cols-2">
          {factors.map((f, i) => (
            <li key={f.name} className="grid grid-cols-[1.5rem_1fr] gap-x-3">
              <span className="type-data pt-0.5 text-silver">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-platinum">{f.name}</span>
                  <span
                    className={cx(
                      "text-[0.8125rem]",
                      f.score !== null && f.score < 0.35 ? "text-amber" : "text-silver",
                    )}
                  >
                    {level(f.score)}
                  </span>
                </p>
                <p className="mt-1 text-[0.875rem] text-silver">{f.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </ChartFrame>
  );
}
