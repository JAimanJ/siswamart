"use client";

import { useState } from "react";
import type { Review } from "@/data/types";
import { useDemo } from "@/lib/store";
import { submitReview } from "@/lib/actions";
import { nowOf, reviewFor, userById } from "@/lib/derive";
import { ago } from "@/lib/time";
import { Avatar } from "@/components/ui/bits";
import { Modal, toast } from "@/components/ui/overlay";

const WORDS = ["", "Bad", "Not great", "Okay", "Good", "Excellent"];

/** "★★★★☆" with a screen-reader label. */
export function StarRow({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <span className={`whitespace-nowrap ${className}`} role="img" aria-label={`${rating} out of 5 stars`}>
      <span className="text-[#F5A524]">{"★".repeat(rating)}</span>
      <span className="text-line">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

/**
 * "Rate & review" on a completed food order or rental. After reviewing it turns into
 * "Reviewed ★X", which opens the review read-only.
 */
export function RateButton({ kind, id, targetName, className = "btn-white" }: { kind: "order" | "booking"; id: string; targetName: string; className?: string }) {
  const s = useDemo();
  const existing = reviewFor(s, kind, id);
  const [open, setOpen] = useState(false);
  return (
    <>
      {existing ? (
        <button className={`${className} text-ink-2`} onClick={() => setOpen(true)} aria-label={`Reviewed, ${existing.rating} stars. View your review`}>
          Reviewed
          <span>
            <span className="text-[#F5A524]">★</span>
            {existing.rating}
          </span>
        </button>
      ) : (
        <button className={className} onClick={() => setOpen(true)}>
          Rate & review
        </button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} labelledBy={`rv-${id}`}>
        {existing ? (
          <div className="p-6 pt-8">
            <h2 id={`rv-${id}`} className="text-lg font-semibold">
              Your review of {targetName}
            </h2>
            <p className="mt-1 text-xs text-muted">
              #{id} · {ago(existing.createdAt, nowOf(s))}
            </p>
            <StarRow rating={existing.rating} className="mt-4 block text-2xl" />
            <p className="mt-3 rounded-xl bg-page px-4 py-3 text-sm text-ink-2">{existing.text}</p>
            <p className="mt-3 text-xs text-muted">Reviews can&apos;t be edited in this prototype.</p>
            <button className="btn-white mt-5 w-full" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
        ) : (
          <ReviewForm kind={kind} id={id} targetName={targetName} onDone={() => setOpen(false)} />
        )}
      </Modal>
    </>
  );
}

function ReviewForm({ kind, id, targetName, onDone }: { kind: "order" | "booking"; id: string; targetName: string; onDone: () => void }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [tried, setTried] = useState(false);
  const starsBad = tried && rating === 0;
  const textBad = tried && text.trim().length < 3;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (rating === 0 || text.trim().length < 3) return setError("");
    const err = submitReview({ kind, id, rating, text });
    if (err) return setError(err);
    toast(`Thanks! You rated ${targetName} ${rating}★`);
    onDone();
  };

  return (
    <form className="p-6 pt-8" onSubmit={send} noValidate>
      <h2 id={`rv-${id}`} className="pr-8 text-lg font-semibold">
        Rate {targetName}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {kind === "order" ? "How was your order" : "How was your rental"} #{id}? Your review shows on their page.
      </p>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">Your rating</legend>
        <div className="mt-2 flex items-center gap-1" role="radiogroup" aria-label="Rating" aria-invalid={starsBad || undefined}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}, ${WORDS[n]}`}
              onClick={() => setRating(n)}
              className={`grid size-11 place-items-center rounded-xl text-[28px] leading-none transition hover:bg-[#FFF6D9] ${n <= rating ? "text-[#F5A524]" : "text-line"}`}
            >
              ★
            </button>
          ))}
          <span className="ml-2 text-sm font-medium text-ink-2">{WORDS[rating]}</span>
        </div>
        {starsBad && <p className="mt-1 text-xs text-bad">Tap a star to rate.</p>}
      </fieldset>

      <label htmlFor={`rvt-${id}`} className="mt-5 block text-sm font-semibold">
        Short comment
      </label>
      <textarea
        id={`rvt-${id}`}
        rows={3}
        maxLength={200}
        className="input mt-2 resize-none"
        placeholder={kind === "order" ? "e.g. Sedap, siap on time!" : "e.g. Clean, fits well, lender was on time."}
        value={text}
        aria-invalid={textBad || undefined}
        aria-describedby={`rvh-${id}`}
        onChange={(e) => setText(e.target.value)}
      />
      <p id={`rvh-${id}`} className={`mt-1 flex justify-between text-xs ${textBad ? "text-bad" : "text-muted"}`}>
        <span>{textBad ? "Write at least 3 characters." : "A sentence is enough."}</span>
        <span>{text.length}/200</span>
      </p>

      {error && (
        <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
          {error}
        </p>
      )}
      <div className="mt-5 flex gap-2">
        <button type="button" className="btn-white flex-1" onClick={onDone}>
          Not now
        </button>
        <button type="submit" className="btn-primary flex-1">
          Submit review
        </button>
      </div>
    </form>
  );
}

/** One review on a shop or lender page. */
export function ReviewCard({ r }: { r: Review }) {
  const s = useDemo();
  const a = userById(s, r.authorId);
  const context = r.orderId
    ? s.orders.find((o) => o.id === r.orderId)?.lines.map((l) => l.name).join(", ")
    : r.bookingId
      ? s.items.find((i) => i.id === s.bookings.find((b) => b.id === r.bookingId)?.itemId)?.title
      : undefined;
  return (
    <div className="card min-w-0 p-5">
      <div className="flex items-center gap-3">
        <Avatar name={a?.name ?? "?"} color={a?.avatarColor ?? "#999"} size={32} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{a?.name ?? "Student"}</p>
          <p className="truncate text-xs text-muted">
            {ago(r.createdAt, nowOf(s))}
            {context && ` · ${r.orderId ? "Ordered" : "Rented"} ${context}`}
          </p>
        </div>
        <StarRow rating={r.rating} className="text-sm" />
      </div>
      <p className="mt-3 text-sm text-ink-2">{r.text}</p>
    </div>
  );
}
