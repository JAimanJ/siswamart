import type { GarmentShape } from "@/data/types";

// Flat garment silhouettes used as listing placeholders ("Illustration · lender photos replace this").

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 200;
}

export function GarmentSvg({ shape, color, size = 120 }: { shape: GarmentShape; color: string; size?: number }) {
  const light = isLight(color);
  const stroke = light ? shade(color, -70) : "none";
  const sw = light ? 3 : 0;
  const dark = shade(color, -30);
  const common = { fill: color, stroke, strokeWidth: sw, strokeLinejoin: "round" as const };
  let body: React.ReactNode;
  switch (shape) {
    case "hijab":
      body = (
        <path
          {...common}
          fillRule="evenodd"
          d="M100 22a38 38 0 0 1 38 38c0 15-6 26-13 33l34 66H41l34-66c-7-7-13-18-13-33a38 38 0 0 1 38-38zm0 22a18 18 0 1 0 0 36 18 18 0 0 0 0-36z"
        />
      );
      break;
    case "kebaya":
      body = (
        <>
          <path {...common} d="M80 26h40l22 12-10 26-12-5v16l8 85H72l8-85V59l-12 5-10-26z" />
          <path d="M100 30v44" stroke={dark} strokeWidth="2.5" opacity="0.5" />
        </>
      );
      break;
    case "kurung":
      body = (
        <>
          <path {...common} d="M84 14h32l28 13-8 24-13-5v28l9 100H68l9-100V46l-13 5-8-24z" />
          <path d="M93 14l7 9 7-9" fill="none" stroke={light ? stroke : dark} strokeWidth="2.5" />
        </>
      );
      break;
    case "dress":
      body = (
        <>
          <path {...common} d="M86 24h28l2 34 30 102H54L84 58z" />
          <path d="M84 58h32" stroke={dark} strokeWidth="3" opacity="0.6" />
        </>
      );
      break;
    case "blazer":
      body = (
        <>
          <path {...common} d="M70 30l22-6 8 26 8-26 22 6 16 56-16 4v66H70V90l-16-4z" />
          <path d="M92 24l8 26-12 22M108 24l-8 26 12 22" fill="none" stroke={shade(color, 40)} strokeWidth="3" />
        </>
      );
      break;
    case "top":
      body = <path {...common} d="M76 30l24-6 24 6 30 22-14 24-16-10v74H76V66L60 76 46 52z" />;
      break;
    case "skirt":
      body = <path {...common} d="M78 40h44l26 112H52z" />;
      break;
    case "heels":
      body = (
        <>
          <path {...common} d="M34 104c26-6 52 2 72 16l36 6c12 2 20 10 22 22H120l-6-10-50-6c-18-2-30-10-30-28z" />
          <path {...common} d="M146 132l8 34h-8l-10-30z" />
        </>
      );
      break;
    case "bag":
      body = (
        <>
          <path d="M76 72c0-24 48-24 48 0" fill="none" stroke={light ? stroke : dark} strokeWidth="6" strokeLinecap="round" />
          <rect {...common} x="52" y="70" width="96" height="78" rx="14" />
          <rect x="92" y="84" width="16" height="10" rx="3" fill={shade(color, light ? -50 : 40)} />
        </>
      );
      break;
    case "ring":
      body = (
        <>
          <circle cx="100" cy="112" r="36" fill="none" stroke={color} strokeWidth="11" />
          <path d="M100 50l14 16-14 16-14-16z" fill={color} />
        </>
      );
      break;
    case "selendang":
      body = <path {...common} d="M40 70c30-24 60 24 120-6v30c-60 30-90-18-120 6z" />;
      break;
    case "brooch":
      body = (
        <>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle
              key={a}
              cx={100 + 24 * Math.cos((a * Math.PI) / 180)}
              cy={100 + 24 * Math.sin((a * Math.PI) / 180)}
              r="16"
              {...common}
            />
          ))}
          <circle cx="100" cy="100" r="13" fill={shade(color, -40)} />
        </>
      );
      break;
  }
  return (
    <svg
      viewBox="0 0 200 180"
      width={size}
      height={size * 0.9}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 14px 14px rgb(30 30 45 / 0.16))" }}
    >
      {body}
    </svg>
  );
}

export function GarmentArt({
  art,
  className = "",
  size = 120,
}: {
  art: { shape: GarmentShape; color: string; bg: string };
  className?: string;
  size?: number;
}) {
  return (
    <div className={`grid place-items-center ${className}`} style={{ background: art.bg }}>
      <GarmentSvg shape={art.shape} color={art.color} size={size} />
    </div>
  );
}
