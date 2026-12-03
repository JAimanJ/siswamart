"use client";

import { Suspense, useState } from "react";
import type { FoodOrder } from "@/data/types";
import { useDemo } from "@/lib/store";
import { acceptOrder, completeOrder, declineOrder, markReady, myShopOf, setOrderPaid, startPreparing } from "@/lib/seller-actions";
import { money, nowOf, orderTime, pendingProposal, userById } from "@/lib/derive";
import { ago, fmtRange } from "@/lib/time";
import { ChatButton, SuggestTimeModal } from "@/components/orders/OrderChat";
import { Chip } from "@/components/ui/bits";
import { Icon } from "@/components/ui/Icon";
import { Modal, toast } from "@/components/ui/overlay";
import { PrintJobBox } from "@/components/print/Print";
import { isPrintShop } from "@/lib/print";

const COLUMNS: { key: string; title: string; match: (o: FoodOrder) => boolean; empty: string }[] = [
  { key: "new", title: "New Requests", match: (o) => o.status === "requested", empty: "No orders here" },
  { key: "accepted", title: "Accepted", match: (o) => o.status === "accepted" || o.status === "preparing", empty: "No orders here" },
  { key: "ready", title: "Ready for Pickup", match: (o) => o.status === "ready", empty: "No orders here" },
  { key: "done", title: "Completed", match: (o) => o.status === "completed", empty: "No orders here" },
];

export default function SellerOrdersRoute() {
  // Suspense: order cards read ?chat=<orderId> to open that order's chat from a notification.
  return (
    <Suspense>
      <SellerOrders />
    </Suspense>
  );
}

function SellerOrders() {
  const s = useDemo();
  const shop = myShopOf(s)!;
  const [showClosed, setShowClosed] = useState(false);
  const orders = s.orders
    .filter((o) => o.shopId === shop.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const closed = orders.filter((o) => o.status === "declined" || o.status === "cancelled");
  const printing = isPrintShop(shop);
  const unpaid = orders.filter((o) => ["accepted", "preparing", "ready"].includes(o.status) && o.payment.status === "unpaid");
  const unpaidTotal = unpaid.reduce((t, o) => t + o.total, 0);

  return (
    <div className="container-x mt-6">
      <p className="eyebrow text-seller">Orders</p>
      <h1 className="mt-1 text-[26px] leading-tight font-semibold tracking-tight md:text-[34px]">Order requests · {shop.name}</h1>
      <p className="mt-1 text-sm text-muted">
        {printing ? "Accept, print and complete. Buyers are notified at every step." : "Accept, prepare and complete. Buyers are notified at every step."}
      </p>
      {printing && unpaid.length > 0 && (
        <p className="mt-1 text-xs font-semibold text-bad">
          {money(unpaidTotal)} still unpaid from {unpaid.length} order{unpaid.length === 1 ? "" : "s"}. Tick Paid once you receive the money.
        </p>
      )}

      <div className="scroll-x mt-6 -mx-4 items-start px-4 md:mx-0 md:px-0">
        {COLUMNS.map((c) => {
          const list = orders.filter(c.match);
          return (
            <section key={c.key} className="w-[290px] flex-none rounded-[20px] border border-seller-100 bg-white/60 p-3 md:w-[300px]" aria-label={c.title}>
              <header className="flex items-center justify-between px-2 pt-1 pb-3">
                <h2 className="font-semibold">{c.title}</h2>
                <span className="min-w-7 rounded-full bg-seller-100 px-2 py-0.5 text-center text-xs font-bold text-seller">{list.length}</span>
              </header>
              <div className="space-y-3">
                {list.length ? (
                  list.map((o) => <SellerOrderCard key={o.id} order={o} />)
                ) : (
                  <p className="py-8 text-center text-sm text-muted">{c.empty}</p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-6">
        <button className="text-sm font-semibold text-seller" onClick={() => setShowClosed((v) => !v)}>
          {showClosed ? "Hide" : "Show"} declined & cancelled ({closed.length})
        </button>
        {showClosed && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {closed.length ? closed.map((o) => <SellerOrderCard key={o.id} order={o} />) : <p className="text-sm text-muted">None yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function SellerOrderCard({ order: o }: { order: FoodOrder }) {
  const s = useDemo();
  const now = nowOf(s);
  const buyer = userById(s, o.buyerId);
  const [decline, setDecline] = useState(false);
  const [suggest, setSuggest] = useState(false);
  const [receipt, setReceipt] = useState(false);
  const proposal = pendingProposal(s, o.id)?.proposal;
  const [code, setCode] = useState("");
  const [paidNow, setPaidNow] = useState(o.payment.status === "paid" || o.payment.method === "cash" || !!o.payment.receiptThumb);
  const [error, setError] = useState("");
  const paid = o.payment.status === "paid";

  return (
    <article className="anim-pop rounded-2xl border border-line bg-white p-4 shadow-[0_2px_8px_rgb(30_30_45/0.04)]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {buyer?.name ?? "Buyer"} · Blok {buyer?.block}
          </p>
          <p className="text-xs text-muted">
            #{o.id} · {ago(o.createdAt, now)}
          </p>
        </div>
        {o.status === "preparing" && <Chip tone="warn">{o.print ? "Printing" : "Preparing"}</Chip>}
        {o.status === "declined" && <Chip tone="bad">Declined</Chip>}
        {o.status === "cancelled" && <Chip tone="muted">Cancelled</Chip>}
      </div>
      {o.print?.groupId && o.status === "requested" && (
        <p className="mt-2">
          <Chip tone="gold">Quick Print · first shop to accept gets it</Chip>
        </p>
      )}
      <ul className="mt-3 space-y-0.5 text-sm">
        {o.lines.map((l, i) => (
          <li key={i}>
            {l.qty}× {l.name}
            {l.addOnNames.length > 0 && <span className="text-muted"> (+{l.addOnNames.join(", +")})</span>}
          </li>
        ))}
      </ul>
      {o.print && <PrintJobBox job={o.print} className="mt-2" />}
      {o.note && <p className="mt-1.5 rounded-lg bg-page px-2.5 py-1.5 text-xs text-ink-2">“{o.note}”</p>}
      <p className="mt-2 text-xs text-muted">
        {o.method === "cod" ? `COD to Blok ${o.codBlock}` : "Pickup"} · {orderTime(o)}
      </p>
      {proposal && (
        <p className="mt-1.5">
          <Chip tone="gold">Suggested {fmtRange(proposal.start, proposal.end)} · waiting</Chip>
        </p>
      )}
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[15px] font-bold">{money(o.total)}</span>
        {paid ? (
          <Chip tone="ok">Paid ({o.payment.method === "cash" ? "cash" : "DuitNow"})</Chip>
        ) : o.payment.receiptThumb ? (
          <button className="pill bg-warn-bg text-warn" onClick={() => setReceipt(true)}>
            <Icon name="eye" size={13} /> Receipt to check
          </button>
        ) : (
          <Chip tone="muted">Unpaid · {o.payment.method === "cash" ? "cash" : "DuitNow"}</Chip>
        )}
      </div>

      {/* Print jobs: tick how the buyer paid before handing it over (Paid · QR / Paid · Cash). */}
      {o.print && !paid && (o.status === "accepted" || o.status === "preparing" || o.status === "ready") && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button className="pill bg-ok-bg text-ok hover:brightness-95" onClick={() => (setOrderPaid(o.id, true, "duitnow"), toast(`#${o.id} marked paid by DuitNow QR`))}>
            Paid · QR
          </button>
          <button className="pill bg-ok-bg text-ok hover:brightness-95" onClick={() => (setOrderPaid(o.id, true, "cash"), toast(`#${o.id} marked paid in cash`))}>
            Paid · Cash
          </button>
        </div>
      )}

      {/* Actions */}
      {o.status === "requested" && (
        <>
          {error && <p className="mt-3 rounded-lg bg-bad-bg px-2.5 py-1.5 text-xs text-bad">{error}</p>}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="btn-white col-span-2 py-2" onClick={() => setSuggest(true)}>
              <Icon name="clock" size={15} /> Suggest another time
            </button>
            <button className="btn-danger py-2" onClick={() => setDecline(true)}>
              Decline
            </button>
            <button
              className="btn-seller py-2"
              onClick={() => {
                const err = acceptOrder(o.id);
                if (err) {
                  setError(err);
                  toast(err, "bad");
                } else toast(`Accepted #${o.id}. ${buyer?.name ?? "The buyer"} got the pickup code.`);
              }}
            >
              Accept
            </button>
          </div>
        </>
      )}
      {o.status === "accepted" && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button className="btn-white py-2" onClick={() => startPreparing(o.id)}>
            {o.print ? "Start printing" : "Start preparing"}
          </button>
          <button className="btn-seller py-2" onClick={() => (markReady(o.id), toast(`#${o.id} marked ready`))}>
            Mark ready
          </button>
        </div>
      )}
      {o.status === "preparing" && (
        <button className="btn-seller mt-3 w-full py-2" onClick={() => (markReady(o.id), toast(`#${o.id} marked ready`))}>
          Mark ready
        </button>
      )}
      {o.status === "ready" && (
        <form
          className="mt-3 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            const err = completeOrder(o.id, code, paidNow);
            if (err) setError(err);
            else toast(`#${o.id} completed`);
          }}
        >
          <label htmlFor={`code-${o.id}`} className="block text-xs font-semibold">
            Buyer&apos;s pickup code
          </label>
          <div className="flex gap-2">
            <input
              id={`code-${o.id}`}
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              value={code}
              onChange={(e) => {
                setError("");
                setCode(e.target.value.replace(/\D/g, ""));
              }}
              className="input py-2 text-center text-lg font-bold tracking-[0.4em]"
            />
            <button className="btn-seller px-4 py-2" disabled={code.length !== 4}>
              Complete
            </button>
          </div>
          {!paid && (
            <label className="flex items-center gap-2 text-xs text-ink-2">
              <input type="checkbox" checked={paidNow} onChange={(e) => setPaidNow(e.target.checked)} className="size-4 accent-[#E8457E]" />
              Payment received ({o.payment.method === "cash" ? "cash" : "DuitNow"})
            </label>
          )}
          {error && <p className="rounded-lg bg-bad-bg px-2.5 py-1.5 text-xs text-bad">{error}</p>}
        </form>
      )}
      {o.status === "completed" && (
        <div className="mt-2 text-xs">
          {paid ? (
            <button className="text-muted underline" onClick={() => setOrderPaid(o.id, false)}>
              Undo paid
            </button>
          ) : (
            <button className="font-semibold text-seller" onClick={() => setOrderPaid(o.id, true)}>
              Mark as paid
            </button>
          )}
        </div>
      )}
      {o.status === "declined" && o.declineReason && <p className="mt-2 text-xs text-muted">Reason: {o.declineReason}</p>}
      <div className="mt-2">
        <ChatButton order={o} side="owner" className="inline-flex items-center gap-1.5 py-1 text-xs font-semibold text-seller hover:underline" />
      </div>

      <SuggestTimeModal order={o} open={suggest} onClose={() => setSuggest(false)} />
      <DeclineModal open={decline} onClose={() => setDecline(false)} order={o} />
      <Modal open={receipt} onClose={() => setReceipt(false)} labelledBy={`rc-${o.id}`}>
        <div className="p-6 pt-8">
          <h2 id={`rc-${o.id}`} className="text-lg font-semibold">
            Receipt for #{o.id}
          </h2>
          <p className="mt-1 text-sm text-muted">Check the amount ({money(o.total)}) in your banking app before confirming.</p>
          {o.payment.receiptThumb && (
            // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
            <img src={o.payment.receiptThumb} alt="Buyer's uploaded receipt" className="mx-auto mt-4 max-h-[50dvh] rounded-xl border border-line" />
          )}
          <button
            className="btn-seller mt-5 w-full"
            onClick={() => {
              setOrderPaid(o.id, true);
              setReceipt(false);
              toast("Payment confirmed");
            }}
          >
            Confirm payment received
          </button>
        </div>
      </Modal>
    </article>
  );
}

const REASONS = ["Sold out tonight", "Too busy right now", "Closing soon", "Can't deliver to that block"];

function DeclineModal({ open, onClose, order }: { open: boolean; onClose: () => void; order: FoodOrder }) {
  const [reason, setReason] = useState(REASONS[0]);
  return (
    <Modal open={open} onClose={onClose} labelledBy={`dec-${order.id}`}>
      <div className="p-6 pt-8">
        <h2 id={`dec-${order.id}`} className="text-lg font-semibold">
          Decline #{order.id}?
        </h2>
        <p className="mt-1 text-sm text-muted">The buyer sees your reason. They haven&apos;t paid, so nothing to refund.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`rounded-full px-3.5 py-2 text-sm ${reason === r ? "bg-seller text-white" : "border border-line bg-white"}`}
            >
              {r}
            </button>
          ))}
        </div>
        <input className="input mt-3" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={80} aria-label="Reason" />
        <div className="mt-5 flex gap-2">
          <button className="btn-white flex-1" onClick={onClose}>
            Keep it
          </button>
          <button
            className="btn-danger flex-1"
            onClick={() => {
              declineOrder(order.id, reason);
              onClose();
              toast(`Declined #${order.id}`, "info");
            }}
          >
            Decline
          </button>
        </div>
      </div>
    </Modal>
  );
}
