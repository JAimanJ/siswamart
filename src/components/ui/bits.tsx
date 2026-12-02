import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { Emoji } from "./Emoji";

export function Avatar({
  name,
  color,
  size = 32,
  className = "",
}: {
  name: string;
  color: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${className}`}
      style={{ width: size, height: size, background: color, fontSize: Math.round(size * 0.42) }}
      aria-hidden="true"
    >
      {name.replace(/^Kak\s+/i, "").charAt(0).toUpperCase()}
    </span>
  );
}

export type Tone = "ok" | "warn" | "bad" | "brand" | "muted" | "gold" | "seller";

const TONES: Record<Tone, string> = {
  ok: "bg-ok-bg text-ok",
  warn: "bg-warn-bg text-warn",
  bad: "bg-bad-bg text-bad",
  brand: "bg-brand-100 text-brand",
  muted: "bg-chip text-muted",
  gold: "bg-[#FFF6D9] text-[#A16207]",
  seller: "bg-seller-100 text-seller",
};

export function Chip({
  tone = "brand",
  dot = false,
  children,
  className = "",
}: {
  tone?: Tone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`pill ${TONES[tone]} ${className}`}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/** Small white chip with a dot, used on top of coloured cards ("• Open"). */
export function FloatChip({ tone = "ok", children }: { tone?: "ok" | "brand" | "muted" | "bad" | "warn"; children: ReactNode }) {
  const dot = { ok: "bg-ok", brand: "bg-brand", muted: "bg-faint", bad: "bg-bad", warn: "bg-gold" }[tone];
  const text = { ok: "text-ok", brand: "text-brand", muted: "text-muted", bad: "text-bad", warn: "text-warn" }[tone];
  return (
    <span className={`pill bg-white/95 shadow-sm ${text}`}>
      <span className={`size-1.5 rounded-full ${dot}`} />
      {children}
    </span>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  right,
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-5 flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h2 className="text-[22px] leading-tight font-semibold tracking-tight md:text-[26px]">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function SeeAll({ href, children = "See all" }: { href: string; children?: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
      {children} <Icon name="arrow-right" size={14} />
    </Link>
  );
}

export function EmptyState({
  emoji = "sparkles",
  title,
  body,
  action,
  className = "",
}: {
  emoji?: string;
  title: string;
  body?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`card flex flex-col items-center gap-2 px-6 py-10 text-center ${className}`}>
      <Emoji name={emoji} size={48} />
      <p className="mt-1 font-semibold">{title}</p>
      {body && <p className="max-w-sm text-sm text-muted">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Stars({ rating, count }: { rating: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="text-[#F5A524]">★</span>
      {rating.toFixed(1)}
      {count !== undefined && <span>({count} review{count === 1 ? "" : "s"})</span>}
    </span>
  );
}

export function Stepper({
  value,
  onChange,
  max,
  min = 0,
  size = "md",
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
  min?: number;
  size?: "sm" | "md";
}) {
  const s = size === "sm" ? "size-7" : "size-8";
  return (
    <div className="inline-flex items-center rounded-xl border border-line bg-white">
      <button
        type="button"
        className={`${s} grid place-items-center text-brand disabled:opacity-40`}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Decrease"
      >
        <Icon name="minus" size={15} strokeWidth={2.4} />
      </button>
      <span className="min-w-7 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button
        type="button"
        className={`${s} grid place-items-center text-brand disabled:opacity-40`}
        onClick={() => onChange(value + 1)}
        disabled={max !== undefined && value >= max}
        aria-label="Increase"
      >
        <Icon name="plus" size={15} strokeWidth={2.4} />
      </button>
    </div>
  );
}
