import { usd } from "@/lib/format";
import { ChartFrame } from "./ChartFrame";

type Segment = { label: string; value: number };

/**
 * Expected retirement income against estimated expenses, on one scale. Income
 * is the visitor's own figure (gold). The shortfall is hatched amber, the
 * drawing convention for "missing".
 */
export function GapBars({ expenses, income, note }: { expenses: number; income: readonly Segment[]; note?: string }) {
  const totalIncome = income.reduce((s, x) => s + x.value, 0);
  const gap = Math.max(0, expenses - totalIncome);
  const scale = Math.max(expenses, totalIncome);
  const pct = (n: number) => `${(n / scale) * 100}%`;
  const surplus = totalIncome >= expenses;

  return (
    <ChartFrame
      summary={
        surplus ? (
          <>Expected income covers estimated expenses, with {usd(totalIncome - expenses)} a month to spare.</>
        ) : (
          <>
            Expected income covers {Math.round((totalIncome / expenses) * 100)}% of estimated expenses, leaving a gap of{" "}
            <span className="whitespace-nowrap">{usd(gap)} a month</span>.
          </>
        )
      }
      note={note}
      table={{
        caption: "Monthly retirement income and expenses",
        columns: ["Item", "Per month"],
        rows: [
          ...income.map((s) => [s.label, usd(s.value)]),
          ["Expected income, total", usd(totalIncome)],
          ["Estimated expenses", usd(expenses)],
          [surplus ? "Surplus" : "The retirement gap", usd(Math.abs(expenses - totalIncome))],
        ],
      }}
    >
      <div className="space-y-8">
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-4 text-[0.875rem]">
            <span className="text-silver">Estimated retirement expenses</span>
            <span className="type-data text-platinum">{usd(expenses)}</span>
          </div>
          <div className="h-9 border border-platinum/50 bg-platinum/[0.06]" style={{ width: pct(expenses) }} />
        </div>

        <div>
          <div className="mb-2 flex items-baseline justify-between gap-4 text-[0.875rem]">
            <span className="text-silver">Expected retirement income</span>
            <span className="type-data text-platinum">{usd(totalIncome)}</span>
          </div>
          <div className="flex h-9">
            {income.map((s, i) => (
              <div
                key={s.label}
                className={i === 0 ? "bg-gold" : "border-l border-obsidian bg-gold-700"}
                style={{ width: pct(s.value) }}
              />
            ))}
            {gap > 0 && (
              <div
                className="border border-amber/80 bg-[repeating-linear-gradient(-45deg,var(--color-amber)_0_1px,transparent_1px_7px)] opacity-90"
                style={{ width: pct(gap) }}
              />
            )}
          </div>
          <div className="mt-2 flex text-[0.8125rem]">
            {income.map((s) => (
              <span key={s.label} className="truncate pr-3 text-silver" style={{ width: pct(s.value) }}>
                {s.label}
              </span>
            ))}
            {gap > 0 && (
              <span className="flex flex-col text-amber" style={{ width: pct(gap) }}>
                <span className="type-label">The retirement gap</span>
                <span className="type-data mt-1">{usd(gap)} a month</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </ChartFrame>
  );
}
