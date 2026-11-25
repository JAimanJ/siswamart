import Link from "next/link";
import { Emoji } from "@/components/ui/Emoji";

export default function NotFound() {
  return (
    <div className="container-x mt-10">
      <div className="card mx-auto flex max-w-lg flex-col items-center px-6 py-12 text-center">
        <Emoji name="sparkles" size={52} />
        <h1 className="mt-4 text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-muted">This page doesn&apos;t exist in the SiswaMart prototype.</p>
        <Link href="/" className="btn-primary mt-6">
          Back home
        </Link>
      </div>
    </div>
  );
}
