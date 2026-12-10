import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "PNW Hoops — Washington & Puget Sound Youth Basketball Hub (pnwhoops.ai)";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "radial-gradient(circle at 82% 18%, rgba(56,189,248,0.22), transparent 46%), radial-gradient(circle at 22% 15%, rgba(245,158,11,0.26), transparent 50%), linear-gradient(135deg, #070a12 0%, #0e1628 60%, #070a12 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          borderTop: "8px solid #f59e0b",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(245,158,11,0.16)",
              border: "1px solid rgba(251,191,36,0.45)",
              color: "#fcd34d",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Washington &amp; Puget Sound · 2026–27 Season
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, color: "#38bdf8", letterSpacing: "0.04em" }}>
            pnwhoops.ai
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 88,
              fontWeight: 900,
              lineHeight: 0.96,
              letterSpacing: "-0.02em",
              display: "flex",
              gap: "18px",
            }}
          >
            <span style={{ color: "#ffffff" }}>PNW</span>
            <span style={{ color: "#f59e0b" }}>HOOPS</span>
          </div>
          <div style={{ fontSize: 34, color: "#cbd5e1", maxWidth: "960px", lineHeight: 1.3 }}>
            Girls &amp; Boys Youth Basketball Tournaments, Puget Sound Gym Guides, Winter HS Feeder Leagues &amp;
            Verified WA AAU Clubs
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          {[
            "Grades 3rd–12th",
            "Girls & Boys",
            "Pacific Courts · EBC · Bellevue College · NW Sports Hub",
            "ETL · WESCO · State Qualifiers",
          ].map((pill) => (
            <div
              key={pill}
              style={{
                padding: "10px 18px",
                borderRadius: "12px",
                background: "rgba(15,23,42,0.85)",
                border: "1px solid rgba(148,163,184,0.28)",
                color: "#e2e8f0",
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              {pill}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
