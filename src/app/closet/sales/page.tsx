"use client";

import { useDemo } from "@/lib/store";
import { myClosetOf } from "@/lib/lender-actions";
import { money, userById } from "@/lib/derive";
import { depositKept, rentalCompletedAt, rentalReport } from "@/lib/sales";
import { fmtDay, fmtDayTime } from "@/lib/time";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { EmptyState } from "@/components/ui/bits";
import { DailyChart } from "@/components/sales/DailyChart";

/** Closet → Sales: 7-day report from completed rentals (same layout as the food seller's Sales). */
export default function ClosetSales() {
  const s = useDemo();
  const closet = myClosetOf(s)!;
  const r = rentalReport(s, closet.id);
  const item = (id: string) => s.items.find((i) => i.id === id);
  const stats = [
    { label: "Total rental income", value: money(r.total), sub: "Completed rentals, deposits excluded" },
    { label: "Completed rentals", value: String(r.count), sub: `${fmtDay(r.from)} – ${fmtDay(r.to)}` },
    { label: "Average rental value", value: money(r.average), sub: "Income ÷ rentals" },
  ];
  const d = r.deposits;

  return (
    <div className="container-x mt-6 space-y-6">
      <title>{`Sales · ${closet.name} · SiswaMart`}</title>
      <div>
        <p className="eyebrow text-seller">Rental sales</p>
        <h1 className="mt-1 text-[26px] font-semibold tracking-tight md:text-[30px]">Last 7 days</h1>
        <p className="mt-1 text-sm text-muted">
          {fmtDay(r.from)} – {fmtDay(r.to)} (today). Only completed rentals count, on the day the return check (or a dispute decision) closed them. Requests, open, declined and cancelled
          bookings don&apos;t.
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

      <DailyChart daily={r.daily} title="Daily earnings" caption="RM rental income from completed rentals per day" listLabel="Rental income per day" unit="rental" money="Income" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="card min-w-0 p-5 md:p-6">
          <h2 className="text-lg font-semibold">Completed rentals</h2>
          {r.bookings.length ? (
            <ul className="mt-3 divide-y divide-line">
              {r.bookings.map((b) => {
                const it = item(b.itemId);
                const kept = depositKept(b);
                return (
                  <li key={b.id} className="flex items-start gap-3 py-3 text-sm" data-rental={b.id}>
                    {it && <GarmentArt art={it.art} size={26} className="size-10 shrink-0 rounded-xl" />}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">
                        #{b.id} · {userById(s, b.renterId)?.name ?? "Renter"}
                      </p>
                      <p className="text-xs text-ink-2 sm:truncate">{it?.title ?? "Removed listing"}</p>
                      <p className="text-xs text-muted sm:truncate">
                        {b.days} day{b.days === 1 ? "" : "s"} · {fmtDay(b.start)}
                        {b.end !== b.start ? ` – ${fmtDay(b.end)}` : ""} · done {fmtDayTime(rentalCompletedAt(b))}
                      </p>
                      {/* phones: the deposit outcome goes under the details so the text column keeps its width */}
                      <p className={`text-xs sm:hidden ${kept > 0 ? "text-warn" : "text-muted"}`}>{kept > 0 ? `${money(kept)} deposit held` : "Deposit refunded"}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-semibold">{money(b.rentalTotal)}</p>
                      <p className={`hidden text-xs sm:block ${kept > 0 ? "text-warn" : "text-muted"}`}>{kept > 0 ? `${money(kept)} deposit held` : "Deposit refunded"}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState emoji="dress" title="No completed rentals this week" body="Rentals show up here with their income once the return check is done." />
          )}
        </section>

        <div className="space-y-6 self-start">
          <section className="card p-5 md:p-6" aria-labelledby="deposits-h">
            <h2 id="deposits-h" className="text-lg font-semibold">
              Deposits
            </h2>
            <p className="text-xs text-muted">From this week&apos;s completed rentals</p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-2">Collected at pickup</dt>
                <dd className="font-medium">{money(d.collected)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-2">Refunded to renters</dt>
                <dd className="font-semibold">{money(d.refunded)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-2">
                  Held <span className="text-xs text-muted">(late fees, damage)</span>
                </dt>
                <dd className="font-semibold text-warn">{money(d.kept)}</dd>
              </div>
            </dl>
            <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
              Still holding <b className="text-ink">{money(d.heldNow)}</b> for {d.heldCount} rental{d.heldCount === 1 ? "" : "s"} out with renters or waiting for a return check.
            </p>
          </section>

          <section className="card p-5 md:p-6">
            <h2 className="text-lg font-semibold">Top items</h2>
            {r.topItems.length ? (
              <ol className="mt-3 space-y-2.5">
                {r.topItems.map((t, i) => (
                  <li key={t.itemId} className="flex items-center gap-3 text-sm">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-seller-50 text-xs font-bold text-seller">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate font-medium">{item(t.itemId)?.title ?? "Removed listing"}</span>
                    <span className="shrink-0 text-right text-xs text-muted">
                      {t.rentals} rental{t.rentals === 1 ? "" : "s"} · <b className="text-ink">{money(t.revenue)}</b>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-muted">Nothing rented out yet this week.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
