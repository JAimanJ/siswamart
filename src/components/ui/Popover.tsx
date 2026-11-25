"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Click-to-open dropdown anchored to its trigger. Closes on outside click or Escape. */
export function Popover({
  trigger,
  children,
  align = "right",
  panelClass = "w-80",
  label,
}: {
  trigger: (open: boolean) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
  panelClass?: string;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest?.("[data-overlay]")) return; // clicks inside a dialog opened from this popover
      if (ref.current && !ref.current.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="block"
      >
        {trigger(open)}
      </button>
      {open && (
        <div
          className={`anim-pop absolute top-[calc(100%+10px)] z-[60] max-h-[75dvh] overflow-y-auto rounded-2xl border border-line bg-white shadow-[0_18px_48px_rgb(30_30_45/0.16)] ${
            align === "right" ? "right-0" : "left-0"
          } ${panelClass}`}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
