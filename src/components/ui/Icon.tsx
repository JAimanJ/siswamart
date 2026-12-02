import type { SVGProps } from "react";

// Hand-drawn line icons (24px grid, 1.8 stroke) so we don't need an icon dependency.
const PATHS = {
  home: "M3.5 10.2 12 3.5l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-6H9.2v6H5A1.5 1.5 0 0 1 3.5 19z",
  bag: "M5.5 8h13l-1 12.5h-11zM9 8V7a3 3 0 0 1 6 0v1",
  orders: "M6.5 3.5h11v17h-11zM9.5 8h5M9.5 11.5h5M9.5 15h3",
  search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-3.9-3.9",
  chat: "M4.5 5h15v10.5H9L4.5 19.5z",
  heart: "M12 19.5s-7.5-4.6-7.5-10.1A4.1 4.1 0 0 1 12 7a4.1 4.1 0 0 1 7.5 2.4c0 5.5-7.5 10.1-7.5 10.1z",
  bell: "M6 16.5v-5.2a6 6 0 1 1 12 0v5.2l1.5 1.5h-15zM10 20.5a2 2 0 0 0 4 0",
  "chevron-down": "m6.5 9.5 5.5 5.5 5.5-5.5",
  "chevron-up": "m6.5 14.5 5.5-5.5 5.5 5.5",
  "chevron-right": "m9.5 6.5 5.5 5.5-5.5 5.5",
  "chevron-left": "m14.5 6.5-5.5 5.5 5.5 5.5",
  "arrow-left": "M19 12H5m6-6-6 6 6 6",
  "arrow-right": "M5 12h14m-6-6 6 6-6 6",
  x: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  plus: "M12 5.5v13M5.5 12h13",
  minus: "M5.5 12h13",
  info: "M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 11v5M12 8h.01",
  check: "m5 12.5 4.5 4.5L19 7.5",
  bowl: "M3.5 11.5h17a8.5 8 0 0 1-17 0zM8.5 3.5c-.6 1 .6 2 0 3.5M12 3.5c-.6 1 .6 2 0 3.5M15.5 3.5c-.6 1 .6 2 0 3.5M8 20.5h8",
  hanger: "M10 6.5a2 2 0 1 1 2 2v1.5M12 10 3.5 16.3a.9.9 0 0 0 .5 1.7h16a.9.9 0 0 0 .5-1.7z",
  pin: "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z",
  clock: "M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 7.5V12l3 2",
  upload: "M12 15.5v-11m-4.5 4.5L12 4.5 16.5 9M4.5 15v4.5h15V15",
  logout: "M14.5 4.5h4.5v15h-4.5M10 8l-4 4 4 4M6 12h10",
  refresh: "M19.5 11a7.5 7.5 0 1 0-2.2 5.3M19.5 4.5V11H13",
  shield: "M12 3.5 5 6.2v5.6c0 4.3 2.9 7.5 7 8.9 4.1-1.4 7-4.6 7-8.9V6.2zM9 12l2 2 4-4.5",
  user: "M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5",
  store: "M4 9.5 5.5 4.5h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v8h13v-8M10 20v-4.5h4V20",
  filter: "M4 5h16l-6.2 7.5v6L10.2 17v-4.5z",
  calendar: "M4.5 6h15v14h-15zM4.5 10h15M8.5 3.5v4M15.5 3.5v4",
  alert: "M12 4 21 19.5H3zM12 10v4.5M12 17h.01",
  copy: "M8.5 8.5h11v11h-11zM15.5 8.5V4.5h-11v11h4",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 18.5h2M18.5 14H20",
  star: "m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z",
  sparkle: "M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5z",
  menu: "M4.5 7h15M4.5 12h15M4.5 17h15",
  cart: "M3.5 4.5h2l2 11h10.5l2-8H6.5M9 19.5a1 1 0 1 0 0 .01M17 19.5a1 1 0 1 0 0 .01",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z",
  trash: "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13",
  lock: "M6 10.5h12v10H6zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5",
  moon: "M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z",
  dress: "M9 3.5h6l-.5 4 4.5 13h-14l4.5-13z",
  wallet: "M4 7h16v12H4zM4 7l12-3v3M15.5 13h2",
  chart: "M3.5 20.5h17M6.5 20.5v-6M11 20.5V8M15.5 20.5v-9M20 20.5V5",
  cash: "M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM6 10v4M18 10v4",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 18,
  strokeWidth = 1.8,
  filled = false,
  ...rest
}: { name: IconName; size?: number; strokeWidth?: number; filled?: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
