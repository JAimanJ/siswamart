"use client";

import type { FoodOrder } from "@/data/types";
import { Chip, type Tone } from "@/components/ui/bits";

export const ORDER_STATUS: Record<FoodOrder["status"], { label: string; tone: Tone }> = {
  requested: { label: "Requested", tone: "brand" },
  accepted: { label: "Accepted", tone: "warn" },
  preparing: { label: "Preparing", tone: "warn" },
  ready: { label: "Ready for pickup", tone: "ok" },
  completed: { label: "Completed", tone: "ok" },
  declined: { label: "Declined", tone: "bad" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

/** `print`: print requests say "Printing" where food says "Preparing". */
export function OrderStatusChip({ status, print = false }: { status: FoodOrder["status"]; print?: boolean }) {
  const c = ORDER_STATUS[status];
  return <Chip tone={c.tone}>{print && status === "preparing" ? "Printing" : c.label}</Chip>;
}

/** 4-step tracker: Requested → Accepted (Preparing) → Ready → Completed. */
export function OrderTracker({ status, accent = "brand", print = false }: { status: FoodOrder["status"]; accent?: "brand" | "seller"; print?: boolean }) {
  const idx = { requested: 0, accepted: 1, preparing: 1, ready: 2, completed: 3, declined: -1, cancelled: -1 }[status];
  const steps = ["Requested", status === "preparing" ? (print ? "Printing" : "Preparing") : "Accepted", "Ready", "Completed"];
  const on = accent === "seller" ? "bg-seller" : "bg-[linear-gradient(90deg,#6C5CE7,#8B7CF6)]";
  const onText = accent === "seller" ? "text-seller" : "text-brand";
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {steps.map((label, i) => (
        <li key={label} className="min-w-0" aria-current={i === idx ? "step" : undefined}>
          <span className={`block h-1.5 w-full max-w-20 rounded-full ${i <= idx ? on : "bg-line"}`} />
          <span className={`mt-2 block truncate text-xs ${i <= idx ? `font-semibold ${onText}` : "text-muted"}`}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

export function PickupCode({ code, where }: { code: string; where: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-brand-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="eyebrow">Pickup code</p>
        <p className="mt-1 text-xs text-muted">{where} Do not share it before pickup.</p>
      </div>
      <div className="flex gap-2" aria-label={`Pickup code ${code.split("").join(" ")}`}>
        {code.split("").map((d, i) => (
          <span key={i} className="grid h-14 w-12 place-items-center rounded-xl bg-brand-100 text-[26px] font-bold text-brand-700">
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Deterministic QR-looking pattern. NOT a real DuitNow code. */
export function DemoQR({ seed, size = 132 }: { seed: string; size?: number }) {
  const n = 25;
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };
  const finder = (x: number, y: number) => {
    const inBox = (ox: number, oy: number) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
    for (const [ox, oy] of [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ]) {
      if (inBox(ox, oy)) {
        const dx = x - ox;
        const dy = y - oy;
        return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4) ? 1 : 0;
      }
    }
    return -1;
  };
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const f = finder(x, y);
      const on = f === -1 ? rand() > 0.52 : f === 1;
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} width={size} height={size} className="rounded-lg bg-white" role="img" aria-label="Sample QR code, not a real DuitNow code">
      <g fill="#1E1E2D">{cells}</g>
    </svg>
  );
}

/** Shrink an uploaded receipt so it fits in localStorage (~20–40 KB). */
export function readReceipt(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image (JPG or PNG)."));
    if (file.size > 12 * 1024 * 1024) return reject(new Error("That image is over 12 MB."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 420;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.6));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't read that image."));
    };
    img.src = url;
  });
}
