// Printing: price list maths, labels and the browser-side PDF page count. No file is ever stored or uploaded.

import type { DemoState, FoodOrder, PrintDraft, PrintJob, PrintPrices, Shop } from "@/data/types";

// Kept free of other lib imports: the seed uses printLines, and derive.ts imports the seed.
const money = (n: number) => `RM${n.toFixed(2)}`;

export const MAX_PAGES = 500;
export const MAX_COPIES = 50;

export const isPrintShop = (shop: Shop | undefined): shop is Shop & { printPrices: PrintPrices } => !!shop?.printPrices;

export const printShops = (s: DemoState) => s.shops.filter(isPrintShop);

export const EMPTY_DRAFT: PrintDraft = { fileName: "", pages: 0, colour: "bw", sides: "single", copies: 1, binding: false };

export const draftOf = (s: DemoState, userId: string): PrintDraft => ({ ...EMPTY_DRAFT, ...s.printDrafts?.[userId] });

const cents = (n: number) => Math.round(n * 100) / 100;

/** pages × price per page × copies, plus binding per copy. */
export function printCost(prices: PrintPrices, d: Pick<PrintDraft, "pages" | "colour" | "copies" | "binding">) {
  const perPage = d.colour === "colour" ? prices.colour : prices.bw;
  const printing = cents(d.pages * perPage * d.copies);
  const binding = d.binding ? cents(prices.binding * d.copies) : 0;
  return { perPage, printing, binding, subtotal: cents(printing + binding) };
}

export const colourLabel = (c: PrintDraft["colour"]) => (c === "colour" ? "Colour" : "B&W");
export const sidesLabel = (x: PrintDraft["sides"]) => (x === "double" ? "Double-sided" : "Single-sided");
export const copiesLabel = (n: number) => `${n} cop${n === 1 ? "y" : "ies"}`;

/** "Lab3_Report.pdf · 12 pg · B&W · Double-sided · ×1 · Binding" */
export function jobLabel(j: PrintDraft) {
  return [j.fileName, `${j.pages} pg`, colourLabel(j.colour), sidesLabel(j.sides), `×${j.copies}`, j.binding ? "Binding" : ""].filter(Boolean).join(" · ");
}

/** "12 pages × RM0.10 × 1 copy = RM1.20" */
export function costLine(prices: PrintPrices, d: PrintDraft) {
  const c = printCost(prices, d);
  return `${d.pages} page${d.pages === 1 ? "" : "s"} × ${money(c.perPage)} × ${copiesLabel(d.copies)} = ${money(c.printing)}`;
}

/** The order rows for a print job: "1× B&W print · 12 pages × 1 copy", and binding per copy. */
export function printLines(job: PrintJob): FoodOrder["lines"] {
  const printing = cents(job.pages * job.perPage * job.copies);
  const lines: FoodOrder["lines"] = [
    { itemId: "print", qty: 1, addOnIds: [], name: `${colourLabel(job.colour)} print · ${job.pages} pages × ${copiesLabel(job.copies)}`, unitPrice: printing, addOnNames: [] },
  ];
  if (job.binding) lines.push({ itemId: "print-binding", qty: job.copies, addOnIds: [], name: "Binding", unitPrice: job.bindingPrice, addOnNames: [] });
  return lines;
}

/** What's missing before a draft can be sent, or null. */
export function draftError(d: PrintDraft): string | null {
  if (!d.fileName) return "Upload your document first.";
  if (!Number.isInteger(d.pages) || d.pages < 1 || d.pages > MAX_PAGES) return `Enter the number of pages (1–${MAX_PAGES}).`;
  if (!Number.isInteger(d.copies) || d.copies < 1 || d.copies > MAX_COPIES) return `Copies must be 1–${MAX_COPIES}.`;
  return null;
}

/** Other shops' copies of a Quick Print request that are still waiting for an answer. */
export const quickPrintSiblings = (s: DemoState, o: FoodOrder) =>
  o.print?.groupId ? s.orders.filter((x) => x.id !== o.id && x.print?.groupId === o.print!.groupId && x.status === "requested") : [];

/** Take orders off every board (Quick Print copies another shop got, or the buyer withdrew), with their chats. */
export function removeOrders(s: DemoState, gone: FoodOrder[]) {
  const ids = new Set(gone.map((x) => x.id));
  s.orders = s.orders.filter((x) => !ids.has(x.id));
  s.messages = s.messages.filter((m) => !m.orderId || !ids.has(m.orderId));
}

export const ACCEPTED_FILE = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function fileKind(name: string): "pdf" | "docx" | null {
  const ext = name.toLowerCase().split(".").pop();
  return ext === "pdf" ? "pdf" : ext === "docx" ? "docx" : null;
}

/**
 * Count a PDF's pages in the browser by reading its page objects (or the page tree's /Count).
 * Returns null when it can't tell, e.g. compressed page trees: the buyer types the number instead.
 */
export async function countPdfPages(file: File): Promise<number | null> {
  if (file.size > 40 * 1024 * 1024) return null;
  try {
    const text = new TextDecoder("latin1").decode(await file.arrayBuffer());
    if (!text.startsWith("%PDF")) return null;
    const pages = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0;
    if (pages > 0) return pages;
    const counts = [...text.matchAll(/\/Type\s*\/Pages[^>]*?\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
    const max = counts.length ? Math.max(...counts) : 0;
    return max > 0 ? max : null;
  } catch {
    return null;
  }
}
