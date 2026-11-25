"use client";

export function Toggle({
  on,
  onChange,
  label,
  size = "md",
  tone = "ok",
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
  size?: "md" | "lg";
  tone?: "ok" | "seller";
}) {
  const track = size === "lg" ? "h-[46px] w-[86px]" : "h-7 w-12";
  const knob = size === "lg" ? "size-[38px]" : "size-[22px]";
  const shift = size === "lg" ? "translate-x-10" : "translate-x-5";
  const onBg = tone === "ok" ? "bg-[#22C55E]" : "bg-seller";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative inline-flex shrink-0 items-center rounded-full p-1 transition-colors ${track} ${on ? onBg : "bg-[#D9DAE3]"}`}
    >
      <span className={`${knob} rounded-full bg-white shadow transition-transform ${on ? shift : "translate-x-0"}`} />
    </button>
  );
}
