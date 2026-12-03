"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDemo } from "@/lib/store";
import { locationOf, money, nowOf, sessionUser, shopStatus, slotOptions } from "@/lib/derive";
import { colourLabel, draftError, draftOf, isPrintShop, printCost } from "@/lib/print";
import { quickPrintTargets, sendQuickPrint, type PrintSendOptions } from "@/lib/print-actions";
import { ShopTabs } from "@/components/ShopTabs";
import { StatusChipFor, VerifiedBadge } from "@/components/food/cards";
import { DEFAULT_SEND, PrintFileCard, SendOptions } from "@/components/print/Print";
import { Chip } from "@/components/ui/bits";
import { Emoji, EmojiTile } from "@/components/ui/Emoji";
import { Icon } from "@/components/ui/Icon";

/** Quick Print: upload once, see the total at every print shop side by side, then pick one or send to all open shops. */
export default function QuickPrintPage() {
  const s = useDemo();
  const router = useRouter();
  const me = sessionUser(s)!;
  const d = draftOf(s, me.id);
  const ready = !draftError(d);
  const now = nowOf(s);
  const loc = locationOf(s, me);
  const [opts, setOpts] = useState<PrintSendOptions>(DEFAULT_SEND);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<string[] | null>(null);

  const rows = s.shops
    .filter(isPrintShop)
    .map((shop) => {
      const st = shopStatus(s, shop, now);
      const slot = slotOptions(s, shop, now).find((x) => x.state === "open");
      return { shop, st, slot, cost: printCost(shop.printPrices, d), canPick: st.canOrder && !!slot };
    })
    .sort((a, b) => Number(b.canPick) - Number(a.canPick) || a.cost.subtotal - b.cost.subtotal || a.shop.name.localeCompare(b.shop.name));
  const cheapest = ready ? Math.min(...rows.filter((r) => r.canPick).map((r) => r.cost.subtotal)) : NaN;
  const targets = quickPrintTargets(s);

  const sendAll = () => {
    setError("");
    const r = sendQuickPrint(opts);
    if (!r.ok) return setError(r.error);
    setSent(r.ids);
    setOpts(DEFAULT_SEND);
  };

  return (
    <>
      <title>Quick Print · SiswaMart by SiswaHub</title>
      <ShopTabs active="food" />
      <div className="container-x mt-6">
        <Link href="/food" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-ink">
          <Icon name="arrow-left" size={15} /> Food & Services
        </Link>
        <p className="eyebrow mt-4">Quick Print</p>
        <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-tight md:text-[34px]">Upload once, compare every print shop</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Pick your options and see the total at each print shop side by side. Choose one shop, or send it to every open shop: the first to accept gets it and
          the others are told it&apos;s taken.
        </p>

        <div className="mt-6 space-y-6">
          <div className="max-w-3xl">
            <PrintFileCard />
          </div>

          <section aria-labelledby="qp-compare" className="space-y-3">
            <h2 id="qp-compare" className="text-lg font-semibold">
              Print shops · {rows.length}
            </h2>
            {!ready && <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-ink-2">Upload your document and enter its pages to see the total at each shop.</p>}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map(({ shop, st, slot, cost, canPick }) => (
                <article key={shop.id} className={`card flex flex-col p-4 ${canPick ? "" : "opacity-75"}`} data-qp-shop={shop.id}>
                  <div className="flex items-start gap-3">
                    <EmojiTile name={shop.emoji} size={40} tint={shop.banner.tint} />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1 text-sm font-semibold">
                        <span className="truncate">{shop.name}</span> {shop.verified && <VerifiedBadge size={14} />}
                      </p>
                      <p className="text-xs text-muted">
                        Blok {shop.block} · Ready in {shop.prepTime}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <StatusChipFor shop={shop} />
                    {ready && canPick && cost.subtotal === cheapest && <Chip tone="ok">Cheapest</Chip>}
                  </div>
                  <dl className="mt-3 space-y-1 text-xs text-ink-2">
                    <div className="flex justify-between">
                      <dt>B&W / colour</dt>
                      <dd>
                        {money(shop.printPrices.bw)} / {money(shop.printPrices.colour)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Binding</dt>
                      <dd>{money(shop.printPrices.binding)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Next free slot</dt>
                      <dd>{canPick && slot ? slot.label : "–"}</dd>
                    </div>
                  </dl>
                  <div className="mt-3 border-t border-line pt-3">
                    <p className="text-xs text-muted">{ready ? `${colourLabel(d.colour)} · ${d.pages} pg × ${d.copies}${d.binding ? " + binding" : ""}` : "Your total"}</p>
                    <p className="text-[22px] font-semibold tracking-tight" data-qp-total>
                      {ready ? money(cost.subtotal) : "–"}
                    </p>
                    {!canPick && <p className="text-xs text-muted">{st.canOrder ? "No free slots left tonight" : st.detail}</p>}
                  </div>
                  <button className="btn-white mt-3 w-full py-2" disabled={!ready || !canPick} onClick={() => router.push(`/food/shops/${shop.id}`)}>
                    Choose this shop
                  </button>
                </article>
              ))}
            </div>
          </section>
        </div>

        <section className="card mt-6 p-5 md:p-6" aria-labelledby="qp-all">
          {sent ? (
            <div className="flex flex-col items-center py-4 text-center" aria-live="polite">
              <Emoji name="check" size={56} />
              <h2 className="mt-3 text-lg font-semibold">Sent to {sent.length} print shop{sent.length === 1 ? "" : "s"}</h2>
              <p className="mt-1 text-sm text-muted">The first shop to accept gets it. You&apos;ll get a notification, and the other shops see it removed.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Link href="/orders" className="btn-primary">
                  View my orders
                </Link>
                <button className="btn-white" onClick={() => setSent(null)}>
                  Print something else
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="space-y-5">
                <div>
                  <p className="eyebrow">Can&apos;t decide?</p>
                  <h2 id="qp-all" className="mt-1 text-xl font-semibold">
                    Send to all open shops
                  </h2>
                  <p className="mt-1 text-sm text-muted">First to accept gets it. Each shop books its next free time slot; you pay the shop that accepts.</p>
                </div>
                <SendOptions opts={opts} setOpts={setOpts} />
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold">Goes to</p>
                {targets.length ? (
                  <ul className="divide-y divide-line rounded-2xl border border-line text-sm">
                    {targets.map(({ shop, slot }) => {
                      const c = printCost(shop.printPrices, d);
                      const fee = opts.method === "cod" ? shop.codFee : 0;
                      return (
                        <li key={shop.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                          <span className="font-medium">{shop.name}</span>
                          <span className="text-muted">
                            {slot.label} · <b className="text-ink">{ready ? money(c.subtotal + fee) : "–"}</b>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">No print shop is open with a free slot right now.</p>
                )}
                {opts.method === "cod" && <p className="mt-2 text-xs text-muted">Totals include each shop&apos;s COD fee to Blok {loc.block}.</p>}
                {error && (
                  <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
                    {error}
                  </p>
                )}
                <button className="btn-primary mt-4 w-full py-3.5 text-[15px]" disabled={!ready || !targets.length} onClick={sendAll}>
                  Send to {targets.length} open shop{targets.length === 1 ? "" : "s"}
                </button>
                {!ready && <p className="mt-2 text-xs text-muted">Upload your document first.</p>}
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
