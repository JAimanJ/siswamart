import { money } from "@/lib/derive";
import { fmtDay, WEEKDAYS } from "@/lib/time";

type Day = { day: string; total: number; count: number };

/**
 * Seller / closet Sales: RM per day over the report's days. One series, so one colour and no legend.
 * Hover or focus a bar for its numbers; "Show as table" holds them too. `unit` names what is counted ("order", "rental").
 */
export function DailyChart({
  daily,
  title,
  caption,
  listLabel,
  unit,
  money: moneyLabel,
}: {
  daily: Day[];
  title: string;
  caption: string;
  /** Screen-reader name of the bar list, e.g. "Sales per day". */
  listLabel: string;
  unit: string;
  /** Heading of the RM column in the table. */
  money: string;
}) {
  const n = (c: number) => `${c} ${unit}${c === 1 ? "" : "s"}`;
  const max = Math.max(...daily.map((d) => d.total));
  const top = max > 0 ? niceCeil(max) : 10;
  const label = (day: string) => {
    const d = new Date(`${day}T12:00:00`);
    return { wd: WEEKDAYS[d.getDay()], dd: d.getDate() };
  };
  return (
    <section className="card p-5 md:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-xs text-muted">{caption}</p>
      <div className="relative mt-5 h-[220px]">
        {/* recessive grid: top, middle, baseline */}
        {[1, 0.5, 0].map((f) => (
          <div key={f} className="absolute right-0 left-10 border-t border-line" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2 -left-10 w-8 text-right text-[11px] text-muted">{+(top * f).toFixed(1)}</span>
          </div>
        ))}
        <div className="absolute inset-0 left-10 flex items-end gap-1.5 sm:gap-3" role="list" aria-label={listLabel}>
          {daily.map((d) => {
            const l = label(d.day);
            return (
              <div key={d.day} role="listitem" className="group relative flex h-full flex-1 flex-col justify-end" tabIndex={0} aria-label={`${l.wd} ${l.dd}: ${money(d.total)}, ${n(d.count)}`}>
                <div className="mx-auto w-full max-w-[44px] rounded-t-[4px] bg-seller transition-opacity group-hover:opacity-80" style={{ height: `${(d.total / top) * 100}%`, minHeight: d.total > 0 ? 2 : 0 }} />
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-center text-[11px] whitespace-nowrap text-white shadow group-hover:block group-focus:block">
                  <b>{money(d.total)}</b>
                  <br />
                  {n(d.count)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-2 ml-10 flex gap-1.5 sm:gap-3" aria-hidden>
        {daily.map((d) => {
          const l = label(d.day);
          return (
            <span key={d.day} className="flex-1 text-center text-[11px] leading-tight text-muted">
              {l.wd}
              <br />
              {l.dd}
            </span>
          );
        })}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-xs font-semibold text-seller">Show as table</summary>
        <table className="mt-2 w-full text-left text-sm">
          <thead>
            <tr className="text-xs text-muted">
              <th className="py-1 font-medium">Day</th>
              <th className="py-1 text-right font-medium">{unit[0].toUpperCase() + unit.slice(1)}s</th>
              <th className="py-1 text-right font-medium">{moneyLabel}</th>
            </tr>
          </thead>
          <tbody>
            {daily.map((d) => (
              <tr key={d.day} className="border-t border-line">
                <td className="py-1.5">{fmtDay(d.day)}</td>
                <td className="py-1.5 text-right">{d.count}</td>
                <td className="py-1.5 text-right font-medium">{money(d.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

/** Round the axis top up to a friendly number (10, 20, 25, 50, 100…). */
function niceCeil(v: number) {
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((x) => x >= v) ?? 10 * p;
}
