import Link from "next/link";
import { Emoji } from "@/components/ui/Emoji";

/** Temporary page for screens that are planned but not built in this checkpoint. */
export function NextBuild({ title, screens, emoji = "sparkles" }: { title: string; screens: string; emoji?: string }) {
  return (
    <div className="container-x mt-10">
      <title>{`${title} · SiswaMart by SiswaHub`}</title>
      <div className="card mx-auto flex max-w-xl flex-col items-center px-6 py-12 text-center">
        <Emoji name={emoji} size={56} />
        <span className="pill mt-4 bg-[#FFF6D9] text-[#A16207]">In the next build</span>
        <h1 className="mt-3 text-2xl font-semibold">{title}</h1>
        <p className="mt-2 max-w-sm text-sm text-muted">
          This part of the prototype ({screens}) is being built next. The food flow is ready to try now.
        </p>
        <div className="mt-6 flex gap-2">
          <Link href="/" className="btn-white">
            Home
          </Link>
          <Link href="/food" className="btn-primary">
            Food & Services
          </Link>
        </div>
      </div>
    </div>
  );
}
