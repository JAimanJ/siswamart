"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { FoodOrder, OrderMessage } from "@/data/types";
import { useDemo } from "@/lib/store";
import { answerProposal, canSuggestTime, chatOpen, markChatRead, sendMessage, suggestTime } from "@/lib/chat-actions";
import { nowOf, orderTime, shopById, slotOptions, userById } from "@/lib/derive";
import { ago, fmtRange } from "@/lib/time";
import { Chip } from "@/components/ui/bits";
import { Icon } from "@/components/ui/Icon";
import { Modal, Sheet, toast } from "@/components/ui/overlay";
import { SlotChoice } from "@/components/food/OrderPanel";
import { ORDER_STATUS } from "./bits";

type Side = "buyer" | "seller";

/** "Chat" button on an order card (both sides), with an unread badge. Opens by itself for /…?chat=<orderId>. */
export function ChatButton({ order, side, className = "btn-white" }: { order: FoodOrder; side: Side; className?: string }) {
  const s = useDemo();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const linked = params.get("chat") === order.id;
  const meId = s.session?.userId;
  const thread = s.messages.filter((m) => m.orderId === order.id);
  const unread = thread.filter((m) => m.fromId !== meId && !m.read).length;
  const shop = shopById(s, order.shopId);
  const otherName = side === "buyer" ? shop?.name : userById(s, order.buyerId)?.name;
  if (!chatOpen(order) && !thread.length) return null;

  const close = () => {
    setOpen(false);
    if (linked) router.replace(pathname);
  };

  return (
    <>
      <button
        className={`${className} relative`}
        onClick={() => setOpen(true)}
        aria-label={`Chat with ${otherName ?? (side === "buyer" ? "seller" : "buyer")} about #${order.id}${unread ? `, ${unread} new` : ""}`}
      >
        <Icon name="chat" size={15} />
        {side === "buyer" ? (
          <>
            <span className="sm:hidden">Chat</span>
            <span className="hidden sm:inline">Chat with seller</span>
          </>
        ) : (
          "Chat with buyer"
        )}
        {unread > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-bad px-1 text-[11px] leading-none font-bold text-white">{unread}</span>
        )}
      </button>
      <ChatSheet order={order} side={side} open={open || linked} onClose={close} />
    </>
  );
}

function ChatSheet({ order: o, side, open, onClose }: { order: FoodOrder; side: Side; open: boolean; onClose: () => void }) {
  const s = useDemo();
  const shop = shopById(s, o.shopId)!;
  const buyer = userById(s, o.buyerId);
  const meId = s.session!.userId;
  const thread = s.messages.filter((m) => m.orderId === o.id);
  const unread = thread.filter((m) => m.fromId !== meId && !m.read).length;
  const [text, setText] = useState("");
  const [suggest, setSuggest] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const writable = chatOpen(o);
  const other = side === "buyer" ? shop.name : (buyer?.name ?? "the buyer");

  useEffect(() => {
    if (open && unread > 0) markChatRead(o.id);
  }, [open, unread, o.id]);
  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [open, thread.length]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const err = sendMessage(o.id, text);
    if (err) toast(err, "bad");
    else setText("");
  };

  return (
    <Sheet open={open} onClose={onClose} labelledBy={`chat-${o.id}`}>
      <div className="flex items-start justify-between gap-3 border-b border-line px-5 pt-5 pb-4 md:px-6">
        <div className="min-w-0">
          <p className={`eyebrow ${side === "seller" ? "text-seller" : ""}`}>Order chat · #{o.id}</p>
          <h2 id={`chat-${o.id}`} className="mt-1 truncate text-lg font-semibold">
            {side === "buyer" ? shop.name : `${buyer?.name ?? "Buyer"} · Blok ${buyer?.block ?? ""}`}
          </h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
            <Chip tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Chip>
            {o.method === "cod" ? `COD to Blok ${o.codBlock}` : "Pickup"} · <b className="text-ink">{orderTime(o)}</b>
          </p>
        </div>
        <button onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-xl border border-line text-ink-2 hover:bg-page" aria-label="Close chat">
          <Icon name="x" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-page/60 px-4 py-4 md:px-6" aria-live="polite">
        <p className="mx-auto max-w-sm rounded-xl bg-white px-3 py-2 text-center text-xs text-muted shadow-sm">
          Messages about this order only, e.g. agreeing on a different pickup time. Demo: switch account to reply as {other}.
        </p>
        {thread.map((m) => (
          <Bubble key={m.id} m={m} order={o} side={side} mine={m.fromId === meId} />
        ))}
        {!thread.length && <p className="pt-6 text-center text-sm text-muted">No messages yet. Say hi to {other}.</p>}
        <div ref={endRef} />
      </div>

      <div className="border-t border-line px-4 pt-3 pb-5 md:px-6">
        {writable ? (
          <>
            {side === "seller" && canSuggestTime(o) && (
              <button type="button" className="btn-white mb-2 w-full py-2 text-[13px]" onClick={() => setSuggest(true)}>
                <Icon name="clock" size={15} /> Suggest another time
              </button>
            )}
            <form className="flex gap-2" onSubmit={send}>
              <label htmlFor={`msg-${o.id}`} className="sr-only">
                Message to {other}
              </label>
              <input
                id={`msg-${o.id}`}
                className="input py-2.5"
                maxLength={300}
                autoComplete="off"
                placeholder={`Message ${other}…`}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button className={side === "seller" ? "btn-seller px-4" : "btn-primary px-4"} disabled={!text.trim()}>
                Send
              </button>
            </form>
          </>
        ) : (
          <p className="text-center text-sm text-muted">This order was {o.status}, so the chat is read-only.</p>
        )}
      </div>
      <SuggestTimeModal order={o} open={suggest} onClose={() => setSuggest(false)} />
    </Sheet>
  );
}

function Bubble({ m, order, side, mine }: { m: OrderMessage; order: FoodOrder; side: Side; mine: boolean }) {
  const s = useDemo();
  const author = userById(s, m.fromId);
  const shop = shopById(s, order.shopId);
  const name = m.fromId === shop?.ownerId ? (shop?.name ?? author?.name) : author?.name;
  const mineTone = side === "seller" ? "bg-seller text-white" : "bg-brand text-white";
  return (
    <div className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
      {!mine && <span className="mb-0.5 px-1 text-[11px] font-semibold text-muted">{name}</span>}
      {m.proposal ? (
        <Proposal m={m} order={order} side={side} mine={mine} />
      ) : (
        <p className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap ${mine ? `${mineTone} rounded-br-md` : "rounded-bl-md bg-white text-ink shadow-sm"}`}>{m.text}</p>
      )}
      <span className="mt-0.5 px-1 text-[10px] text-faint">{ago(m.at, nowOf(s))}</span>
    </div>
  );
}

function Proposal({ m, order, side, mine }: { m: OrderMessage; order: FoodOrder; side: Side; mine: boolean }) {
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
          side === "buyer" ? (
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
