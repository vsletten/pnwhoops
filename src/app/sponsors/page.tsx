import { MapPin, Sparkles, ShieldCheck, BarChart3, ExternalLink, Layers } from "lucide-react";
import { getAllPrograms, getAllTournaments, getAllVenues, getHomeStats } from "@/lib/queries";
import { getAudienceSummary } from "@/lib/analytics";
import { SponsorInquiryForm } from "@/components/SponsorInquiryForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Local Sponsors & Media Kit",
  description:
    "Sponsor Washington & Puget Sound youth basketball families on pnwhoops.ai (with optional pnwsoccer.ai dual-sport bundle) — clean regional cards, zero ad clutter, monthly impression & click reports.",
  alternates: { canonical: "/sponsors" },
};

export default function SponsorsPage() {
  const stats = getHomeStats();
  const venues = getAllVenues();
  const programs = getAllPrograms().filter((p) => p.status === "active");
  const tournaments = getAllTournaments();
  const audience = getAudienceSummary();

  const regionMap = new Map<string, { venues: number; events: number; programs: number; sample: string[] }>();
  for (const v of venues) {
    const entry = regionMap.get(v.region) || { venues: 0, events: 0, programs: 0, sample: [] };
    entry.venues += 1;
    if (entry.sample.length < 2) entry.sample.push(v.short_name);
    regionMap.set(v.region, entry);
  }
  for (const t of tournaments) {
    const entry = regionMap.get(t.region) || { venues: 0, events: 0, programs: 0, sample: [] };
    entry.events += 1;
    regionMap.set(t.region, entry);
  }
  for (const p of programs) {
    const entry = regionMap.get(p.region) || { venues: 0, events: 0, programs: 0, sample: [] };
    entry.programs += 1;
    regionMap.set(p.region, entry);
  }
  const regionBreakdown = [...regionMap.entries()]
    .filter(([r]) => r !== "PNW Travel")
    .sort((a, b) => b[1].events + b[1].programs - (a[1].events + a[1].programs));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Hero */}
      <section className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          Local Community Partnerships · pnwhoops.ai
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-6xl text-white leading-[0.95]">
          SPONSOR{" "}
          <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-cyan-400 bg-clip-text text-transparent">
            PNW HOOPS
          </span>
        </h1>
        <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
          Reach competitive Girls &amp; Boys youth basketball families across Puget Sound every tournament weekend —
          with clean, arena-broadcast regional sponsorships. Zero popups, zero ad-network clutter, and zero third-party
          tracking pixels.
        </p>

        {/* Live Platform Footprint */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 tabular-nums">
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="font-display italic font-extrabold text-3xl text-amber-400">{stats.totalTournaments}</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
              2026–27 Tournaments
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="font-display italic font-extrabold text-3xl text-cyan-300">{stats.venueCount}</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
              Anchor Gym Guides
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="font-display italic font-extrabold text-3xl text-emerald-400">{stats.programCount}</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
              Clubs &amp; HS Feeders
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="font-display italic font-extrabold text-3xl text-white">
              {audience.views30d > 0 ? audience.views30d.toLocaleString() : "Launch"}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
              {audience.views30d > 0 ? "30-Day Pageviews" : "Founding Rates Open"}
            </div>
          </div>
        </div>
      </section>

      {/* Value Prop + Broadcast Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
            BUILT FOR HIGH-TRUST LOCAL BRANDS
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Ideal for{" "}
            <strong className="text-white">
              basketball training labs, orthodontists, pediatric dentists, sports PT &amp; orthopedic clinics, sporting
              goods shops, local coffee/lunch spots near tournament gyms, and family services
            </strong>{" "}
            connecting with active King, Snohomish, and Pierce County basketball households Friday–Sunday.
          </p>

          <div className="space-y-3">
            {[
              {
                icon: MapPin,
                title: "Geo-Targeted by Gym Hub & Region — Zero User Tracking",
                body: "Sponsor only the corridors you serve (e.g., Eastside gyms like Pacific Courts, EBC & Bellevue College, or South King / Centralia I-5 hubs) without cookies or invasive ad pixels.",
              },
              {
                icon: Layers,
                title: "Optional Dual-Sport Bundle (PNW Hoops + PNW Soccer)",
                body: "Many Puget Sound households play both youth soccer and youth basketball. Reach both calendars across pnwhoops.ai and pnwsoccer.ai with one simple flat monthly rate.",
              },
              {
                icon: ShieldCheck,
                title: "Clean Arena-Broadcast Aesthetics",
                body: "Your logo and message appear as a crisp, native presenting card — never competing with messy programmatic banners.",
              },
              {
                icon: BarChart3,
                title: "First-Party Monthly Impression & Click Reports",
                body: "Every partner receives clean monthly view and click counts straight from pnwhoops.ai.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="glass-panel rounded-xl p-4 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white">{item.title}</div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Example Broadcast Placement Preview */}
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
            EXAMPLE PLACEMENT PREVIEW
          </h2>
          <p className="text-xs text-slate-400">
            How a regional partner appears on the Tournament Finder, Gym Survival Guides, and League Hubs:
          </p>

          <div className="rounded-2xl border border-dashed border-slate-700/80 p-4 space-y-4 bg-slate-950/50">
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 mb-2">
                1. Regional Hub Presenter Card (Tournament Finder &amp; Clubs)
              </div>
              <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-amber-500/30 relative overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-1 bg-amber-400" />
                <div className="flex items-center gap-3 pl-2">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-cyan-400 flex items-center justify-center font-display font-extrabold text-slate-950 text-lg shrink-0">
                    ES
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-bold text-amber-400">
                      Eastside Community Partner
                    </div>
                    <div className="font-bold text-sm text-white">Example Eastside Shooting Lab</div>
                    <div className="text-xs text-slate-300">
                      Dr. Dish shooting reps &amp; small-group guard skills 5 min from Pacific Courts
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold shrink-0">
                  Book Trial <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 mb-2">
                2. Gym Guide Partner Strip (Pacific Courts / Bellevue College / NW Sports Hub)
              </div>
              <div className="glass-panel rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 border-slate-700/70">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-cyan-400 flex items-center justify-center text-xs font-extrabold text-slate-950 shrink-0">
                    PT
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                      Eastside Gym Partner · <span className="text-amber-300">Example Youth Sports PT</span>
                    </div>
                    <div className="text-xs text-slate-200 truncate">
                      Same-week ankle &amp; knee screens for Puget Sound basketball athletes
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-cyan-300 shrink-0">Book ↗</span>
              </div>
            </div>
          </div>

          {/* Regional Coverage Grid */}
          <div className="glass-panel rounded-2xl p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Available Regional Zones (2026–27)
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {regionBreakdown.map(([region, info]) => (
                <div key={region} className="rounded-xl bg-slate-900/75 border border-slate-800 p-2.5">
                  <div className="font-bold text-white">{region}</div>
                  <div className="text-[11px] text-amber-300 tabular-nums mt-0.5">
                    {info.events} events · {info.programs} programs
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {info.sample.length > 0 ? info.sample.join(", ") : `${info.venues} gym hubs`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <SponsorInquiryForm />
    </div>
  );
}
