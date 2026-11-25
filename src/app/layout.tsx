import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { Suspense } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Splash } from "@/components/shell/Splash";
import "./globals.css";

// next/font downloads Poppins at build time and serves it from this app (no runtime calls to Google).
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "SiswaMart by SiswaHub",
    template: "%s · SiswaMart by SiswaHub",
  },
  description:
    "SiswaMart by SiswaHub: food, services and fashion rentals by UiTM Shah Alam students, for students. Prototype with demo data.",
  applicationName: "SiswaMart by SiswaHub",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#6c5ce7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        {/* The whole app reads demo data from localStorage, so it renders in the browser only. */}
        <Suspense fallback={<Splash />}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
