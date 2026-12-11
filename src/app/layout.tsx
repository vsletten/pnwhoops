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
  alternates: {
    canonical: "/",
  },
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
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/" className="text-amber-300 hover:text-amber-200 font-semibold transition">
                Tournaments
              </Link>
              <span>·</span>
              <Link href="/this-weekend" className="text-emerald-300 hover:text-emerald-200 font-semibold transition">
                This Weekend
              </Link>
              <span>·</span>
              <Link href="/season" className="text-cyan-300 hover:text-cyan-200 font-semibold transition">
                Season Planner
              </Link>
              <span>·</span>
              <Link href="/camps" className="text-emerald-300 hover:text-emerald-200 font-semibold transition">
                Camps
              </Link>
              <span>·</span>
              <Link href="/guide" className="text-amber-300 hover:text-amber-200 font-semibold transition">
                WA 101 Guide
              </Link>
              <span>·</span>
              <Link href="/venues" className="text-cyan-300 hover:text-cyan-200 font-semibold transition">
                Gym Guides
              </Link>
              <span>·</span>
              <Link href="/leagues" className="text-slate-200 hover:text-white font-semibold transition">
                Leagues
              </Link>
              <span>·</span>
              <Link href="/programs" className="text-slate-200 hover:text-white font-semibold transition">
                Clubs
              </Link>
              <span>·</span>
              <Link href="/tryouts" className="text-cyan-300 hover:text-cyan-200 font-semibold transition">
                Tryouts
              </Link>
              <span>·</span>
              <Link href="/sponsors" className="text-amber-300/90 hover:text-amber-200 font-semibold transition">
                Sponsors
              </Link>
              <span>·</span>
              <Link href="/status" className="text-slate-400 hover:text-slate-200 transition">
                Sync
              </Link>
              <span>·</span>
              <Link href="/privacy" className="text-slate-400 hover:text-slate-200 transition">
                Privacy
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
