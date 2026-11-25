"use client";

/** Last-resort error screen if the app shell itself fails. Plain HTML: the shell and fonts may not be available. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#F5F5FA", color: "#1E1E2D", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ background: "#fff", borderRadius: 18, padding: 32, maxWidth: 420, textAlign: "center", boxShadow: "0 8px 24px rgb(108 92 231 / 0.1)" }}>
          <h1 style={{ fontSize: 22, margin: 0 }}>SiswaMart couldn&apos;t load</h1>
          <p style={{ color: "#8B8FA3", fontSize: 14 }}>The demo data saved in this browser may be broken. Resetting restores the starting demo.</p>
          <button
            style={{ background: "#6C5CE7", color: "#fff", border: 0, borderRadius: 12, padding: "10px 16px", fontWeight: 600, cursor: "pointer", marginRight: 8 }}
            onClick={() => {
              try {
                localStorage.removeItem("siswamart:v1");
              } catch {}
              // Full reload on purpose: the app shell itself failed, so client navigation can't be trusted.
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              window.location.assign("/login");
            }}
          >
            Reset demo data
          </button>
          <button style={{ background: "#fff", border: "1px solid #ECECF3", borderRadius: 12, padding: "10px 16px", fontWeight: 600, cursor: "pointer" }} onClick={() => reset()}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
