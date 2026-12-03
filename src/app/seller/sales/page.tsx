"use client";

import { useDemo } from "@/lib/store";
import { myShopOf } from "@/lib/seller-actions";
import { lineSummary, money, userById } from "@/lib/derive";
import { completedAt, salesReport } from "@/lib/sales";
import { fmtDay, fmtDayTime } from "@/lib/time";
import { EmptyState } from "@/components/ui/bits";
import { DailyChart } from "@/components/sales/DailyChart";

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

      <DailyChart daily={r.daily} title="Daily sales" caption="RM from completed orders per day" listLabel="Sales per day" unit="order" money="Sales" />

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
