import { LogoMark } from "./Logo";

/** Shown while the app loads demo data from the browser. */
export function Splash() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col items-center justify-center gap-4 bg-page">
      <LogoMark size={56} />
      <p className="text-sm font-medium text-muted">Loading SiswaMart…</p>
    </div>
  );
}
