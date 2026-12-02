"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { categoryLabel, occasionLabel } from "@/data/catalog";
import { useDemo } from "@/lib/store";
import { toggleSaveItem } from "@/lib/actions";
import { requestBooking } from "@/lib/renter-actions";
import { OPEN_FITTING, RENTER_FITTINGS_HREF, requestFitting } from "@/lib/fitting-actions";
import { canTransact, college, money, nowOf, sessionUser, verifyState } from "@/lib/derive";
import { isOutToday, lenderOf, priceFor, rangeError, recommendations } from "@/lib/fashion";
import { addDays, dateKey, daysBetweenInclusive, fmtDay, fmtDayTime, fmtHM } from "@/lib/time";
import { ShopTabs } from "@/components/ShopTabs";
import { GarmentArt } from "@/components/fashion/GarmentArt";
import { OutfitCard } from "@/components/fashion/OutfitCard";
import { BookingCalendar } from "@/components/fashion/BookingCalendar";
import { FittingForm } from "@/components/fashion/FittingForm";
import { Avatar, Chip, EmptyState, SectionHeader, Stars } from "@/components/ui/bits";
import { Emoji } from "@/components/ui/Emoji";
import { Icon } from "@/components/ui/Icon";
import { Modal, toast } from "@/components/ui/overlay";

export default function ListingPage() {
  const { itemId } = useParams<{ itemId: string }>();
  const s = useDemo();
  const item = s.items.find((i) => i.id === itemId);
  const [start, setStart] = useState<string>();
  const [end, setEnd] = useState<string>();
  const [rangeErr, setRangeErr] = useState("");
  const [note, setNote] = useState("");
  const [sendErr, setSendErr] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [fitting, setFitting] = useState(false);

  if (!item) {
    return (
      <div className="container-x mt-10">
        <EmptyState emoji="dress" title="Listing not found" body="It may have been removed by the lender." action={<Link href="/fashion/browse" className="btn-primary">Browse outfits</Link>} />
      </div>
    );
  }

  const me = sessionUser(s)!;
  const { closet, owner } = lenderOf(s, item);
  const mine = closet.ownerId === me.id;
  const vs = verifyState(s, me);
  const verified = canTransact(s, me);
  const saved = me.savedItemIds.includes(item.id);
  const out = isOutToday(s, item);
  const days = start && end ? daysBetweenInclusive(start, end) : 0;
  const price = priceFor(item, days);
  const myOpen = s.bookings.find((b) => b.itemId === item.id && b.renterId === me.id && (b.status === "pending" || b.status === "confirmed"));
  const recs = recommendations(s, item);
  const paused = item.status === "paused";
  const myFit = s.fittings.find((f) => f.itemId === item.id && f.renterId === me.id && OPEN_FITTING.includes(f.status));
  const FIT_LABEL = { pending: "requested · waiting for", reschedule: "new time suggested by", accepted: "accepted by", cancelled: "" } as const;

  const onRange = (a?: string, b?: string) => {
    setRangeErr("");
    setSendErr("");
    if (a && b) {
      const err = rangeError(s, item, a, b);
      if (err) {
        setRangeErr(err);
        setStart(a);
        setEnd(undefined);
        return;
      }
    }
    setStart(a);
    setEnd(b);
  };

  const hint = !start
    ? "Tap your pickup date."
    : !end
      ? `Now tap your return date (${item.minDays}–${item.maxDays} days).`
      : `${days} day rental selected. Tap a new date to start again.`;

  return (
    <>
      <title>{`${item.title} · Fashion Rental · SiswaMart`}</title>
      <ShopTabs active="fashion" />
      <div className="container-x mt-6 space-y-5">
        <Link href="/fashion/browse" className="inline-block rounded-xl bg-white px-3 py-2 text-sm font-medium shadow-sm">
          ← Back to outfits
        </Link>

        {/* Image */}
        <section className="card relative overflow-hidden">
          <GarmentArt art={item.art} size={220} className="h-[300px] md:h-[400px]" />
          <p className="absolute bottom-4 left-5 text-xs text-muted">Illustration · lender photos replace this</p>
          <button
            onClick={() => toggleSaveItem(item.id)}
            aria-pressed={saved}
            aria-label={saved ? "Remove from saved" : "Save"}
            className={`absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-white shadow ${saved ? "text-seller" : "text-ink-2"}`}
          >
            <Icon name="heart" size={19} filled={saved} />
          </button>
        </section>

        {/* Info */}
        <section className="card p-5 md:p-7">
          <p className="eyebrow">{categoryLabel(item.category)}</p>
          <h1 className="mt-1 text-[26px] leading-tight font-semibold tracking-tight md:text-[34px]">{item.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
            {paused ? <Chip tone="muted">Paused</Chip> : out ? <Chip tone="warn">Rented out today</Chip> : <Chip tone="ok" dot>Available</Chip>}
            {item.colour} · Condition: {item.condition} · {item.pastRentals} past rental{item.pastRentals === 1 ? "" : "s"}
          </p>
          <p className="mt-3 text-[15px] text-ink-2">{item.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {item.occasions.map((o) => (
              <Link key={o} href={`/fashion/browse?occasion=${o}`} className="pill bg-brand-100 text-brand hover:bg-brand-200">
                {occasionLabel(o)}
              </Link>
            ))}
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Size */}
          <section className="card p-5 md:p-7">
            <h2 className="text-lg font-semibold">Size & measurements</h2>
            <div className="mt-4 flex items-center gap-4">
              <span className="grid h-16 min-w-16 place-items-center rounded-2xl bg-brand-100 px-3 text-xl font-bold text-brand">{item.size}</span>
              <p className="text-sm text-muted">One fixed size. This listing is one physical item, so check the measurements before booking.</p>
            </div>
            {item.measurements.length > 0 && (
              <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {item.measurements.map((m) => (
                  <div key={m.label} className="rounded-xl bg-page px-3 py-2.5">
                    <dt className="text-xs text-muted">{m.label}</dt>
                    <dd className="font-semibold">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {/* Lender */}
          <section className="card p-5 md:p-7">
            <h2 className="text-lg font-semibold">Lender</h2>
            <Link href={`/fashion/lenders/${closet.id}`} className="mt-4 flex items-center gap-4 rounded-2xl p-1 hover:bg-page">
              <Avatar name={owner.name} color={owner.avatarColor} size={52} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{closet.name}</p>
                <p className="text-xs text-muted">
                  {owner.name} · {college(closet.college).name} · <Stars rating={closet.rating} count={closet.reviewCount} />
                </p>
              </div>
              <Icon name="chevron-right" size={18} className="text-muted" />
            </Link>
            <p className="mt-3 text-sm text-ink-2">{closet.bio}</p>
          </section>
        </div>

        {/* Terms */}
        <section className="card p-5 md:p-7">
          <h2 className="text-lg font-semibold">Rental terms</h2>
          <dl className="mt-3 divide-y divide-line text-sm">
            {[
              ["Rental price", `RM${item.pricePerDay} / day`],
              ["Refundable deposit", `RM${item.deposit} (refundable)`],
              ["Rental length", `${item.minDays}–${item.maxDays} days`],
              ["Pickup & return", item.pickupSpot],
              ["Times", `Pickup from ${fmtHM(item.pickupTime)} on the first day · return by ${fmtHM(item.returnTime)} on the last day`],
              ["Cleaning", item.cleaning],
              ["Late return", `RM${item.lateFeePerDay} per late day, taken from the deposit`],
              ["Damage", item.damagePolicy],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:justify-between sm:gap-6">
                <dt className="text-muted">{k}</dt>
                <dd className="font-semibold sm:text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Booking */}
        <section className="card p-5 md:p-7" id="book">
          <p className="eyebrow">Book this outfit</p>
          <h2 className="mt-1 text-xl font-semibold">Pick your dates</h2>
          {myOpen && (
            <Link href="/orders?tab=rentals" className="mt-4 flex items-center gap-3 rounded-xl bg-brand-50 px-4 py-3 text-sm text-ink-2">
              <Icon name="info" size={16} className="text-brand" />
              You have a {myOpen.status} booking #{myOpen.id} for {fmtDay(myOpen.start)} – {fmtDay(myOpen.end)}. View in My Rentals →
            </Link>
          )}
          <div className="mt-5 max-w-2xl">
            <BookingCalendar item={item} start={start} end={end} onRange={onRange} />
            <p className={`mt-3 text-sm ${rangeErr ? "text-bad" : "text-muted"}`} role={rangeErr ? "alert" : undefined}>
              {rangeErr || hint}
            </p>
          </div>

          <div className="mt-5 max-w-2xl rounded-2xl bg-page p-5 text-sm">
            <Row k="Pickup" v={start ? `${fmtDay(start)} · from ${fmtHM(item.pickupTime)}` : "–"} />
            <Row k="Return" v={end ? `${fmtDay(end)} · by ${fmtHM(item.returnTime)}` : "–"} />
            <Row k={`${days || 0} day${days === 1 ? "" : "s"} × RM${item.pricePerDay}`} v={money(price.rental)} />
            <Row k="Refundable deposit" v={money(item.deposit)} />
            <div className="mt-2 flex justify-between border-t border-line pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{days ? money(price.total) : "–"}</span>
            </div>
          </div>

          <div className="mt-5 max-w-2xl">
            {mine ? (
              <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm">
                This is your listing. Manage it in{" "}
                <Link href="/closet/listings" className="font-semibold text-brand">
                  your closet
                </Link>
                .
              </p>
            ) : !verified ? (
              <div className="rounded-2xl border border-[#F3D9A4] bg-[#FFF8E8] p-4">
                <p className="flex items-center gap-2 font-semibold text-[#8A5A00]">
                  <Icon name="shield" size={17} /> Verify to rent
                </p>
                <p className="mt-1 text-sm text-[#8A5A00]/90">
                  {vs === "identity"
                    ? "Your student email is verified. Check your location to finish."
                    : "Browsing is open to everyone. Renting needs a verified UiTM student email and campus location."}
                </p>
                <Link href="/verify" className="btn-primary mt-3">
                  Verify now
                </Link>
              </div>
            ) : (
              <>
                <label htmlFor="bnote" className="block text-sm font-semibold">
                  Note to lender <span className="font-normal text-muted">(optional)</span>
                </label>
                <textarea id="bnote" rows={2} maxLength={140} className="input mt-2 resize-none" placeholder="e.g. For my convo on Saturday" value={note} onChange={(e) => setNote(e.target.value)} />
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-brand-50 px-4 py-3 text-[13px] text-ink-2">
                  <Icon name="info" size={16} className="mt-0.5 shrink-0 text-brand" />
                  The lender confirms first. You pay the rental and deposit at pickup; the deposit comes back after the return check.
                </p>
                {sendErr && (
                  <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
                    {sendErr}
                  </p>
                )}
              </>
            )}
            {!mine && (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <button
                  className="btn-primary flex-1 py-3.5 text-[15px]"
                  disabled={!verified || !start || !end || paused}
                  onClick={() => {
                    const r = requestBooking(item.id, start!, end!, note);
                    if (r.ok) {
                      setSent(r.id);
                      setStart(undefined);
                      setEnd(undefined);
                      setNote("");
                    } else setSendErr(r.error);
                  }}
                >
                  {paused ? "Paused by lender" : "Send booking request"}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Try Before Rent */}
        {!mine && (
          <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center md:p-7" id="fitting">
            <Emoji name="dress" size={40} />
            <div className="min-w-0 flex-1">
              <p className="eyebrow">Try before you rent</p>
              <h2 className="mt-1 text-lg font-semibold">Not sure it fits? Try it on first</h2>
              {myFit ? (
                <p className="mt-1 text-sm text-ink-2">
                  Fitting {fmtDayTime(myFit.at)} at {myFit.place}: {FIT_LABEL[myFit.status]} {owner.name}.
                </p>
              ) : (
                <p className="mt-1 text-sm text-muted">
                  Ask {owner.name} for a time to meet and try it on. Free, no booking needed. {verified ? "" : "Needs a verified account."}
                </p>
              )}
            </div>
            {myFit ? (
              <Link href={RENTER_FITTINGS_HREF} className="btn-white shrink-0">
                View in My Rentals
              </Link>
            ) : (
              <button className="btn-white shrink-0" disabled={!verified || paused} onClick={() => setFitting(true)}>
                Request fitting
              </button>
            )}
          </section>
        )}

        {recs.length > 0 && (
          <section className="pt-5">
            <SectionHeader eyebrow="Complete the look" title="Matching & related items" right={<span className="text-[13px] text-muted">Same occasion, different piece</span>} />
            <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {recs.map((r) => (
                <OutfitCard key={r.id} item={r} />
              ))}
            </div>
          </section>
        )}
      </div>

      <FittingForm
        open={fitting}
        onClose={() => setFitting(false)}
        title={`Request a fitting · ${item.title}`}
        intro={`${owner.name} accepts or suggests another time. You'll get a notification either way.`}
        submitLabel="Send fitting request"
        initial={{ at: `${addDays(dateKey(nowOf(s)), 1)}T18:00:00`, place: item.pickupSpot }}
        onSubmit={(v) => {
          const r = requestFitting(item.id, v.at, v.place, v.note);
          if (!r.ok) return r.error;
          toast(`Fitting request sent to ${owner.name}`);
          return null;
        }}
      />

      <Modal open={!!sent} onClose={() => setSent(null)} labelledBy="sent-title">
        <div className="flex flex-col items-center px-6 pt-9 pb-6 text-center">
          <Emoji name="check" size={60} />
          <h2 id="sent-title" className="mt-4 text-xl font-semibold">
            Request sent to {owner.name}
          </h2>
          <p className="mt-1 text-sm font-semibold text-brand">#{sent}</p>
          <p className="mt-3 max-w-sm text-sm text-muted">
            {owner.name} will confirm or decline. We&apos;ll notify you. Pay the rental and deposit when you pick it up at {item.pickupSpot}.
          </p>
          <div className="mt-6 flex w-full flex-col gap-2">
            <Link href="/orders?tab=rentals" className="btn-primary w-full">
              View My Rentals
            </Link>
            <button className="btn-white w-full" onClick={() => setSent(null)}>
              Keep browsing
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <span className="text-ink-2">{k}</span>
      <span className="text-right font-medium">{v}</span>
    </div>
  );
}
