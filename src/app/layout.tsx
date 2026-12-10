import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { AnalyticsBeacon } from "@/components/AnalyticsBeacon";

export const metadata: Metadata = {
  title: "PNW Hoops — Washington & Puget Sound Youth Basketball Hub",
  description:
    "Girls & Boys youth basketball tournament finder, Puget Sound multi-court gym guides (Pacific Courts, EBC, Bellevue College, NW Sports Hub), winter HS feeder leagues (ETL, WESCO), and verified WA AAU clubs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,600;1,700;1,800&family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased text-slate-100 selection:bg-amber-500/30 selection:text-amber-100">
        <AnalyticsBeacon />
        <Navbar />
        <main className="min-h-[calc(100vh-140px)]">{children}</main>
        <footer className="border-t border-slate-800/80 bg-[#05080f]/95 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              <p className="text-slate-200 font-semibold">
                PNW HOOPS · pnwhoops.ai · Washington &amp; Puget Sound Youth Basketball Hub
              </p>
              <p className="mt-1 max-w-2xl">
                Independent, unofficial community-built directory for Girls &amp; Boys youth basketball families.
                Not affiliated with PNW AAU, Tourney Machine, Exposure Events, HoopSource, or ETL.
                Displays organizations, grades, gym venues, and tournament calendars only — zero player names, stats, or rosters.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link href="/" className="text-amber-300 hover:text-amber-200 font-semibold transition">
                Tournaments
              </Link>
              <span>·</span>
              <Link href="/venues" className="text-cyan-300 hover:text-cyan-200 font-semibold transition">
                Gym Guides
              </Link>
              <span>·</span>
              <Link href="/leagues" className="text-emerald-300 hover:text-emerald-200 font-semibold transition">
                Winter Leagues
              </Link>
              <span>·</span>
              <Link href="/programs" className="text-slate-200 hover:text-white font-semibold transition">
                Clubs &amp; Feeders
              </Link>
              <span>·</span>
              <Link href="/tryouts" className="text-cyan-300 hover:text-cyan-200 font-semibold transition">
                Tryouts
              </Link>
              <span>·</span>
              <Link href="/sponsors" className="text-amber-300/90 hover:text-amber-200 font-semibold transition">
                Local Sponsors
              </Link>
              <span>·</span>
              <Link href="/status" className="text-slate-400 hover:text-slate-200 transition">
                Data &amp; Sync
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
