import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { AnalyticsBeacon } from "@/components/AnalyticsBeacon";

export const metadata: Metadata = {
  metadataBase: new URL("https://pnwhoops.ai"),
  title: {
    default: "PNW Hoops — Washington & Puget Sound Youth Basketball Hub",
    template: "%s | PNW Hoops",
  },
  description:
    "Girls & Boys youth basketball tournament finder for Washington & Puget Sound (Grades 3rd–12th): WA State Qualifiers, Tourney Machine & Exposure brackets, Pacific Courts & NW Sports Hub gym guides, Eastside Travel League (ETL), WESCO feeders, and verified WA AAU clubs.",
  keywords: [
    "Washington youth basketball tournaments",
    "Puget Sound youth basketball",
    "Seattle AAU basketball",
    "Pacific Courts Newcastle basketball",
    "NW Sports Hub Centralia basketball",
    "Eastside Travel League basketball",
    "WESCO youth basketball league",
    "Washington middle school basketball championship",
    "Seattle girls AAU basketball",
    "Bellevue youth basketball tournaments",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://pnwhoops.ai",
    siteName: "PNW Hoops",
    title: "PNW Hoops — Washington & Puget Sound Youth Basketball Hub",
    description:
      "Every Washington Girls & Boys youth basketball tournament, WA State Qualifier, Puget Sound gym guide (parking & gate fees), winter HS feeder league, and verified AAU club in one hub.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PNW Hoops — Washington & Puget Sound Youth Basketball Hub",
    description:
      "Girls & Boys youth basketball tournaments, Puget Sound gym guides, ETL/WESCO feeder leagues & WA AAU clubs (Grades 3rd–12th).",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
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
        <footer className="border-t border-slate-800/80 bg-[#05080f]/95 mt-16 print:hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 text-xs text-slate-400">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-5 space-y-2">
                <p className="text-slate-200 font-semibold tracking-wide">
                  PNW HOOPS · pnwhoops.ai
                </p>
                <p className="leading-relaxed text-slate-300">
                  Built by a local Eastside basketball &amp; soccer parent for Washington &amp; Puget Sound youth
                  basketball families.
                </p>
                <p className="leading-relaxed text-slate-500">
                  Independent, unofficial community directory — not affiliated with PNW AAU, Tourney Machine, Exposure
                  Events, HoopSource, or ETL. Public organizations, grades, gym venues, and tournament calendars only;
                  zero player names, stats, or rosters.
                </p>
              </div>

              <div className="md:col-span-3 space-y-2.5">
                <p className="text-[11px] uppercase tracking-wider font-bold text-slate-300">Explore</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <Link href="/" className="text-amber-300 hover:text-amber-200 font-medium transition">
                    Tournaments
                  </Link>
                  <Link href="/this-weekend" className="text-emerald-300 hover:text-emerald-200 font-medium transition">
                    This Weekend
                  </Link>
                  <Link href="/season" className="text-cyan-300 hover:text-cyan-200 font-medium transition">
                    Season Planner
                  </Link>
                  <Link href="/camps" className="text-emerald-300 hover:text-emerald-200 font-medium transition">
                    Camps
                  </Link>
                  <Link href="/venues" className="text-cyan-300 hover:text-cyan-200 font-medium transition">
                    Gym Guides
                  </Link>
                  <Link href="/guide" className="text-amber-300 hover:text-amber-200 font-medium transition">
                    WA 101 Guide
                  </Link>
                  <Link href="/leagues" className="text-slate-300 hover:text-white font-medium transition">
                    Leagues
                  </Link>
                  <Link href="/programs" className="text-slate-300 hover:text-white font-medium transition">
                    Clubs
                  </Link>
                  <Link href="/regions" className="text-cyan-300 hover:text-cyan-200 font-medium transition">
                    Regional Hubs
                  </Link>
                </div>
              </div>

              <div className="md:col-span-2 space-y-2.5">
                <p className="text-[11px] uppercase tracking-wider font-bold text-slate-300">Community</p>
                <div className="flex flex-col gap-2">
                  <Link href="/about" className="text-slate-200 hover:text-amber-300 font-medium transition">
                    About
                  </Link>
                  <Link href="/sponsors" className="text-amber-300/90 hover:text-amber-200 font-medium transition">
                    Local Sponsors
                  </Link>
                  <Link href="/tryouts" className="text-cyan-300 hover:text-cyan-200 transition">
                    Tryouts
                  </Link>
                  <Link href="/status" className="text-slate-300 hover:text-white transition">
                    Data &amp; Sync
                  </Link>
                  <Link href="/privacy" className="text-slate-300 hover:text-white transition">
                    Privacy
                  </Link>
                </div>
              </div>

              <div className="md:col-span-2 space-y-2.5">
                <p className="text-[11px] uppercase tracking-wider font-bold text-slate-300">Sister Site</p>
                <div className="flex flex-col gap-2">
                  <a
                    href="https://pnwsoccer.ai"
                    className="text-emerald-300 hover:text-emerald-200 font-semibold transition"
                  >
                    PNW Soccer ↗
                  </a>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Washington &amp; Pacific Northwest youth soccer schedules, venues &amp; clubs.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-800/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>2026–27 Season · Made in Washington for PNW youth basketball families</span>
              <span>Zero ad trackers · Zero youth player personal data</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
