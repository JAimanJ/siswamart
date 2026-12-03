"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import type { FoodOrder } from "@/data/types";
import { useDemo } from "@/lib/store";
import { attachReceipt, cancelOrder, reorder, setOrderPayment } from "@/lib/actions";
import { ACTIVE_ORDER, money, nowOf, orderTime, pendingProposal, sessionUser, shopById, shopStatus, userById } from "@/lib/derive";
import { ago, fmtRange } from "@/lib/time";
import { Chip, EmptyState } from "@/components/ui/bits";
import { EmojiTile } from "@/components/ui/Emoji";
import { Icon } from "@/components/ui/Icon";
import { Modal, toast } from "@/components/ui/overlay";
import { DemoQR, OrderStatusChip, OrderTracker, PickupCode, readReceipt } from "@/components/orders/bits";
import { Rentals } from "@/components/orders/Rentals";
import { RateButton } from "@/components/orders/Review";
import { ChatButton, ProposalAnswer } from "@/components/orders/OrderChat";
import { PrintJobBox } from "@/components/print/Print";
import { printAgain } from "@/lib/print-actions";
import { quickPrintSiblings } from "@/lib/print";

export default function OrdersRoute() {
  return (
    <Suspense>
      <OrdersPage />
    </Suspense>
  );
}

function OrdersPage() {
  const s = useDemo();
  const me = sessionUser(s)!;
  const params = useSearchParams();
  const router = useRouter();
  const tab = params.get("tab") === "rentals" ? "rentals" : "food";
  const myRentals = s.bookings.filter((b) => b.renterId === me.id);

  return (
    <div className="container-x mt-6 md:mt-8">
      <title>My Orders · SiswaMart by SiswaHub</title>
      <div className="flex gap-2">
        <button
          onClick={() => router.replace("/orders")}
          className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${tab === "food" ? "bg-brand text-white shadow-[var(--shadow-btn)]" : "bg-white text-ink-2 shadow-sm"}`}
        >
          Food & services orders
        </button>
        <button
          onClick={() => router.replace("/orders?tab=rentals")}
          className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${tab === "rentals" ? "bg-brand text-white shadow-[var(--shadow-btn)]" : "bg-white text-ink-2 shadow-sm"}`}
        >
          My Rentals · {myRentals.length}
        </button>
      </div>
      {tab === "food" ? <FoodOrders /> : <Rentals key={params.get("show") ?? ""} />}
    </div>
  );
}

// ---------------- Food ----------------

function FoodOrders() {
  const s = useDemo();
  const me = sessionUser(s)!;
  const params = useSearchParams();
  const mine = s.orders.filter((o) => o.buyerId === me.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // A chat link (/orders?chat=SM…) opens on the tab that holds that order.
  const [filter, setFilter] = useState<"active" | "completed" | "cancelled">(() => {
    const linked = mine.find((o) => o.id === params.get("chat"));
    if (!linked || ACTIVE_ORDER.includes(linked.status)) return "active";
    return linked.status === "completed" ? "completed" : "cancelled";
  });
  // A Quick Print request waiting at several shops shows as one card (the first copy stands for the rest).
  const seenGroup = new Set<string>();
  const shown = mine.filter((o) => {
    const g = o.status === "requested" ? o.print?.groupId : undefined;
    if (!g) return true;
    if (seenGroup.has(g)) return false;
    seenGroup.add(g);
    return true;
  });
  const groups = {
    active: shown.filter((o) => ACTIVE_ORDER.includes(o.status)),
    completed: shown.filter((o) => o.status === "completed"),
    cancelled: shown.filter((o) => o.status === "cancelled" || o.status === "declined"),
  };
  const list = groups[filter];

  return (
    <>
      <p className="eyebrow mt-6">My orders</p>
      <h1 className="mt-1 text-[28px] font-semibold tracking-tight md:text-[34px]">Your order requests</h1>
      <p className="mt-1 text-sm text-muted">Sellers accept first — then you pay them directly by DuitNow QR or cash on pickup.</p>
      <div className="mt-5 flex flex-wrap gap-2" role="tablist">
        {(["active", "completed", "cancelled"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={filter === k}
            onClick={() => setFilter(k)}
            className={`rounded-full px-5 py-2.5 text-sm font-medium capitalize transition ${
              filter === k ? "bg-brand text-white" : "bg-white text-ink-2 shadow-sm hover:text-ink"
            }`}
          >
            {k} · {groups[k].length}
          </button>
        ))}
      </div>
      <div className="mt-6 space-y-5">
        {list.length ? (
          list.map((o) => <OrderCard key={o.id} order={o} />)
        ) : (
          <EmptyState
            emoji={filter === "active" ? "takeout" : filter === "completed" ? "check" : "sparkles"}
            title={filter === "active" ? "No active orders" : filter === "completed" ? "No completed orders yet" : "Nothing cancelled"}
            body={filter === "active" ? "Hungry? Night shops near your block are open now." : undefined}
            action={
              filter === "active" && (
                <Link href="/food" className="btn-primary">
                  Browse food
                </Link>
              )
            }
          />
        )}
      </div>
    </>
  );
}

function OrderCard({ order: o }: { order: FoodOrder }) {
  const s = useDemo();
  const router = useRouter();
  const shop = shopById(s, o.shopId)!;
  const now = nowOf(s);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const proposal = pendingProposal(s, o.id);
  const live = o.status === "accepted" || o.status === "preparing" || o.status === "ready";
  const where = o.method === "cod" ? `Show this when the seller drops it at Blok ${o.codBlock}.` : `Show this at ${shop.pickupPoint}.`;
  // Quick Print still waiting: this card stands for every shop's copy.
  const copies = o.status === "requested" && o.print?.groupId ? [o, ...quickPrintSiblings(s, o)] : [];

  return (
    <article className="card p-5 md:p-7">
      <header className="flex flex-wrap items-start gap-3">
        <EmojiTile name={shop.emoji} size={48} tint="#F3F1FE" />
        <div className="min-w-0 flex-1">
          {copies.length > 1 ? (
            <p className="text-[17px] font-semibold">Quick Print request</p>
          ) : (
            <Link href={`/food/shops/${shop.id}`} className="text-[17px] font-semibold hover:underline">
              {shop.name}
            </Link>
          )}
          <p className="text-xs text-muted">
            #{o.id} · {ago(o.createdAt, now)}
            {copies.length > 1 ? "" : o.print?.groupId ? " · Quick Print request" : o.print ? " · Print request" : " · Order request"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <OrderStatusChip status={o.status} print={!!o.print} />
          {/* A Quick Print card stands for several shops: chat opens once one of them accepts. */}
          {copies.length <= 1 && <ChatButton order={o} side="customer" className="btn-white px-3.5 py-2" />}
        </div>
      </header>

      {proposal?.proposal && (
        <div className="mt-4 rounded-2xl border border-[#E9C46A] bg-[#FFFBEF] px-4 py-3">
          <p className="text-sm text-ink-2">
            <b className="text-ink">{shop.name}</b> suggested <b className="text-ink">{fmtRange(proposal.proposal.start, proposal.proposal.end)}</b> instead of{" "}
            {proposal.proposal.was}.
          </p>
          <div className="mt-2">
            <ProposalAnswer messageId={proposal.id} label={fmtRange(proposal.proposal.start, proposal.proposal.end)} />
          </div>
        </div>
      )}

      {copies.length > 1 ? (
        <div className="mt-5 space-y-3" data-quick-print>
          {o.print && <PrintJobBox job={o.print} />}
          <p className="text-sm text-ink-2">
            Sent to {copies.length} open print shops. <b className="text-ink">The first shop to accept gets it</b>; the others are told it&apos;s taken.
          </p>
          <ul className="divide-y divide-line rounded-2xl border border-line text-sm">
            {copies.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span className="font-medium">{shopById(s, x.shopId)?.name}</span>
                <span className="text-muted">
                  #{x.id} · {orderTime(x)} · <b className="text-ink">{money(x.total)}</b>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 md:grid-cols-[1fr_minmax(280px,420px)] md:gap-10">
          <div>
            {o.lines.map((l, i) => (
              <div key={i} className="flex justify-between gap-4 text-[15px]">
                <span>
                  {l.qty}× {l.name}
                  {l.addOnNames.length > 0 && <span className="text-ink-2"> (+{l.addOnNames.join(", +")})</span>}
                </span>
                <span className="shrink-0">{money(l.unitPrice * l.qty)}</span>
              </div>
            ))}
            {o.print && <PrintJobBox job={o.print} className="mt-2" />}
            {o.note && <p className="mt-2 text-xs text-muted">Note: {o.note}</p>}
          </div>
          <dl className="divide-y divide-line text-sm">
            <Row k="Total" v={<b className="text-[15px]">{money(o.total)}</b>} />
            <Row k="Method" v={<b>{o.method === "cod" ? `COD to Blok ${o.codBlock} (+${money(o.fee)})` : `Self pickup · ${shop.pickupPoint}`}</b>} />
            <Row k="Time" v={<b>{orderTime(o)}</b>} />
          </dl>
        </div>
      )}

      {o.status !== "cancelled" && o.status !== "declined" && (
        <div className="mt-6">
          <OrderTracker status={o.status} print={!!o.print} />
        </div>
      )}

      {o.status === "requested" && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-sm text-muted">{copies.length > 1 ? "Waiting for a print shop to accept…" : `Waiting for ${shop.name} to accept…`}</p>
          <button className="btn-danger" onClick={() => setConfirmCancel(true)}>
            Cancel request
          </button>
        </div>
      )}

      {live && (
        <div className="mt-6 space-y-4">
          {o.status === "ready" && (
            <p className="flex items-center gap-2 rounded-xl bg-ok-bg px-4 py-3 text-sm font-medium text-ok">
              <Icon name="check" size={16} /> {o.method === "cod" ? `On the way to Blok ${o.codBlock}.` : `Ready! Collect it at ${shop.pickupPoint}.`}
            </p>
          )}
          {o.status === "preparing" && (
            <p className="flex items-center gap-2 rounded-xl bg-warn-bg px-4 py-3 text-sm font-medium text-warn">
              <Icon name="clock" size={16} /> {o.print ? `${shop.name} is printing your document.` : `${shop.name} is preparing your order.`}
            </p>
          )}
          <PickupCode code={o.pickupCode} where={where} />
          <PaymentBox order={o} />
        </div>
      )}

      {o.status === "completed" && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="flex items-center gap-2 text-sm text-muted">
            <Chip tone="ok">Paid ({o.payment.method === "cash" ? "cash" : "DuitNow"})</Chip>
            Completed {ago(o.history[o.history.length - 1].at, now)}
          </p>
          <div className="flex flex-wrap gap-2">
            <RateButton kind="order" id={o.id} targetName={shop.name} />
            {o.print ? (
              <button
                className="btn-primary"
                onClick={() => {
                  printAgain(o.id);
                  router.push(`/food/shops/${shop.id}`);
                }}
              >
                Print again
              </button>
            ) : (
              <button
                className="btn-primary"
                disabled={!shopStatus(s, shop).canOrder}
                onClick={() => {
                  reorder(o.id);
                  router.push(`/food/shops/${shop.id}?cart=1`);
                }}
              >
                Order again
              </button>
            )}
          </div>
        </div>
      )}

      {o.status === "declined" && (
        <p className="mt-5 rounded-xl bg-bad-bg px-4 py-3 text-sm text-bad">
          {shop.name} declined this request{o.declineReason ? `: “${o.declineReason}”` : "."} You weren&apos;t charged.
        </p>
      )}
      {o.status === "cancelled" && <p className="mt-5 text-sm text-muted">You cancelled this request before it was accepted.</p>}

      <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)} labelledBy={`cancel-${o.id}`}>
        <div className="p-6 pt-8">
          <h2 id={`cancel-${o.id}`} className="text-lg font-semibold">
            Cancel #{o.id}?
          </h2>
          <p className="mt-2 text-sm text-muted">{shop.name} hasn&apos;t accepted yet, so you can cancel for free.</p>
          <div className="mt-6 flex gap-2">
            <button className="btn-white flex-1" onClick={() => setConfirmCancel(false)}>
              Keep it
            </button>
            <button
              className="btn-danger flex-1"
              onClick={() => {
                cancelOrder(o.id);
                setConfirmCancel(false);
                toast(`Request #${o.id} cancelled`, "info");
              }}
            >
              Cancel request
            </button>
          </div>
        </div>
      </Modal>
    </article>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}

function PaymentBox({ order: o }: { order: FoodOrder }) {
  const s = useDemo();
  const shop = shopById(s, o.shopId)!;
  const owner = userById(s, shop.ownerId);
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const paid = o.payment.status === "paid";

  return (
    <div className="rounded-2xl bg-page p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">
          Pay {owner?.name ?? "the seller"} {money(o.total)}
        </p>
        <div className="flex items-center gap-2">
          {paid ? (
            <Chip tone="ok">Paid</Chip>
          ) : (
            <div className="flex rounded-xl bg-white p-1 text-xs font-semibold" role="radiogroup" aria-label="Payment method">
              {(["duitnow", "cash"] as const).map((m) => (
                <button
                  key={m}
                  role="radio"
                  aria-checked={o.payment.method === m}
                  onClick={() => setOrderPayment(o.id, m)}
                  className={`rounded-lg px-3 py-1.5 ${o.payment.method === m ? "bg-brand text-white" : "text-ink-2"}`}
                >
                  {m === "duitnow" ? "DuitNow QR" : "Cash"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {o.payment.method === "duitnow" ? (
        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex flex-col items-center gap-1.5 self-start rounded-2xl border border-line bg-white p-3">
            <DemoQR seed={o.id + shop.id} />
            <span className="text-[10px] font-semibold tracking-wide text-[#A16207] uppercase">Sample QR · not a real DuitNow code</span>
          </div>
          <div className="flex-1 text-sm">
            <p className="text-ink-2">
              Scan with your banking app to pay <b>{shop.name}</b>, then upload the receipt so the seller can check it.
            </p>
            <p className="mt-1 text-xs text-muted">No real payment happens in this prototype.</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                setBusy(true);
                try {
                  attachReceipt(o.id, await readReceipt(f));
                  toast("Receipt uploaded. The seller will confirm payment.");
                } catch (err) {
                  toast((err as Error).message, "bad");
                } finally {
                  setBusy(false);
                }
              }}
            />
            {o.payment.receiptThumb ? (
              <div className="mt-4 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                <img src={o.payment.receiptThumb} alt="Your uploaded receipt" className="h-20 w-16 rounded-lg border border-line object-cover" />
                <div>
                  <p className="text-sm font-semibold text-ok">Receipt uploaded</p>
                  <p className="text-xs text-muted">{paid ? "Seller confirmed payment." : "Waiting for the seller to confirm."}</p>
                  {!paid && (
                    <div className="mt-1 flex gap-3 text-xs font-semibold">
                      <button className="text-brand" onClick={() => fileRef.current?.click()}>
                        Replace
                      </button>
                      <button className="text-bad" onClick={() => attachReceipt(o.id, undefined)}>
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              !paid && (
                <button className="btn-white mt-4" onClick={() => fileRef.current?.click()} disabled={busy}>
                  <Icon name="upload" size={16} /> {busy ? "Uploading…" : "Upload receipt"}
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        <p className="mt-3 flex items-center gap-2 text-sm text-ink-2">
          <Icon name="cash" size={18} className="text-muted" />
          Pay {money(o.total)} in cash {o.method === "cod" ? `when it arrives at Blok ${o.codBlock}` : `at ${shop.pickupPoint}`}. Exact change helps!
        </p>
      )}
    </div>
  );
}
