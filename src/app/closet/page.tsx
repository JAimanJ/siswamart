"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import type { Booking, FittingRequest } from "@/data/types";
import { useDemo } from "@/lib/store";
import { answerFitting, clashFor, confirmBooking, markPickedUp, markReturned, myClosetOf } from "@/lib/lender-actions";
import { money, nowOf, userById, verifyState } from "@/lib/derive";
import { addDays, dateKey, fmtDay, fmtDayTime, MONTHS_SHORT, parse, WEEKDAYS } from "@/lib/time";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { DeclineBooking, ReturnCheck } from "@/components/closet/BookingCard";
import { Emoji } from "@/components/ui/Emoji";
import { toast } from "@/components/ui/overlay";
import { ChatButton } from "@/components/orders/OrderChat";

type Todo =
  | { kind: "request"; b: Booking; rank: number }
  | { kind: "fitting"; f: FittingRequest; rank: number }
  | { kind: "pickup"; b: Booking; rank: number }
  | { kind: "return"; b: Booking; rank: number }
  | { kind: "check"; b: Booking; rank: number };

export default function ClosetOverviewRoute() {
  // Suspense: the To do rows' chat buttons read ?chat= from the URL.
  return (
    <Suspense>
      <ClosetOverview />
    </Suspense>
  );
}

function ClosetOverview() {
  const s = useDemo();
  const closet = myClosetOf(s)!;
  const today = dateKey(nowOf(s));
  const in7 = addDays(today, 6);
  const mine = s.bookings.filter((b) => b.closetId === closet.id);
  const itemIds = new Set(s.items.filter((i) => i.closetId === closet.id).map((i) => i.id));
  const fittings = s.fittings.filter((f) => itemIds.has(f.itemId));

  const pending = mine.filter((b) => b.status === "pending");
  const pickups = mine.filter((b) => b.status === "confirmed" && b.start >= today && b.start <= in7).sort((a, b) => a.start.localeCompare(b.start));
  const out = mine.filter((b) => b.status === "active" || b.status === "return_pending");
  const late = mine.filter((b) => b.status === "active" && b.end < today);
  const month = today.slice(0, 7);
  const earned = mine.filter((b) => b.status === "completed" && b.end.startsWith(month)).reduce((t, b) => t + b.rentalTotal, 0);

  const todos: Todo[] = [
    ...pending.map((b) => ({ kind: "request" as const, b, rank: 1 })),
    ...fittings.filter((f) => f.status === "pending").map((f) => ({ kind: "fitting" as const, f, rank: 2 })),
    ...mine.filter((b) => b.status === "return_pending").map((b) => ({ kind: "check" as const, b, rank: 0 })),
    ...mine.filter((b) => b.status === "active" && b.end <= today).map((b) => ({ kind: "return" as const, b, rank: 0 })),
    ...mine.filter((b) => b.status === "confirmed" && b.start <= addDays(today, 1)).map((b) => ({ kind: "pickup" as const, b, rank: 0 })),
  ].sort((a, b) => a.rank - b.rank);

  const stats = [
    { label: "Requests to answer", value: String(pending.length), sub: "Reply soon so renters can plan", cls: "text-seller" },
    { label: "Pickups in 7 days", value: String(pickups.length), sub: pickups[0] ? `Next: ${fmtDay(pickups[0].start)}` : "None coming up", cls: "" },
    { label: "Out with renters", value: String(out.length), sub: late.length ? `${late.length} late` : "All on time", cls: late.length ? "text-bad" : "" },
    { label: "Earned this month", value: money(earned), sub: "Demo records only", cls: "" },
  ];

  return (
    <div className="container-x mt-6 space-y-6">
      <section className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {stats.map((x) => (
          <div key={x.label} className="card p-4 md:p-6">
            <p className="text-[13px] text-muted">{x.label}</p>
            <p className={`mt-2 text-[26px] font-semibold tracking-tight md:text-[30px] ${x.cls}`}>{x.value}</p>
            <p className="text-xs text-muted">{x.sub}</p>
          </div>
        ))}
      </section>

      <section className="card p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            To do <span className="rounded-full bg-seller-100 px-2 py-0.5 text-xs font-bold text-seller">{todos.length}</span>
          </h2>
          <span className="text-[13px] text-muted">Sorted by what is most urgent</span>
        </div>
        {todos.length ? (
          <ul className="mt-4 space-y-3">
            {todos.map((t) => (
              <TodoRow key={t.kind === "fitting" ? t.f.id : `${t.kind}-${t.b.id}`} t={t} />
            ))}
          </ul>
        ) : (
          <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-line py-8 text-center">
            <Emoji name="sparkles" size={40} />
            <p className="mt-2 font-semibold">All caught up</p>
            <p className="text-sm text-muted">New requests, pickups and returns show up here.</p>
          </div>
        )}
      </section>

      <WeekStrip />
    </div>
  );
}

function TodoRow({ t }: { t: Todo }) {
  const s = useDemo();
  const [decline, setDecline] = useState(false);
  const [check, setCheck] = useState(false);
  const [error, setError] = useState("");
  if (t.kind === "fitting") {
    const item = s.items.find((i) => i.id === t.f.itemId);
    const renter = userById(s, t.f.renterId);
    return (
      <li className="flex flex-wrap items-center gap-3 rounded-2xl border border-line p-4">
        <span className="size-3 rounded-full bg-[#86C98A]" aria-hidden />
        {item && <GarmentArt art={item.art} size={32} className="size-12 rounded-xl" />}
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            Fitting request: {item?.title} · {renter?.name}
          </p>
          <p className="text-xs text-muted">
            {fmtDayTime(t.f.at)} · {t.f.place}
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn bg-ok-bg text-ok hover:bg-[#d6f3e0]" onClick={() => (answerFitting(t.f.id, "accepted"), toast("Fitting accepted"))}>
            Accept
          </button>
          <button className="btn-white" onClick={() => (answerFitting(t.f.id, "reschedule"), toast("Asked for another time", "info"))}>
            Other time
          </button>
        </div>
      </li>
    );
  }
  const b = t.b;
  const item = s.items.find((i) => i.id === b.itemId);
  const renter = userById(s, b.renterId);
  const clash = t.kind === "request" ? clashFor(s, b) : null;
  const title = {
    request: `Request: ${item?.title} · ${renter?.name}`,
    pickup: `Pickup: ${item?.title} · ${renter?.name}`,
    return: `Return due: ${item?.title} · ${renter?.name}`,
    check: `Check return: ${item?.title} · ${renter?.name}`,
  }[t.kind];
  const dot = { request: "bg-seller", pickup: "bg-ok", return: "bg-bad", check: "bg-gold" }[t.kind];
  return (
    <li className="rounded-2xl border border-line p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`size-3 rounded-full ${dot}`} aria-hidden />
        {item && <GarmentArt art={item.art} size={32} className="size-12 rounded-xl" />}
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{title}</p>
          <p className="text-xs text-muted">
            {fmtDay(b.start)} – {fmtDay(b.end)} · {b.days} days · {money(b.rentalTotal + b.deposit)} · {renter && verifyState(s, renter) === "full" ? "verified" : "not verified"}
          </p>
          {clash && <p className="mt-0.5 text-[13px] font-semibold text-seller">{clash.kind === "booking" ? `Dates clash with booking #${clash.id}. You can only decline.` : "Includes a day you blocked."}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <ChatButton booking={b} side="owner" className="btn-white" />
          {t.kind === "request" && (
            <>
              <button className="btn-danger" onClick={() => setDecline(true)}>
                Decline
              </button>
              {!clash && (
                <button
                  className="btn bg-ok-bg text-ok hover:bg-[#d6f3e0]"
                  onClick={() => {
                    const err = confirmBooking(b.id);
                    if (err) setError(err);
                    else toast(`Confirmed #${b.id}`);
                  }}
                >
                  Accept
                </button>
              )}
            </>
          )}
          {t.kind === "pickup" && (
            <button className="btn-seller" onClick={() => (markPickedUp(b.id), toast("Marked as picked up"))}>
              Mark picked up
            </button>
          )}
          {t.kind === "return" && (
            <button className="btn-seller" onClick={() => (markReturned(b.id), toast("Marked as returned"))}>
              Mark returned
            </button>
          )}
          {t.kind === "check" && (
            <button className="btn-seller" onClick={() => setCheck(true)}>
              Check return
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-bad">{error}</p>}
      <DeclineBooking open={decline} onClose={() => setDecline(false)} b={b} />
      {check && <ReturnCheck b={b} lateDefault={0} onClose={() => setCheck(false)} />}
    </li>
  );
}

function WeekStrip() {
  const s = useDemo();
  const closet = myClosetOf(s)!;
  const today = dateKey(nowOf(s));
  const mine = s.bookings.filter((b) => b.closetId === closet.id && ["confirmed", "active", "return_pending"].includes(b.status));
  const itemIds = new Set(s.items.filter((i) => i.closetId === closet.id).map((i) => i.id));
  const fits = s.fittings.filter((f) => itemIds.has(f.itemId) && f.status === "accepted");
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const label = (b: Booking) => `${s.items.find((i) => i.id === b.itemId)?.title ?? "Item"} (${userById(s, b.renterId)?.name})`;

  return (
    <section className="card p-5 md:p-7">
      <h2 className="text-xl font-semibold">This week</h2>
      <div className="no-scrollbar -mx-5 mt-4 flex gap-2.5 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-7 md:overflow-visible md:px-0">
        {days.map((d, i) => {
          const dt = parse(d);
          const ev: { cls: string; text: string }[] = [];
          mine.forEach((b) => {
            if (b.start === d && b.status === "confirmed") ev.push({ cls: "bg-ok-bg text-ok", text: `Pickup · ${label(b)}` });
            else if (b.end === d) ev.push({ cls: "bg-[#FDE2E8] text-[#C2416B]", text: `Return · ${label(b)}` });
            else if (b.start <= d && d <= b.end && b.status !== "confirmed") ev.push({ cls: "bg-[#E3F0FD] text-[#2563EB]", text: `Out · ${label(b)}` });
          });
          fits.filter((f) => f.at.startsWith(d)).forEach((f) => ev.push({ cls: "bg-brand-100 text-brand", text: `Fitting · ${s.items.find((x) => x.id === f.itemId)?.title}` }));
          return (
            <div key={d} className={`flex min-h-[150px] w-[150px] flex-none flex-col rounded-2xl border p-3 md:w-auto ${i === 0 ? "border-seller" : "border-line"}`}>
              <p className="text-sm font-semibold">{i === 0 ? "Today" : i === 1 ? "Tomorrow" : WEEKDAYS[dt.getDay()]}</p>
              <p className="text-xs text-muted">
                {dt.getDate()} {MONTHS_SHORT[dt.getMonth()]}
              </p>
              <div className="mt-2 flex flex-1 flex-col gap-1.5">
                {ev.map((e, j) => (
                  <span key={j} className={`rounded-lg px-2 py-1.5 text-[11px] leading-snug ${e.cls}`}>
                    {e.text}
                  </span>
                ))}
                {!ev.length && <span className="mt-auto text-xs text-faint">Free</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-ok-bg" />Pickup</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-[#FDE2E8]" />Return</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-[#E3F0FD]" />Out with renter</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-brand-100" />Fitting</span>
      </div>
      <p className="mt-3 text-xs text-muted">
        Need a day off? Block dates per item in <Link href="/closet/listings" className="font-semibold text-seller">Listings → Dates</Link>.
      </p>
    </section>
  );
}
