"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { resetDemo } from "@/lib/store";
import { Emoji } from "@/components/ui/Emoji";

/** Page-level error screen. Most prototype errors come from old or edited demo data, so offer a reset. */
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    console.error("[SiswaMart] page error", error);
  }, [error]);
  return (
    <div className="container-x mt-10">
      <div className="card mx-auto flex max-w-lg flex-col items-center px-6 py-12 text-center">
        <Emoji name="sparkles" size={52} />
        <h1 className="mt-4 text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2 max-w-sm text-sm text-muted">
          This page hit an error. If it keeps happening, the demo data in this browser may be out of date. Resetting puts everything back to the starting demo.
        </p>
        <div className="mt-6 flex gap-2">
          <button className="btn-white" onClick={() => reset()}>
            Try again
          </button>
          <button
            className="btn-primary"
            onClick={() => {
              resetDemo(true);
              router.replace("/");
              reset();
            }}
          >
            Reset demo data
          </button>
        </div>
      </div>
    </div>
  );
}
