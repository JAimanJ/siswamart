"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import type { PrintDraft, PrintPrices, Shop } from "@/data/types";
import { useDemo } from "@/lib/store";
import { locationOf, money, nowOf, sessionUser, shopStatus, slotOptions } from "@/lib/derive";
import { ACCEPTED_FILE, colourLabel, costLine, countPdfPages, draftError, draftOf, fileKind, jobLabel, MAX_COPIES, MAX_PAGES, printCost } from "@/lib/print";
import { clearPrintDraft, placePrintOrder, setPrintDraft, type PrintSendOptions } from "@/lib/print-actions";
import { SlotChoice } from "@/components/food/OrderPanel";
import { Stepper } from "@/components/ui/bits";
import { Emoji } from "@/components/ui/Emoji";
import { Icon } from "@/components/ui/Icon";

/** The four prices a print shop charges, as cards (buyer's shop page). */
export function PriceListCards({ prices }: { prices: PrintPrices }) {
  const rows: [string, number, string][] = [
    ["B&W print", prices.bw, "per page"],
    ["Colour print", prices.colour, "per page"],
    ["Binding", prices.binding, "per copy"],
    ["Scan", prices.scan, "per page"],
  ];
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4" aria-label="Price list">
      {rows.map(([label, price, unit]) => (
        <div key={label} className="card p-4 md:p-5">
          <p className="text-[13px] text-muted">{label}</p>
          <p className="mt-1 text-[24px] font-semibold tracking-tight md:text-[28px]">{money(price)}</p>
          <p className="text-xs text-muted">{unit}</p>
        </div>
      ))}
    </div>
  );
}

/** Compact price list (seller dashboard). */
export function PriceListGrid({ prices }: { prices: PrintPrices }) {
  const rows: [string, number][] = [
    ["B&W / page", prices.bw],
    ["Colour / page", prices.colour],
    ["Binding / copy", prices.binding],
    ["Scan / page", prices.scan],
  ];
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {rows.map(([label, price]) => (
        <div key={label} className="flex items-center justify-between rounded-xl border border-line px-4 py-2.5 text-sm">
          <span className="text-ink-2">{label}</span>
          <b>{money(price)}</b>
        </div>
      ))}
    </div>
  );
}

/** "Lab3_Report.pdf · 12 pg · B&W · Double-sided · ×1" box on order cards. Only the name and page count exist. */
export function PrintJobBox({ job, className = "" }: { job: PrintDraft; className?: string }) {
  return (
    <p className={`flex items-start gap-2 rounded-xl bg-page px-3 py-2 text-xs text-ink-2 ${className}`} data-print-job>
      <Emoji name="memo" size={16} className="mt-px" />
      <span className="min-w-0 break-words">{jobLabel(job)}</span>
    </p>
  );
}

function Toggle2<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${value === v ? "bg-brand text-white shadow-[var(--shadow-btn)]" : "border border-line bg-white text-ink-2 hover:border-brand-200"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/**
 * Your file: upload (PDF or DOCX) + pages, colour, sides, copies, binding. Saved as the buyer's print draft, so the
 * shop page and Quick Print share it. The file itself is only read in the browser to count PDF pages, never kept.
 */
export function PrintFileCard({ title = "Upload document" }: { title?: string }) {
  const s = useDemo();
  const me = sessionUser(s)!;
  const d = draftOf(s, me.id);
  const input = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const [fileError, setFileError] = useState("");
  const [detected, setDetected] = useState<{ name: string; pages: number | null } | null>(null);
  const pagesError = d.fileName && (d.pages < 1 || d.pages > MAX_PAGES) ? `Enter the number of pages (1–${MAX_PAGES}).` : "";

  const onFile = async (f: File | undefined) => {
    setFileError("");
    if (!f) return;
    const kind = fileKind(f.name);
    if (!kind) return setFileError("Only PDF or DOCX files can be printed.");
    setReading(true);
    const pages = kind === "pdf" ? await countPdfPages(f) : null;
    setReading(false);
    setDetected({ name: f.name, pages });
    setPrintDraft({ fileName: f.name.slice(0, 120), pages: pages ?? 0 });
  };

  return (
    <section className="card p-5 md:p-6">
      <p className="eyebrow">Your file</p>
      <h2 className="mt-1 text-xl font-semibold">{title}</h2>
      <input
        ref={input}
        id="print-file"
        type="file"
        accept={ACCEPTED_FILE}
        className="hidden"
        onChange={(e) => {
          const el = e.currentTarget;
          // Clear the input only after reading: clearing it first makes the browser refuse to read the file.
          void onFile(el.files?.[0]).finally(() => (el.value = ""));
        }}
      />
      {d.fileName ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3">
          <Emoji name="memo" size={28} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold break-all" data-file-name>
              {d.fileName}
            </p>
            <p className="text-xs text-muted">
              {detected?.name === d.fileName && detected.pages
                ? `${detected.pages} page${detected.pages === 1 ? "" : "s"} detected`
                : detected?.name === d.fileName
                  ? fileKind(d.fileName) === "docx"
                    ? "Word files can't be counted here. Enter the number of pages."
                    : "Couldn't count the pages in this PDF. Enter the number of pages."
                  : `${d.pages || "?"} page${d.pages === 1 ? "" : "s"}`}
            </p>
          </div>
          <div className="flex basis-full gap-3 pl-10 text-sm font-semibold sm:basis-auto sm:pl-0">
            <button type="button" className="text-brand" onClick={() => input.current?.click()}>
              Replace
            </button>
            <button type="button" className="text-bad" onClick={() => (setDetected(null), setPrintDraft({ fileName: "", pages: 0 }))}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="mt-4 flex w-full flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed border-brand-200 px-4 py-8 text-center transition hover:border-brand hover:bg-brand-50"
        >
          <Icon name="upload" size={22} className="text-brand" />
          <span className="font-semibold">{reading ? "Reading your file…" : "Click to upload your file"}</span>
          <span className="text-xs text-muted">PDF or DOCX · PDF page count is detected for you</span>
        </button>
      )}
      {fileError && (
        <p className="mt-2 text-sm text-bad" role="alert">
          {fileError}
        </p>
      )}
      <p className="mt-2 text-xs text-muted">Only the file name and page count are saved with your request. The file itself stays on your device.</p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="print-pages" className="mb-2 block text-sm font-semibold">
            Number of pages
          </label>
          <input
            id="print-pages"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_PAGES}
            placeholder="e.g. 24"
            className={`input max-w-[200px] ${pagesError ? "border-bad" : ""}`}
            value={d.pages || ""}
            aria-invalid={!!pagesError}
            aria-describedby={pagesError ? "print-pages-err" : undefined}
            onChange={(e) => setPrintDraft({ pages: Math.max(0, Math.min(9999, Math.floor(Number(e.target.value) || 0))) })}
          />
          {pagesError && (
            <p id="print-pages-err" className="mt-1.5 text-xs text-bad">
              {pagesError}
            </p>
          )}
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">Copies</p>
          <Stepper value={d.copies} min={1} max={MAX_COPIES} onChange={(n) => setPrintDraft({ copies: n })} />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">Print colour</p>
          <Toggle2 label="Print colour" value={d.colour} options={[["bw", "B&W"], ["colour", "Colour"]]} onChange={(v) => setPrintDraft({ colour: v })} />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">Sides</p>
          <Toggle2 label="Sides" value={d.sides} options={[["single", "Single-sided"], ["double", "Double-sided"]]} onChange={(v) => setPrintDraft({ sides: v })} />
        </div>
      </div>
      <p className="mt-5 mb-2 text-sm font-semibold">Binding</p>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-2">
        <input type="checkbox" id="print-binding" checked={d.binding} onChange={(e) => setPrintDraft({ binding: e.target.checked })} className="size-5 rounded accent-[#6C5CE7]" />
        Add binding (per copy)
      </label>
    </section>
  );
}

function Pick({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${on ? "border-brand bg-brand-50 ring-2 ring-brand-100" : "border-line hover:border-brand-200"}`}
    >
      {children}
    </button>
  );
}

/** Pickup or COD + payment + note: shared by the shop page summary and Quick Print. */
export function SendOptions({ opts, setOpts, codFee }: { opts: PrintSendOptions; setOpts: (o: PrintSendOptions) => void; codFee?: number }) {
  const s = useDemo();
  const me = sessionUser(s)!;
  const loc = locationOf(s, me);
  return (
    <>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">How do you want it?</legend>
        <div className="flex flex-wrap gap-2">
          <Pick on={opts.method === "pickup"} onClick={() => setOpts({ ...opts, method: "pickup" })}>
            Self pickup
          </Pick>
          <Pick on={opts.method === "cod"} onClick={() => setOpts({ ...opts, method: "cod" })}>
            COD to Blok {loc.block}
            {codFee !== undefined ? ` · + ${money(codFee)}` : ""}
          </Pick>
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Pay with</legend>
        <div className="flex flex-wrap gap-2">
          <Pick on={opts.payment === "duitnow"} onClick={() => setOpts({ ...opts, payment: "duitnow" })}>
            DuitNow QR
          </Pick>
          <Pick on={opts.payment === "cash"} onClick={() => setOpts({ ...opts, payment: "cash" })}>
            Cash
          </Pick>
        </div>
      </fieldset>
      <div>
        <label htmlFor="print-note" className="mb-2 block text-sm font-semibold">
          Note to seller <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="print-note"
          rows={2}
          maxLength={140}
          className="input resize-none"
          placeholder="e.g. Staple top-left, print slides 2 per page"
          value={opts.note}
          onChange={(e) => setOpts({ ...opts, note: e.target.value })}
        />
      </div>
    </>
  );
}

export const DEFAULT_SEND: PrintSendOptions = { method: "pickup", payment: "duitnow", note: "" };

/** Shop page summary: live price, pickup / COD, time slot, note → Send print request. */
export function PrintSummary({ shop }: { shop: Shop & { printPrices: PrintPrices } }) {
  const s = useDemo();
  const me = sessionUser(s)!;
  const d = draftOf(s, me.id);
  const st = shopStatus(s, shop);
  const loc = locationOf(s, me);
  const slots = slotOptions(s, shop, nowOf(s)).filter((x) => x.state !== "passed");
  const anyOpen = slots.some((x) => x.state === "open");
  const [opts, setOpts] = useState<PrintSendOptions>(DEFAULT_SEND);
  const [slot, setSlot] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const cost = printCost(shop.printPrices, d);
  const fee = opts.method === "cod" ? shop.codFee : 0;
  const slotOk = slots.some((x) => x.start === slot && x.state === "open");

  if (sent) {
    return (
      <section className="card flex flex-col items-center p-6 text-center" aria-live="polite">
        <Emoji name="check" size={56} />
        <h2 className="mt-3 text-lg font-semibold">Print request sent to {shop.name}</h2>
        <p className="mt-1 text-sm font-semibold text-brand">#{sent}</p>
        <p className="mt-2 text-sm text-muted">We&apos;ll notify you when {shop.name} accepts. You pay them directly after that.</p>
        <div className="mt-5 flex w-full flex-col gap-2">
          <Link href="/orders" className="btn-primary w-full">
            View my orders
          </Link>
          <button className="btn-white w-full" onClick={() => setSent(null)}>
            Print something else
          </button>
        </div>
      </section>
    );
  }

  const send = () => {
    setError("");
    const err = draftError(d);
    if (err) return setError(err);
    if (!slotOk) return setError("Pick a pickup time slot.");
    const r = placePrintOrder(shop.id, slot, opts);
    if (!r.ok) return setError(r.error);
    setSent(r.ids[0]);
    setSlot("");
    setOpts(DEFAULT_SEND);
  };

  return (
    <section className="card space-y-5 p-5 md:p-6" aria-labelledby="print-summary-h">
      <div>
        <p className="eyebrow">Summary</p>
        <h2 id="print-summary-h" className="mt-1 text-xl font-semibold">
          {shop.name}
        </h2>
      </div>
      <div className="space-y-2 text-sm" data-print-summary>
        <p className="rounded-xl bg-page px-3 py-2.5 font-semibold">{costLine(shop.printPrices, d)}</p>
        {d.binding && (
          <div className="flex justify-between text-ink-2">
            <span>
              Binding × {d.copies} cop{d.copies === 1 ? "y" : "ies"}
            </span>
            <span>{money(cost.binding)}</span>
          </div>
        )}
        <div className="flex justify-between text-ink-2">
          <span>{opts.method === "cod" ? `COD to Blok ${loc.block}` : `Self pickup at ${shop.pickupPoint}`}</span>
          <span>{money(fee)}</span>
        </div>
        <div className="flex justify-between border-t border-line pt-2 text-lg font-bold">
          <span>Total</span>
          <span data-print-total>{money(cost.subtotal + fee)}</span>
        </div>
        {d.fileName && (
          <p className="text-xs text-muted">
            {colourLabel(d.colour)} · {d.sides === "double" ? "double-sided" : "single-sided"} · {d.fileName}
          </p>
        )}
      </div>

      <SendOptions opts={opts} setOpts={setOpts} codFee={shop.codFee} />

      <fieldset>
        <legend className="mb-1 text-sm font-semibold">{opts.method === "cod" ? "COD time" : "Pickup time"}</legend>
        <p className="mb-2 text-xs text-muted">Full slots and slots outside opening hours can&apos;t be picked.</p>
        {slots.length > 0 && (
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Pickup time slot">
            {slots.map((x) => (
              <SlotChoice key={x.start} slot={x} on={slot === x.start && x.state === "open"} onPick={() => setSlot(x.start)} />
            ))}
          </div>
        )}
        {!anyOpen && <p className="mt-2 text-xs text-bad">No time slots left tonight.</p>}
      </fieldset>

      <p className="flex items-start gap-2 rounded-xl bg-brand-50 px-4 py-3 text-[13px] text-ink-2">
        <Icon name="info" size={16} className="mt-0.5 shrink-0 text-brand" />
        Payment is made directly to the seller after your order is accepted.
      </p>
      {error && (
        <p className="rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
          {error}
        </p>
      )}
      {!st.canOrder && (
        <p className="rounded-xl bg-warn-bg px-3 py-2 text-sm text-warn">
          {shop.name} isn&apos;t taking orders right now ({st.detail}).
        </p>
      )}
      <button className="btn-primary w-full py-3.5 text-[15px]" disabled={!st.canOrder} onClick={send}>
        Send print request
      </button>
      {d.fileName && (
        <button type="button" className="block text-xs font-semibold text-muted underline" onClick={() => clearPrintDraft()}>
          Start over
        </button>
      )}
    </section>
  );
}
