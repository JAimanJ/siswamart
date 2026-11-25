import { Emoji } from "@/components/ui/Emoji";

/** Full-page "Coming soon" for P1/P2 features that have a nav tab in the design. */
export function SoonPage({
  title,
  body,
  emoji = "sparkles",
  priority,
  accent = "seller",
}: {
  title: string;
  body: string;
  emoji?: string;
  priority: string;
  accent?: "seller" | "brand";
}) {
  return (
    <div className="container-x mt-8">
      <title>{`${title} · SiswaMart by SiswaHub`}</title>
      <div className="card mx-auto flex max-w-xl flex-col items-center px-6 py-12 text-center">
        <Emoji name={emoji} size={56} />
        <span className="pill mt-4 bg-[#FFF6D9] text-[#A16207]">Coming soon · {priority}</span>
        <h1 className="mt-3 text-2xl font-semibold">{title}</h1>
        <p className={`mt-2 max-w-sm text-sm text-muted ${accent === "seller" ? "" : ""}`}>{body}</p>
      </div>
    </div>
  );
}
