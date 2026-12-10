import Link from "next/link";
import { Calendar, CheckCircle2, ExternalLink, MapPin, ShieldCheck, Trophy, Users } from "lucide-react";
import { getAllLeagues, getAllPrograms } from "@/lib/queries";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Puget Sound Winter Select & HS Feeder Basketball Leagues",
  description:
    "Explore Washington's winter high school feeder & select basketball leagues for Girls & Boys grades 3–8: Eastside Travel League (ETL), Cascade B, WESCO Youth Basketball League, South End Feeder, PEAK, and LocalHoops.",
  alternates: { canonical: "/leagues" },
};

export default function LeaguesPage() {
  const leagues = getAllLeagues();
  const feeders = getAllPrograms().filter((p) => p.program_type === "hs_feeder_select" && p.status === "active");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Hero */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-emerald-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-amber-400 to-cyan-400" />
        <div className="space-y-2.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5" />
            Winter Season (Nov – Mar) · Grades 3rd–8th · Girls &amp; Boys
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
            WINTER SELECT &amp; <span className="text-emerald-400">HS FEEDER LEAGUES</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            In Washington youth basketball, winter belongs to community high school feeder programs (Eastside Travel
            League, WESCO, South End Feeder, PEAK) building toward March&rsquo;s WA State Middle School Championships,
            while April–July shifts to AAU travel clubs and showcases.
          </p>
        </div>
      </section>

      {/* Seasonal Split Primer */}
      <SponsorSlot slot="hub_banner" region="Eastside" />

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-5 border-emerald-500/20">
          <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400 mb-1">Nov – Mar</div>
          <h2 className="font-display italic font-extrabold text-2xl text-white">WINTER HS FEEDER &amp; SELECT</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
            Grades 3rd–8th players typically try out in September/October for their future high school boundary team
            (e.g., Eastlake, Issaquah, Mount Si, Snohomish, Edmonds-Woodway, Auburn). League games run weekends
            Dec–Feb plus 2–4 state qualifier tournaments before WA State in Spokane every March.
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border-amber-500/20">
          <div className="text-[11px] uppercase tracking-wider font-bold text-amber-400 mb-1">Apr – Jul</div>
          <h2 className="font-display italic font-extrabold text-2xl text-white">SPRING &amp; SUMMER AAU CLUBS</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
            After school seasons wrap in March, players shift into club/AAU programs (NW Blazers, Friends of Hoop,
            Seattle Rotary, WA Supreme, LocalHoops, Seattle Select, ECBA) competing in Puget Sound weekend tourneys,
            regional invites (NPI), and high school NCAA Live Period showcases.
          </p>
        </div>
      </section>

      {/* League Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {leagues.map((l) => (
          <article
            key={l.slug}
            className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-400/45 transition"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-bold">
                    {l.region}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 font-semibold">
                    Grades {l.grades}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-cyan-300 font-semibold">
                    {l.genders}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-semibold">{l.season}</span>
              </div>

              <div>
                <h2 className="font-display italic font-extrabold text-2xl text-white leading-tight">{l.name}</h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    {l.season_window}
                  </span>
                  {l.member_count && (
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-amber-400" />
                      {l.member_count} Member Programs
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    {l.aau_required === 1 ? "AAU Sanctioned" : "Independent / Feeder"}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{l.summary}</p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {l.schedule_url && (
                  <a
                    href={l.schedule_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 hover:bg-emerald-400 hover:text-slate-950 text-xs font-bold transition"
                  >
                    Live Schedule <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {l.standings_url && l.standings_url !== l.schedule_url && (
                  <a
                    href={l.standings_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 text-xs font-semibold transition"
                  >
                    Standings <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                {l.platform}
              </span>
            </div>
          </article>
        ))}
      </section>

      {/* Active Feeder Programs Directory Linkout */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-amber-400" />
            TRACKED PUGET SOUND HS FEEDER PROGRAMS ({feeders.length})
          </h2>
          <Link href="/programs" className="text-xs font-semibold text-amber-300 hover:underline">
            Browse Full Clubs &amp; Feeders Directory →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {feeders.map((f) => (
            <div
              key={f.slug}
              className="rounded-xl bg-slate-900/75 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-semibold text-sm text-white truncate">{f.name}</div>
                <div className="text-[11px] text-slate-400 truncate">
                  {f.circuit} · {f.city} · Grades {f.grades}
                </div>
              </div>
              {f.website && (
                <a
                  href={f.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-cyan-400 hover:underline shrink-0 font-semibold"
                >
                  Site ↗
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
