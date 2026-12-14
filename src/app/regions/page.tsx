import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, MapPin } from "lucide-react";
import { getAllRegionSummaries } from "@/lib/queries";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Washington Youth Basketball Regional & City Hubs",
  description:
    "Explore Washington & Puget Sound youth basketball by region and city: Eastside (Bellevue, Redmond, Issaquah), Greater Seattle, North Sound (Snohomish/WESCO), South King (Auburn/Renton/Kent), South Sound (Tacoma/Puyallup/Olympia), Centralia I-5, and Spokane.",
  alternates: { canonical: "/regions" },
};

export default function RegionsIndexPage() {
  const summaries = getAllRegionSummaries();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-cyan-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs font-bold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" />
              Local Guides by City &amp; School District · Girls &amp; Boys
            </div>
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              WASHINGTON <span className="text-cyan-400">REGIONAL HOOPS HUBS</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Pick your area of Puget Sound or Washington to see local high school feeder leagues, AAU clubs, anchor
              multi-court gyms, upcoming weekend tournaments, and school-break camps all in one local guide.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/guide"
              className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs sm:text-sm font-extrabold transition"
            >
              Interactive Path Matcher →
            </Link>
            <Link
              href="/venues"
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400/50 text-xs sm:text-sm font-bold transition"
            >
              Interactive Gym Map
            </Link>
          </div>
        </div>
      </section>

      <SponsorSlot slot="hub_banner" region="Eastside" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {summaries.map(({ config, upcomingTournaments, venueCount, programCount, leagueCount, campCount }) => (
          <Link
            key={config.slug}
            href={`/regions/${config.slug}`}
            className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 border-slate-800 hover:border-amber-400/50 transition group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                  <MapPin className="w-3.5 h-3.5" /> {config.regionName}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 group-hover:translate-x-0.5 transition" />
              </div>

              <div>
                <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white group-hover:text-amber-300 transition leading-tight">
                  {config.headline.toUpperCase()}
                </h2>
                <p className="text-[11px] text-cyan-300 font-semibold mt-1">{config.cities.join(" · ")}</p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{config.summary}</p>
            </div>

            <div className="grid grid-cols-5 gap-1.5 pt-3 border-t border-slate-800/80 text-center tabular-nums">
              <div className="rounded-lg bg-slate-950/80 border border-slate-800 py-1.5 px-1">
                <div className="font-bold text-sm text-amber-400">{upcomingTournaments}</div>
                <div className="text-[9px] uppercase text-slate-400">Events</div>
              </div>
              <div className="rounded-lg bg-slate-950/80 border border-slate-800 py-1.5 px-1">
                <div className="font-bold text-sm text-cyan-300">{venueCount}</div>
                <div className="text-[9px] uppercase text-slate-400">Gyms</div>
              </div>
              <div className="rounded-lg bg-slate-950/80 border border-slate-800 py-1.5 px-1">
                <div className="font-bold text-sm text-emerald-400">{programCount}</div>
                <div className="text-[9px] uppercase text-slate-400">Clubs</div>
              </div>
              <div className="rounded-lg bg-slate-950/80 border border-slate-800 py-1.5 px-1">
                <div className="font-bold text-sm text-white">{leagueCount}</div>
                <div className="text-[9px] uppercase text-slate-400">Leagues</div>
              </div>
              <div className="rounded-lg bg-slate-950/80 border border-slate-800 py-1.5 px-1">
                <div className="font-bold text-sm text-emerald-300">{campCount}</div>
                <div className="text-[9px] uppercase text-slate-400">Camps</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
