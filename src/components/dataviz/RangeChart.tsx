import { usdCompact } from "@/lib/format";
import { ChartFrame } from "./ChartFrame";
import { DrawOnView } from "./DrawOnView";

export type Scenario = { key: "low" | "base" | "high"; label: string; values: readonly number[] };

/** First age at which a series reaches zero, or null if it never does. */
export function depletionAge(values: readonly number[], startAge: number): number | null {
  const i = values.findIndex((v) => v <= 0);
  return i === -1 ? null : startAge + i;
}

/**
 * A projection as a range, never a single confident line: the band between
 * lower and higher return assumptions, the base case in gold, depletion
 * points labelled in words ("about age 81"). Lines are SVG; every label is
 * HTML, so text stays legible at phone width.
 */
export function RangeChart({
  startAge,
  scenarios,
  note,
  assumptions,
}: {
  startAge: number;
  scenarios: readonly [Scenario, Scenario, Scenario];
  note?: string;
  assumptions: string;
}) {
  const [low, base, high] = scenarios;
  const n = base.values.length;
  const endAge = startAge + n - 1;
  const yMax = Math.max(...scenarios.flatMap((s) => s.values));
  // About five gridlines whatever the scale: 250K, 500K, 1M, 2M, 5M…
  const step =
    [100_000, 250_000, 500_000, 1_000_000, 2_000_000, 5_000_000, 10_000_000].find((s) => yMax / s <= 6) ?? 20_000_000;
  const niceMax = Math.max(step, Math.ceil(yMax / step) * step);
  const x = (i: number) => (i / (n - 1)) * 100;
  const y = (v: number) => 100 - (Math.max(0, v) / niceMax) * 100;
  const path = (values: readonly number[]) =>
    values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join("");
  /** A line stops where savings run out; nothing continues along the axis. */
  const line = (values: readonly number[]) => {
    const end = values.findIndex((v) => v <= 0);
    return path(end === -1 ? values : values.slice(0, end + 1));
  };
  const band = `${path(high.values)}${[...low.values]
    .map((v, i) => [i, v] as const)
    .reverse()
    .map(([i, v]) => `L${x(i).toFixed(2)} ${y(v).toFixed(2)}`)
    .join("")}Z`;
  const ages = [low, base, high].map((s) => ({ s, age: depletionAge(s.values, startAge) }));
  const yTicks = Array.from({ length: niceMax / step + 1 }, (_, i) => i * step);
  const xTicks = Array.from(
    { length: Math.floor((endAge - startAge) / 10) + 1 },
    (_, i) => Math.ceil(startAge / 10) * 10 + i * 10,
  ).filter((a) => a <= endAge);

  return (
    <ChartFrame
      summary={
        <>
          Under the base assumptions, projected savings would cover the gap until{" "}
          {ages[1].age ? <>about age {ages[1].age}</> : <>beyond age {endAge}</>}. Across the range shown:{" "}
          {ages[0].age ? `about ${ages[0].age}` : `beyond ${endAge}`} to{" "}
          {ages[2].age ? `about ${ages[2].age}` : `beyond ${endAge}`}.
        </>
      }
      note={note}
      table={{
        caption: "Projected savings by age under three return assumptions",
        columns: ["Age", low.label, base.label, high.label],
        rows: base.values
          .map((_, i) => i)
          .filter((i) => (startAge + i) % 5 === 0 || i === 0)
          .map((i) => [String(startAge + i), ...scenarios.map((s) => usdCompact(Math.max(0, s.values[i])))]),
      }}
    >
      <DrawOnView>
        <div className="grid grid-cols-[3.5rem_1fr] gap-x-3">
          <div className="relative h-64 md:h-72">
            {yTicks.map((t) => (
              <span
                key={t}
                className="type-data absolute right-0 -translate-y-1/2 text-[0.75rem] text-silver"
                style={{ top: `${y(t)}%` }}
              >
                {usdCompact(t)}
              </span>
            ))}
          </div>
          <div className="relative h-64 border-b border-l border-hairline-strong md:h-72">
            {yTicks.slice(1).map((t) => (
              <span
                key={t}
                aria-hidden="true"
                className="absolute inset-x-0 border-t border-hairline-subtle"
                style={{ top: `${y(t)}%` }}
              />
            ))}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="chart-reveal absolute inset-0 size-full overflow-visible"
            >
              <path d={band} className="fill-gold/10" />
              <path
                d={line(low.values)}
                fill="none"
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
                className="text-platinum/50"
              />
              <path
                d={line(high.values)}
                fill="none"
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
                className="text-platinum/50"
              />
              <path
                d={line(base.values)}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                className="text-gold"
              />
            </svg>
            {ages.map(({ s, age }) =>
              age ? (
                <span
                  key={s.key}
                  className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center"
                  style={{ left: `${x(age - startAge)}%` }}
                >
                  <span
                    className={
                      s.key === "base"
                        ? "type-data mb-1.5 text-[0.75rem] text-platinum"
                        : "type-data mb-1.5 text-[0.75rem] text-silver"
                    }
                  >
                    {age}
                  </span>
                  <span
                    className={
                      s.key === "base"
                        ? "size-2 translate-y-1 bg-gold"
                        : "size-2 translate-y-1 border border-platinum/60 bg-obsidian"
                    }
                  />
                </span>
              ) : null,
            )}
            <span
              className="absolute text-[0.75rem] text-silver"
              style={{ left: "1.5%", top: `${Math.max(2, y(high.values[0]) - 9)}%` }}
            >
              {high.label}
            </span>
          </div>
          <div />
          <div className="relative mt-2 h-5">
            {xTicks.map((a) => (
              <span
                key={a}
                className="type-data absolute -translate-x-1/2 text-[0.75rem] text-silver"
                style={{ left: `${x(a - startAge)}%` }}
              >
                {a}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-4 text-[0.8125rem] text-silver">
          <span className="mr-2 inline-block h-0.5 w-5 translate-y-[-3px] bg-gold" />
          {base.label}
          <span className="mx-2 ml-6 inline-block w-5 translate-y-[-3px] border-t border-dashed border-platinum/60" />
          {low.label} and {high.label.toLowerCase()}
          <span className="mt-1 block">{assumptions}</span>
        </p>
      </DrawOnView>
    </ChartFrame>
  );
}
