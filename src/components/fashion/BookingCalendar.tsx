"use client";

import { useState } from "react";
import type { RentalItem } from "@/data/types";
import { useDemo } from "@/lib/store";
import { nowOf } from "@/lib/derive";
import { dayState, type DayState } from "@/lib/fashion";
import { dateKey, monthName, parse } from "@/lib/time";
import { Icon } from "@/components/ui/Icon";

const HEAD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const STYLE: Record<DayState, string> = {
  past: "text-faint cursor-default",
  booked: "bg-[#FDE2E8] text-[#C2416B] cursor-not-allowed line-through decoration-1",
  blocked: "bg-[#ECEAF8] text-[#9B95C9] cursor-not-allowed",
  pending: "border border-line bg-white text-ink hover:border-brand-300",
  available: "border border-line bg-white text-ink hover:border-brand-300",
};

/**
 * Month calendar for one rental item.
 * - mode "range": renter picks start → end (screen 19).
 * - mode "block": lender taps days to block/unblock (closet listings).
 */
export function BookingCalendar({
  item,
  mode = "range",
  start,
  end,
  onRange,
  onToggleBlock,
  accent = "brand",
}: {
  item: RentalItem;
  mode?: "range" | "block";
  start?: string;
  end?: string;
  onRange?: (start?: string, end?: string) => void;
  onToggleBlock?: (day: string) => void;
  accent?: "brand" | "seller";
}) {
  const s = useDemo();
  const today = dateKey(nowOf(s));
  const t0 = parse(today);
  const [offset, setOffset] = useState(0);
  const first = new Date(t0.getFullYear(), t0.getMonth() + offset, 1);
  const lead = first.getDay();
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(lead).fill(null)];
  for (let d = 1; d <= daysInMonth; d++) cells.push(dateKey(new Date(first.getFullYear(), first.getMonth(), d)));

  const fill = accent === "seller" ? "bg-seller text-white" : "bg-brand text-white";
  const mid = accent === "seller" ? "bg-seller-100 text-seller" : "bg-brand-200/70 text-brand-700";

  const pick = (day: string, st: DayState) => {
    if (mode === "block") {
      if (st === "past" || st === "booked") return;
      onToggleBlock?.(day);
      return;
    }
    if (st === "past") return;
    if (st === "booked" || st === "blocked") {
      // As a return date this lets the page explain why the range doesn't work.
      if (start && !end && day > start) onRange?.(start, day);
      return;
    }
    if (!start || (start && end) || day < start) onRange?.(day, undefined);
    else onRange?.(start, day);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOffset((o) => Math.max(0, o - 1))}
          disabled={offset === 0}
          className="grid size-9 place-items-center rounded-xl border border-line disabled:opacity-30"
          aria-label="Previous month"
        >
          <Icon name="chevron-left" size={16} />
        </button>
        <p className="font-semibold">
          {monthName(first.getMonth())} {first.getFullYear()}
        </p>
        <button
          type="button"
          onClick={() => setOffset((o) => Math.min(2, o + 1))}
          disabled={offset === 2}
          className="grid size-9 place-items-center rounded-xl border border-line disabled:opacity-30"
          aria-label="Next month"
        >
          <Icon name="chevron-right" size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center sm:gap-2">
        {HEAD.map((h) => (
          <span key={h} className="pb-1 text-[11px] font-semibold text-muted uppercase">
            {h}
          </span>
        ))}
        {cells.map((day, i) => {
          if (!day) return <span key={`x${i}`} />;
          const st = dayState(s, item, day, today);
          const isStart = day === start;
          const isEnd = day === end;
          const inRange = start && end && day > start && day < end;
          const sel = mode === "range" && (isStart || isEnd);
          const cls = sel ? fill : mode === "range" && inRange ? mid : STYLE[st];
          const isToday = day === today;
          return (
            <button
              key={day}
              type="button"
              onClick={() => pick(day, st)}
              aria-label={`${day}: ${st}${sel ? ", selected" : ""}`}
              aria-pressed={sel || undefined}
              className={`relative grid h-10 place-items-center rounded-xl text-sm font-medium transition sm:h-11 ${cls} ${isToday && !sel ? "ring-2 ring-brand-300" : ""}`}
            >
              {parse(day).getDate()}
              {st === "pending" && !sel && <span className="absolute top-1 right-1 size-1.5 rounded-full bg-[#EAB308]" />}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
        <Legend cls="border border-line bg-white" label="Available" />
        <Legend cls="bg-[#FDE2E8]" label="Booked" />
        <Legend cls="bg-[#ECEAF8]" label="Blocked by lender" />
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#EAB308]" />
          Pending request
        </span>
      </div>
    </div>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-3.5 rounded ${cls}`} />
      {label}
    </span>
  );
}
