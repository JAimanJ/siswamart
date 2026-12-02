"use client";

import Link from "next/link";
import { useState } from "react";
import { resetDemo } from "@/lib/store";
import { LogoMark } from "@/components/shell/Logo";

/**
 * Hidden route (not linked anywhere): puts every account, shop, order and booking back to the
 * starting data. Used before a presentation. Works logged in or out.
 */
export default function ResetPage() {
  const [done, setDone] = useState(false);
  return (
    <div className="grid min-h-dvh place-items-center bg-page px-4">
      <title>Reset data · SiswaMart</title>
      <div className="card w-full max-w-md p-7 text-center">
        <LogoMark size={44} />
        <h1 className="mt-4 text-2xl font-semibold">{done ? "Data reset" : "Reset SiswaMart data?"}</h1>
        <p className="mt-2 text-sm text-muted">
          {done
            ? "Everything is back to the starting data and this tab is logged out. Other open tabs update too."
            : "Puts every account, shop, order, booking, chat and notification back to the starting data in this browser, and logs this tab out."}
        </p>
        {done ? (
          <Link href="/login" className="btn-primary mt-6 w-full">
            Go to log in
          </Link>
        ) : (
          <button
            className="btn-danger mt-6 w-full"
            onClick={() => {
              resetDemo(false);
              setDone(true);
            }}
          >
            Reset all data
          </button>
        )}
      </div>
    </div>
  );
}
