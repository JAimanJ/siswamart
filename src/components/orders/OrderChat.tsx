"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Booking, FoodOrder, OrderMessage } from "@/data/types";
import { useDemo } from "@/lib/store";
import type { ChatRef, ChatSide } from "@/lib/chat-actions";
import { answerProposal, canSuggestTime, chatParties, markChatRead, sendMessage, suggestTime, threadOf } from "@/lib/chat-actions";
import { nowOf, orderTime, shopById, slotOptions, userById } from "@/lib/derive";
import { BOOKING_STATUS } from "@/lib/fashion";
import { ago, fmtDay, fmtRange } from "@/lib/time";
import { Chip } from "@/components/ui/bits";
import { Icon } from "@/components/ui/Icon";
import { Modal, Sheet, toast } from "@/components/ui/overlay";
import { SlotChoice } from "@/components/food/OrderPanel";
import { ORDER_STATUS } from "./bits";

type Target = { order: FoodOrder; booking?: never } | { booking: Booking; order?: never };

const refOf = (t: Target): ChatRef => (t.order ? { kind: "order", id: t.order.id } : { kind: "booking", id: t.booking!.id });

/**
 * "Chat" button on a food order card (buyer ↔ seller) or a rental booking card (renter ↔ lender), with an
 * unread badge. Opens by itself when the URL has ?chat=<order or booking id> (links in notifications).
 */
export function ChatButton({ side, className = "btn-white", ...target }: Target & { side: ChatSide; className?: string }) {
  const s = useDemo();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = refOf(target as Target);
  const linked = params.get("chat") === ref.id;
  const meId = s.session?.userId;
  const thread = threadOf(s, ref);
  const unread = thread.filter((m) => m.fromId !== meId && !m.read).length;
  const parties = chatParties(s, ref);
  if (!parties || (!parties.open && !thread.length)) return null;
  const rental = ref.kind === "booking";
  const otherName = side === "customer" ? parties.ownerName : userById(s, parties.customerId)?.name;
  const role = side === "customer" ? (rental ? "lender" : "seller") : rental ? "renter" : "buyer";

  const close = () => {
    setOpen(false);
    if (!linked) return;
    const next = new URLSearchParams(params.toString());
    next.delete("chat");
    router.replace(next.size ? `${pathname}?${next}` : pathname);
  };

  return (
    <>
      <button
        className={`${className} relative`}
        onClick={() => setOpen(true)}
        aria-label={`Chat with ${otherName ?? role} about #${ref.id}${unread ? `, ${unread} new` : ""}`}
      >
        <Icon name="chat" size={15} />
        {side === "customer" && !rental ? (
          <>
            <span className="sm:hidden">Chat</span>
            <span className="hidden sm:inline">Chat with seller</span>
          </>
        ) : (
          `Chat with ${role}`
        )}
        {unread > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-bad px-1 text-[11px] leading-none font-bold text-white">{unread}</span>
        )}
      </button>
      <ChatSheet target={target as Target} side={side} open={open || linked} onClose={close} />
    </>
  );
}

function ChatSheet({ target, side, open, onClose }: { target: Target; side: ChatSide; open: boolean; onClose: () => void }) {
  const s = useDemo();
  const ref = refOf(target);
  const parties = chatParties(s, ref)!;
  const meId = s.session!.userId;
  const thread = threadOf(s, ref);
  const unread = thread.filter((m) => m.fromId !== meId && !m.read).length;
  const [text, setText] = useState("");
  const [suggest, setSuggest] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const customer = userById(s, parties.customerId);
  const owner = userById(s, parties.ownerId);
  const other = side === "customer" ? parties.ownerName : (customer?.name ?? "them");
  const o = target.order;
  const b = target.booking;
  const item = b && s.items.find((i) => i.id === b.itemId);
  const status = o ? ORDER_STATUS[o.status] : BOOKING_STATUS[b!.status];
  const ownerAccent = side === "owner";
  const { kind, id } = ref;

  useEffect(() => {
    if (open && unread > 0) markChatRead({ kind, id });
  }, [open, unread, kind, id]);
  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [open, thread.length]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const err = sendMessage(ref, text);
    if (err) toast(err, "bad");
    else setText("");
  };

  return (
    <Sheet open={open} onClose={onClose} labelledBy={`chat-${id}`}>
      <div className="flex items-start justify-between gap-3 border-b border-line px-5 pt-5 pb-4 md:px-6">
        <div className="min-w-0">
          <p className={`eyebrow ${ownerAccent ? "text-seller" : ""}`}>
            {o ? "Order chat" : "Rental chat"} · #{id}
          </p>
          <h2 id={`chat-${id}`} className="mt-1 truncate text-lg font-semibold">
            {side === "customer" ? parties.ownerName : o ? `${customer?.name ?? "Buyer"} · Blok ${customer?.block ?? ""}` : (customer?.name ?? "Renter")}
          </h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <Chip tone={status.tone}>{status.label}</Chip>
            {o ? (
              <span>
                {o.method === "cod" ? `COD to Blok ${o.codBlock}` : "Pickup"} · <b className="text-ink">{orderTime(o)}</b>
              </span>
            ) : (
              <span>
                {item?.title ?? "Rental"} ·{" "}
                <b className="text-ink">
                  {fmtDay(b!.start)} → {fmtDay(b!.end)}
                </b>
              </span>
            )}
          </p>
        </div>
        <button onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-xl border border-line text-ink-2 hover:bg-page" aria-label="Close chat">
          <Icon name="x" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-page/60 px-4 py-4 md:px-6" aria-live="polite">
        <p className="mx-auto max-w-sm rounded-xl bg-white px-3 py-2 text-center text-xs text-muted shadow-sm">
          {o ? "Messages about this order only, e.g. agreeing on a different pickup time." : "Messages about this rental only, e.g. pickup or return times."} Demo: switch
          account to reply as {side === "customer" ? (owner?.name ?? other) : other}.
        </p>
        {thread.map((m) => (
          <Bubble key={m.id} m={m} target={target} side={side} mine={m.fromId === meId} />
        ))}
        {!thread.length && <p className="pt-6 text-center text-sm text-muted">No messages yet. Say hi to {other}.</p>}
        <div ref={endRef} />
      </div>

      <div className="border-t border-line px-4 pt-3 pb-5 md:px-6">
        {parties.open ? (
          <>
            {o && side === "owner" && canSuggestTime(o) && (
              <button type="button" className="btn-white mb-2 w-full py-2 text-[13px]" onClick={() => setSuggest(true)}>
                <Icon name="clock" size={15} /> Suggest another time
              </button>
            )}
            <form className="flex gap-2" onSubmit={send}>
              <label htmlFor={`msg-${id}`} className="sr-only">
                Message to {other}
              </label>
              <input
                id={`msg-${id}`}
                className="input py-2.5"
                maxLength={300}
                autoComplete="off"
                placeholder={`Message ${other}…`}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button className={ownerAccent ? "btn-seller px-4" : "btn-primary px-4"} disabled={!text.trim()}>
                Send
              </button>
            </form>
          </>
        ) : (
          <p className="text-center text-sm text-muted">
            This {o ? "order" : "booking"} was {parties.status}, so the chat is read-only.
          </p>
        )}
      </div>
      {o && <SuggestTimeModal order={o} open={suggest} onClose={() => setSuggest(false)} />}
    </Sheet>
  );
}

function Bubble({ m, target, side, mine }: { m: OrderMessage; target: Target; side: ChatSide; mine: boolean }) {
  const s = useDemo();
  const author = userById(s, m.fromId);
  const shop = target.order && shopById(s, target.order.shopId);
  // Food chats show the shop's name for the seller; rental chats show people's names.
  const name = shop && m.fromId === shop.ownerId ? shop.name : author?.name;
  const mineTone = side === "owner" ? "bg-seller text-white" : "bg-brand text-white";
  return (
    <div className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
      {!mine && <span className="mb-0.5 px-1 text-[11px] font-semibold text-muted">{name}</span>}
      {m.proposal && target.order ? (
        <Proposal m={m} order={target.order} side={side} mine={mine} />
      ) : (
        <p className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap ${mine ? `${mineTone} rounded-br-md` : "rounded-bl-md bg-white text-ink shadow-sm"}`}>{m.text}</p>
      )}
      <span className="mt-0.5 px-1 text-[10px] text-faint">{ago(m.at, nowOf(s))}</span>
    </div>
  );
}

function Proposal({ m, order, side, mine }: { m: OrderMessage; order: FoodOrder; side: ChatSide; mine: boolean }) {
  const s = useDemo();
  const p = m.proposal!;
  const buyer = userById(s, order.buyerId);
  const label = fmtRange(p.start, p.end);
  return (
    <div className={`w-full max-w-[85%] rounded-2xl border bg-white p-3.5 text-sm shadow-sm ${mine ? "rounded-br-md" : "rounded-bl-md"} ${p.status === "pending" ? "border-[#E9C46A]" : "border-line"}`}>
      <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#A16207] uppercase">
        <Icon name="clock" size={13} /> New pickup time suggested
      </p>
      <p className="mt-1 text-[17px] font-semibold">{label}</p>
      <p className="text-xs text-muted">instead of {p.was}</p>
      {m.text && <p className="mt-2 text-ink-2">{m.text}</p>}
      <div className="mt-3">
        {p.status === "pending" ? (
          side === "customer" ? (
            <ProposalAnswer messageId={m.id} label={label} />
          ) : (
            <Chip tone="gold">Waiting for {buyer?.name ?? "the buyer"}</Chip>
          )
        ) : p.status === "accepted" ? (
          <Chip tone="ok">Accepted · order time changed</Chip>
        ) : p.status === "declined" ? (
          <Chip tone="muted">Kept the original time</Chip>
        ) : (
          <Chip tone="muted">Replaced by a newer suggestion</Chip>
        )}
      </div>
    </div>
  );
}

/** Accept / Keep my time, used in the chat and on the buyer's order card. */
export function ProposalAnswer({ messageId, label }: { messageId: string; label: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        className="btn-primary py-2"
        onClick={() => {
          const err = answerProposal(messageId, true);
          toast(err ?? `Pickup time changed to ${label}`, err ? "bad" : "ok");
        }}
      >
        Accept {label}
      </button>
      <button
        className="btn-white py-2"
        onClick={() => {
          const err = answerProposal(messageId, false);
          toast(err ?? "Kept your original time", err ? "bad" : "info");
        }}
      >
        Keep my time
      </button>
    </div>
  );
}

/** Seller picks one of their free slots to propose; it's posted into the order chat. */
export function SuggestTimeModal({ order: o, open, onClose }: { order: FoodOrder; open: boolean; onClose: () => void }) {
  const s = useDemo();
  const shop = shopById(s, o.shopId)!;
  const buyer = userById(s, o.buyerId);
  const options = slotOptions(s, shop, nowOf(s), o.id).filter((x) => x.state !== "passed" && x.start !== o.preferredTime);
  const [pick, setPick] = useState("");
  const [note, setNote] = useState("");
  const chosen = options.find((x) => x.start === pick && x.state === "open");

  const close = () => {
    setPick("");
    setNote("");
    onClose();
  };

  return (
    <Modal open={open} onClose={close} labelledBy={`sg-${o.id}`}>
      <div className="p-6 pt-8">
        <h2 id={`sg-${o.id}`} className="pr-8 text-lg font-semibold">
          Suggest another time for #{o.id}
        </h2>
        <p className="mt-1 text-sm text-muted">
          Now: <b className="text-ink">{orderTime(o)}</b>. {buyer?.name ?? "The buyer"} gets it in the order chat, and the order time changes when they accept.
        </p>
        {options.some((x) => x.state === "open") ? (
          <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Suggested time slot">
            {options.map((x) => (
              <SlotChoice key={x.start} slot={x} on={pick === x.start && x.state === "open"} onPick={() => setPick(x.start)} />
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl bg-warn-bg px-3 py-2 text-sm text-warn">No other free slots tonight. Add one in My Shop or send a message instead.</p>
        )}
        <label htmlFor={`sgn-${o.id}`} className="mt-4 block text-sm font-semibold">
          Message <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id={`sgn-${o.id}`}
          className="input mt-2"
          maxLength={200}
          placeholder={chosen ? `Can we do ${chosen.label} instead?` : "e.g. 9:30 is packed tonight, boleh later?"}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="mt-5 flex gap-2">
          <button className="btn-white flex-1" onClick={close}>
            Cancel
          </button>
          <button
            className="btn-seller flex-1"
            disabled={!chosen}
            onClick={() => {
              const err = suggestTime(o.id, pick, note);
              if (err) return toast(err, "bad");
              toast(`Suggested ${chosen!.label}. ${buyer?.name ?? "The buyer"} can accept it in the chat.`);
              close();
            }}
          >
            Send suggestion
          </button>
        </div>
      </div>
    </Modal>
  );
}
