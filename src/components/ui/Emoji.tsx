import Image from "next/image";

// Microsoft Fluent Emoji 3D (MIT licence), bundled in /public/emoji. No runtime network calls.
export function Emoji({
  name,
  size = 32,
  className = "",
  muted = false,
}: {
  name: string;
  size?: number;
  className?: string;
  muted?: boolean;
}) {
  return (
    <Image
      src={`/emoji/${name}.png`}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      unoptimized
      draggable={false}
      className={`inline-block shrink-0 select-none ${muted ? "opacity-40 grayscale" : ""} ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Rounded white tile with an emoji, used for shop logos. */
export function EmojiTile({
  name,
  size = 56,
  className = "",
  tint = "#ffffff",
}: {
  name: string;
  size?: number;
  className?: string;
  tint?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl shadow-[0_4px_14px_rgb(30_30_45/0.08)] ${className}`}
      style={{ width: size, height: size, background: tint }}
    >
      <Emoji name={name} size={Math.round(size * 0.58)} />
    </span>
  );
}
