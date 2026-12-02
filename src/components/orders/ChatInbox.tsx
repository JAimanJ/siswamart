"use client";

import { useState } from "react";
import type { DemoState } from "@/data/types";
import { useDemo } from "@/lib/store";
import type { ChatSide } from "@/lib/chat-actions";
import { chatParties, threadOf } from "@/lib/chat-actions";
import { nowOf, userById } from "@/lib/derive";
import { ago } from "@/lib/time";
import { Avatar, EmptyState } from "@/components/ui/bits";
import { ChatSheet, type ChatTarget } from "./OrderChat";

type Thread = {
  key: string;
  target: ChatTarget;
  side: ChatSide;
  kind: "order" | "booking";
  id: string;
  otherName: string;
  otherColor: string;
  subject: string;
  last: { text: string; at: string; mine: boolean };
  unread: number;
};

/** Every food-order and rental chat the user is part of (as buyer, seller, renter or lender) that has messages. */
export function myThreads(s: DemoState): Thread[] {
  const meId = s.session!.userId;
  const out: Thread[] = [];
  const add = (target: ChatTarget, kind: "order" | "booking", id: string, subject: string) => {
    const p = chatParties(s, { kind, id });
    if (!p || (p.customerId !== meId && p.ownerId !== meId)) return;
    const thread = threadOf(s, { kind, id }).sort((a, b) => a.at.localeCompare(b.at));
    const last = thread.at(-1);
    if (!last) return;
    const side: ChatSide = p.customerId === meId ? "customer" : "owner";
    const customer = userById(s, p.customerId);
    const owner = userById(s, p.ownerId);
    out.push({
      key: `${kind}-${id}`,
      target,
      side,
      kind,
      id,
      otherName: side === "customer" ? p.ownerName : (customer?.name ?? "Customer"),
      otherColor: (side === "customer" ? owner : customer)?.avatarColor ?? "#6C5CE7",
      subject,
      last: { text: last.proposal ? "Suggested a new pickup time" : last.text, at: last.at, mine: last.fromId === meId },
      unread: thread.filter((m) => m.fromId !== meId && !m.read).length,
    });
  };
  for (const o of s.orders) add({ order: o }, "order", o.id, `Food order #${o.id}`);
  for (const b of s.bookings) add({ booking: b }, "booking", b.id, `Rental #${b.id} · ${s.items.find((i) => i.id === b.itemId)?.title ?? "Removed listing"}`);
  return out.sort((a, b) => b.last.at.localeCompare(a.last.at));
}

/** Chats inbox (Seller Mode → Chats, Closet → Chats). Tap a row to open that chat. */
export function ChatInbox({ initial = "all" }: { initial?: "all" | "order" | "booking" }) {
  const s = useDemo();
  const [filter, setFilter] = useState(initial);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const all = myThreads(s);
  const list = all.filter((t) => filter === "all" || t.kind === filter);
  const open = all.find((t) => t.key === openKey);
  const now = nowOf(s);
  const unreadTotal = all.reduce((n, t) => n + t.unread, 0);

  return (
    <div className="container-x mt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight md:text-[30px]">Chats</h1>
          <p className="text-sm text-muted">
            Your food order and rental chats{unreadTotal ? ` · ${unreadTotal} unread` : ""}.
          </p>
        </div>
        <div className="flex gap-2" role="tablist">
          {(
            [
              ["all", "All"],
              ["order", "Food orders"],
              ["booking", "Rentals"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              role="tab"
              aria-selected={filter === k}
              onClick={() => setFilter(k)}
              className={`rounded-full px-4 py-2 text-sm font-medium ${filter === k ? "bg-seller text-white" : "bg-white text-ink-2 shadow-sm"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="card mt-5 overflow-hidden">
        {list.length ? (
          <ul className="divide-y divide-line">
            {list.map((t) => (
              <li key={t.key}>
                <button
                  onClick={() => setOpenKey(t.key)}
                  data-thread={t.id}
                  aria-label={`Chat with ${t.otherName} about #${t.id}${t.unread ? `, ${t.unread} unread` : ""}`}
                  className={`flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-page md:px-5 ${t.unread ? "bg-seller-50/60" : ""}`}
                >
                  <Avatar name={t.otherName} color={t.otherColor} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate ${t.unread ? "font-bold" : "font-semibold"}`}>{t.otherName}</span>
                      <span className="shrink-0 text-[11px] text-muted">{ago(t.last.at, now)}</span>
                    </span>
                    <span className="block truncate text-xs text-muted">{t.subject}</span>
                    <span className="mt-0.5 flex items-center gap-2">
                      <span className={`min-w-0 flex-1 truncate text-sm ${t.unread ? "font-medium text-ink" : "text-ink-2"}`}>
                        {t.last.mine ? "You: " : ""}
                        {t.last.text}
                      </span>
                      {t.unread > 0 && (
                        <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-bad px-1 text-[11px] leading-none font-bold text-white">{t.unread}</span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-6">
            <EmptyState emoji="memo" title="No chats yet" body="Open a chat from any order or booking card. Every conversation shows up here." />
          </div>
        )}
      </div>
      {open && <ChatSheet target={open.target} side={open.side} open onClose={() => setOpenKey(null)} />}
    </div>
  );
}
