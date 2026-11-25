"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";
import { Emoji } from "./Emoji";

// ---------- tiny global UI store (toasts + "coming soon" dialog) ----------

type Toast = { id: number; text: string; tone: "ok" | "bad" | "info" };
let toasts: Toast[] = [];
let soon: { feature: string; note?: string } | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const sub = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

export function toast(text: string, tone: Toast["tone"] = "ok") {
  const id = Date.now() + Math.random();
  toasts = [...toasts, { id, text, tone }];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 3200);
}

export function showComingSoon(feature: string, note?: string) {
  soon = { feature, note };
  emit();
}

function closeSoon() {
  soon = null;
  emit();
}

export function OverlayRoot() {
  const t = useSyncExternalStore(sub, () => toasts, () => toasts);
  const cs = useSyncExternalStore(sub, () => soon, () => soon);
  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 top-3 z-[80] flex flex-col items-center gap-2 px-4 md:top-6"
        aria-live="polite"
      >
        {t.map((x) => (
          <div
            key={x.id}
            className={`anim-pop pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
              x.tone === "bad" ? "bg-bad" : x.tone === "info" ? "bg-ink" : "bg-[#1f9d55]"
            }`}
          >
            <Icon name={x.tone === "bad" ? "alert" : x.tone === "info" ? "info" : "check"} size={16} />
            {x.text}
          </div>
        ))}
      </div>
      <Modal open={!!cs} onClose={closeSoon} labelledBy="soon-title">
        {cs && (
          <div className="flex flex-col items-center px-6 pt-8 pb-6 text-center">
            <Emoji name="sparkles" size={56} />
            <span className="pill mt-4 bg-[#FFF6D9] text-[#A16207]">Coming soon</span>
            <h2 id="soon-title" className="mt-3 text-xl font-semibold">
              {cs.feature}
            </h2>
            <p className="mt-2 max-w-sm text-sm text-muted">
              {cs.note ??
                "This feature is planned for the next version of SiswaMart. It isn't part of this prototype yet."}
            </p>
            <button className="btn-primary mt-6 w-full" onClick={closeSoon}>
              Got it
            </button>
          </div>
        )}
      </Modal>
    </>
  );
}

// ---------- Modal & Sheet ----------

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
}

export function Modal({
  open,
  onClose,
  children,
  labelledBy,
  width = "max-w-md",
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  labelledBy?: string;
  width?: string;
}) {
  useEscape(open, onClose);
  if (!open) return null;
  return createPortal(
    <div data-overlay="" className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
      <div className="anim-fade absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`anim-up sm:anim-pop relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl ${width}`}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-xl text-muted hover:bg-page"
          aria-label="Close"
        >
          <Icon name="x" />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Right-hand panel on desktop, full-height bottom sheet on mobile. */
export function Sheet({
  open,
  onClose,
  children,
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  labelledBy?: string;
}) {
  useEscape(open, onClose);
  if (!open) return null;
  return createPortal(
    <div data-overlay="" className="fixed inset-0 z-[70]">
      <div className="anim-fade absolute inset-0 bg-[#2b2a45]/35 backdrop-blur-[1.5px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="anim-up md:anim-right absolute inset-x-0 bottom-0 flex h-[94dvh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:inset-y-0 md:right-0 md:left-auto md:h-full md:w-[600px] md:max-w-[92vw] md:rounded-t-none md:rounded-l-3xl"
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

// ---------- Coming soon helpers ----------

export function SoonTag({ className = "" }: { className?: string }) {
  return (
    <span className={`rounded-full bg-[#FFF6D9] px-1.5 py-0.5 text-[10px] font-semibold text-[#A16207] ${className}`}>
      Soon
    </span>
  );
}

export function ComingSoonButton({
  feature,
  note,
  className = "btn-white",
  children,
  showTag = true,
}: {
  feature: string;
  note?: string;
  className?: string;
  children: ReactNode;
  showTag?: boolean;
}) {
  return (
    <button type="button" className={className} onClick={() => showComingSoon(feature, note)}>
      {children}
      {showTag && <SoonTag />}
    </button>
  );
}
