import Link from "next/link";

export function LogoMark({ size = 44, seller = false }: { size?: number; seller?: boolean }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[14px] shadow-[0_6px_14px_rgb(108_92_231/0.3)]"
      style={{
        width: size,
        height: size,
        background: seller
          ? "linear-gradient(140deg,#B26CF0 0%,#EC4F8A 100%)"
          : "linear-gradient(140deg,#8475F7 0%,#5B4BD6 100%)",
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" width={size * 0.62} height={size * 0.62}>
        <path d="M13 4.5c-1.6 1.7 1.6 2.8 0 5.6" stroke="#FFC857" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M18.5 3.5c-1.6 1.7 1.6 2.8 0 5.6" stroke="#FF9F7A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M5 14.5h22a11 10 0 0 1-22 0z" fill="#fff" />
        <path d="M11 26.5h10" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Wordmark({ seller = false, small = false }: { seller?: boolean; small?: boolean }) {
  return (
    <span className="leading-none">
      <span className={`block font-bold tracking-tight ${small ? "text-[17px]" : "text-[19px] md:text-[21px]"}`}>
        <span className="text-ink">Siswa</span>
        <span className={seller ? "text-seller" : "text-brand"}>Mart</span>
      </span>
      <span className="mt-0.5 block text-[11px] font-medium text-muted">by SiswaHub</span>
    </span>
  );
}

export function Logo({ seller = false, href = "/", size = 44 }: { seller?: boolean; href?: string; size?: number }) {
  return (
    <Link href={href} className="flex shrink-0 items-center gap-2.5" aria-label="SiswaMart by SiswaHub, home">
      <LogoMark size={size} seller={seller} />
      <Wordmark seller={seller} small={size < 40} />
    </Link>
  );
}
