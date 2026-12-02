// All demo times are "naive local" strings (YYYY-MM-DDTHH:mm:ss), read as Malaysia local time
// by the browser. The demo clock starts at Wed 25 Nov 2026, 8:45 PM and runs forward in real time.

export const DEMO_ANCHOR = "2026-11-25T20:45:00";
/** If the tab comes back after this long, the demo clock jumps back to the anchor. */
export const REANCHOR_AFTER_MS = 3 * 60 * 60 * 1000;

const pad = (n: number) => String(n).padStart(2, "0");

export function toNaive(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}:${pad(d.getSeconds())}`;
}

export function parse(s: string): Date {
  // "2026-11-25" or "2026-11-25T20:45:00", always local
  return s.length <= 10 ? new Date(`${s}T00:00:00`) : new Date(s);
}

export function addMinutes(s: string, mins: number): string {
  return toNaive(new Date(parse(s).getTime() + mins * 60000));
}

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(key: string, days: number): string {
  const d = parse(key);
  d.setDate(d.getDate() + days);
  return dateKey(d);
}

export function daysBetweenInclusive(a: string, b: string): number {
  return Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000) + 1;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "21:30" -> "9:30 PM" */
export function fmtHM(hm: string): string {
  const [h, m] = hm.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(m)} ${h < 12 || h === 24 ? "AM" : "PM"}`;
}

/** "Thu 26 Nov" */
/** "21:00","21:30" -> "9:00–9:30 PM"; "23:30","00:00" -> "11:30 PM–12:00 AM" */
export function fmtRange(start: string, end: string): string {
  const a = fmtHM(start);
  const b = fmtHM(end);
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`;
}

export function fmtDay(s: string): string {
  const d = parse(s);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function fmtDayTime(s: string): string {
  const d = parse(s);
  return `${fmtDay(s)}, ${fmtHM(`${pad(d.getHours())}:${pad(d.getMinutes())}`)}`;
}

export function monthName(m: number) {
  return ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m];
}

export const WEEKDAYS = DAYS;
export const MONTHS_SHORT = MONTHS;

/** "8 min ago", "1 day ago" */
export function ago(s: string, now: Date): string {
  const diff = Math.max(0, now.getTime() - parse(s).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

export function hmOf(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function minutesOf(hm: string) {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + m;
}
