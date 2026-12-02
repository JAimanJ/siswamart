"use client";

import { useDemo } from "@/lib/store";
import { myShopOf } from "@/lib/seller-actions";
import { lineSummary, money, userById } from "@/lib/derive";
import { completedAt, salesReport } from "@/lib/sales";
import { fmtDay, fmtDayTime, WEEKDAYS } from "@/lib/time";
import { EmptyState } from "@/components/ui/bits";

/** Seller Mode → Sales: 7-day report from completed orders. */
export default function SellerSales() {
  const s = useDemo();
  const shop = myShopOf(s)!;
  const r = salesReport(s, shop.id);
  const stats = [
    { label: "Total sales", value: money(r.total), sub: "Completed orders, 7 days" },
    { label: "Completed orders", value: String(r.count), sub: `${fmtDay(r.from)} – ${fmtDay(r.to)}` },
    { label: "Average order value", value: money(r.average), sub: "Total ÷ orders" },
  ];

  return (
    <div className="container-x mt-6 space-y-6">
      <title>{`Sales · ${shop.name} · SiswaMart`}</title>
      <div>
        <p className="eyebrow text-seller">Sales report</p>
        <h1 className="mt-1 text-[26px] font-semibold tracking-tight md:text-[30px]">Last 7 days</h1>
        <p className="mt-1 text-sm text-muted">
          {fmtDay(r.from)} – {fmtDay(r.to)} (today). Only completed orders count; requests, declined and cancelled orders don&apos;t.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Summary">
        {stats.map((x) => (
          <div key={x.label} className="card p-4 md:p-5">
            <p className="text-[13px] text-muted">{x.label}</p>
            <p className="mt-1 text-[28px] font-semibold tracking-tight">{x.value}</p>
            <p className="text-xs text-muted">{x.sub}</p>
          </div>
        ))}
      </section>

      <DailyChart daily={r.daily} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="card min-w-0 p-5 md:p-6">
          <h2 className="text-lg font-semibold">Completed orders</h2>
          {r.orders.length ? (
            <ul className="mt-3 divide-y divide-line">
              {r.orders.map((o) => (
                <li key={o.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium">
                      #{o.id} · {userById(s, o.buyerId)?.name ?? "Buyer"}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {lineSummary(o)} · {fmtDayTime(completedAt(o))}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold">{money(o.total)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState emoji="memo" title="No completed orders this week" body="Completed orders show up here with their totals." />
          )}
        </section>

        <section className="card self-start p-5 md:p-6">
          <h2 className="text-lg font-semibold">Top items</h2>
          {r.topItems.length ? (
            <ol className="mt-3 space-y-2.5">
              {r.topItems.map((it, i) => (
                <li key={it.name} className="flex items-center gap-3 text-sm">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-seller-50 text-xs font-bold text-seller">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{it.name}</span>
                  <span className="shrink-0 text-right text-xs text-muted">
                    {it.qty} sold · <b className="text-ink">{money(it.revenue)}</b>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-muted">Nothing sold yet this week.</p>
          )}
        </section>
      </div>
    </div>
  );
}

/** One series (sales per day), so one colour and no legend. Hover or focus a bar for its numbers; the table below holds them too. */
function DailyChart({ daily }: { daily: { day: string; total: number; count: number }[] }) {
  const max = Math.max(...daily.map((d) => d.total));
  const top = max > 0 ? niceCeil(max) : 10;
  const label = (day: string) => {
    const d = new Date(`${day}T12:00:00`);
    return { wd: WEEKDAYS[d.getDay()], dd: d.getDate() };
  };
  return (
    <section className="card p-5 md:p-6">
      <h2 className="text-lg font-semibold">Daily sales</h2>
      <p className="text-xs text-muted">RM from completed orders per day</p>
      <div className="relative mt-5 h-[220px]">
        {/* recessive grid: top, middle, baseline */}
        {[1, 0.5, 0].map((f) => (
          <div key={f} className="absolute right-0 left-10 border-t border-line" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2 -left-10 w-8 text-right text-[11px] text-muted">{+(top * f).toFixed(1)}</span>
          </div>
        ))}
        <div className="absolute inset-0 left-10 flex items-end gap-1.5 sm:gap-3" role="list" aria-label="Sales per day">
          {daily.map((d) => {
            const l = label(d.day);
            return (
              <div key={d.day} role="listitem" className="group relative flex h-full flex-1 flex-col justify-end" tabIndex={0} aria-label={`${l.wd} ${l.dd}: ${money(d.total)}, ${d.count} order${d.count === 1 ? "" : "s"}`}>
                <div className="mx-auto w-full max-w-[44px] rounded-t-[4px] bg-seller transition-opacity group-hover:opacity-80" style={{ height: `${(d.total / top) * 100}%`, minHeight: d.total > 0 ? 2 : 0 }} />
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-center text-[11px] whitespace-nowrap text-white shadow group-hover:block group-focus:block">
                  <b>{money(d.total)}</b>
                  <br />
                  {d.count} order{d.count === 1 ? "" : "s"}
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
              <th className="py-1 text-right font-medium">Orders</th>
              <th className="py-1 text-right font-medium">Sales</th>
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
