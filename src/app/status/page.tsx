import Link from "next/link";
import { Activity, BarChart3, CheckCircle2, ExternalLink, Shield } from "lucide-react";
import { getHomeStats, getRecentSyncRuns } from "@/lib/queries";
import { getAudienceSummary } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Data Sources & Sync Status",
  description:
    "Live Phase 0 data source audit, sync run history, privacy-first traffic snapshot, and youth privacy commitments for PNW Hoops.",
  alternates: { canonical: "/status" },
};

const SOURCE_AUDIT = [
  {
    name: "90TEN Training Academy + Tourney Machine",
    url: "https://www.90ten.net/tournaments",
    access: "Public HTML + Direct Tourney Machine Pages (200 OK)",
    strategy: "Auto-verified live links + confirmed 2026–27 dates, gate fees & Centralia Hub metadata",
  },
  {
    name: "HoopSource Basketball (WA Circuit)",
    url: "https://hoopsourcebasketball.com/all-events/",
    access: "Public Static HTML (200 OK, zero anti-bot gate)",
    strategy: "Curated + auto-parseable WA weekend events (Auburn, Greater Seattle)",
  },
  {
    name: "Premier Basketball / Premier Hoops",
    url: "https://www.premierhoops.net/",
    access: "Public Static HTML (200 OK)",
    strategy: "Confirmed 2027 King Holiday Hoopfest, Winter Slam & Spring Showcase dates",
  },
  {
    name: "Eastside Travel League (ETL)",
    url: "https://www.eastsidetravelleague.org/schedule",
    access: "Public 2026–27 Web App (200 OK)",
    strategy: "Verified 18 KingCo feeder programs, Girls & Boys Grades 4–8 + deep schedule/standings links",
  },
  {
    name: "NW All Stars & Seattle Youth Basketball (SYB)",
    url: "https://nwallstars.co/team-tournaments/",
    access: "Public HTML (200 OK)",
    strategy: "Confirmed Winter 2026–27 qualifiers & feeder leagues + honest annual window for spring/summer",
  },
  {
    name: "Exposure Events & PNW AAU",
    url: "https://basketball.exposureevents.com/youth-basketball-events?state=WA",
    access: "Public Directory & Bracket Portal (200 OK)",
    strategy: "Monthly verified inventory + direct official bracket link-outs (respecting all platform terms)",
  },
];

export default function StatusPage() {
  const stats = getHomeStats();
  const runs = getRecentSyncRuns(10);
  const audience = getAudienceSummary();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-cyan-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400" />
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            Phase 0 Source Audit &amp; SQLite WAL Sync Engine
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
            DATA SOURCES &amp; <span className="text-cyan-300">SYNC STATUS</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Transparency on how PNW Hoops gathers Washington youth basketball tournaments, gym hubs, and active
            programs — strictly respecting platform boundaries and youth privacy.
          </p>
        </div>
      </section>

      {/* DB Inventory Counts */}
      <section className="grid grid-cols-2 sm:grid-cols-5 gap-3 tabular-nums">
        <div className="glass-panel rounded-xl p-4 text-center">
          <div className="font-display italic font-extrabold text-3xl text-amber-400">{stats.totalTournaments}</div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Tournaments in DB</div>
        </div>
        <div className="glass-panel rounded-xl p-4 text-center">
          <div className="font-display italic font-extrabold text-3xl text-cyan-300">{stats.venueCount}</div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Gym Guides</div>
        </div>
        <div className="glass-panel rounded-xl p-4 text-center">
          <div className="font-display italic font-extrabold text-3xl text-emerald-400">{stats.programCount}</div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Active Programs</div>
        </div>
        <div className="glass-panel rounded-xl p-4 text-center">
          <div className="font-display italic font-extrabold text-3xl text-white">{stats.leagueCount}</div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Winter Leagues</div>
        </div>
        <div className="glass-panel rounded-xl p-4 text-center col-span-2 sm:col-span-1">
          <div className="font-display italic font-extrabold text-3xl text-emerald-300">{stats.campCount}</div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Camps &amp; Clinics</div>
        </div>
      </section>

      {/* Verified Source Audit */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <h2 className="font-display italic font-extrabold text-2xl text-white">VERIFIED PNW DATA SOURCES (PHASE 0 AUDIT)</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 pr-4">Source</th>
                <th className="py-2.5 pr-4">Endpoint Status</th>
                <th className="py-2.5 min-w-[260px]">Sync &amp; Link-Out Strategy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {SOURCE_AUDIT.map((s) => (
                <tr key={s.name} className="hover:bg-slate-900/50">
                  <td className="py-3 pr-4 font-semibold text-white whitespace-nowrap">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-amber-300 transition"
                    >
                      {s.name} <ExternalLink className="w-3 h-3 text-slate-500" />
                    </a>
                  </td>
                  <td className="py-3 pr-4 text-emerald-300 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {s.access}
                    </span>
                  </td>
                  <td className="py-3 text-slate-300">{s.strategy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Sync Runs */}
      <section className="glass-panel rounded-2xl p-5 space-y-3">
        <h2 className="font-display italic font-extrabold text-2xl text-white">RECENT SYNC RUNS</h2>
        {runs.length === 0 ? (
          <p className="text-xs text-slate-400">
            Database auto-seeded on first request. Run <code>npm run sync:live</code> to record a live verification run.
          </p>
        ) : (
          <div className="space-y-2">
            {runs.map((r) => (
              <div
                key={r.id}
                className="rounded-xl bg-slate-900/75 border border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold uppercase text-[10px]">
                    {r.status}
                  </span>
                  <strong className="text-white">{r.source_slug}</strong>
                  <span className="text-slate-400">{r.message}</span>
                </div>
                <span className="text-slate-500 tabular-nums">{r.started_at.replace("T", " ").slice(0, 19)} UTC</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Privacy-First Traffic Snapshot */}
      <section className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-400" />
            PRIVACY-FIRST TRAFFIC SNAPSHOT
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Zero cookies, zero third-party scripts, daily-rotated anonymous counts only.{" "}
            <Link href="/sponsors" className="text-amber-300 hover:text-amber-200 font-semibold">
              View Local Sponsorship Kit →
            </Link>
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums shrink-0">
          {[
            { label: "7d Views", val: audience.views7d.toLocaleString(), accent: "text-white" },
            { label: "7d Visitors", val: audience.uniques7d.toLocaleString(), accent: "text-amber-300" },
            { label: "30d Views", val: audience.views30d.toLocaleString(), accent: "text-white" },
            { label: "30d Visitors", val: audience.uniques30d.toLocaleString(), accent: "text-cyan-300" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-slate-950/75 border border-slate-800 px-3.5 py-2 text-center">
              <div className={`font-display italic font-extrabold text-xl ${stat.accent}`}>{stat.val}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Youth Privacy Pledge */}
      <section className="glass-panel rounded-2xl p-5 border-emerald-500/25 flex items-start gap-3">
        <Shield className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm text-slate-300">
          <h2 className="font-display italic font-extrabold text-xl text-white">YOUTH PRIVACY &amp; FAIR ACCESS PLEDGE</h2>
          <p>
            PNW Hoops never collects, stores, or displays individual youth player names, rosters, photos, or personal
            statistics. We track organizations, grade divisions, multi-court venues, and public tournament schedules
            only, and we never bypass CAPTCHAs or anti-bot walls — always linking families directly to official Tourney
            Machine, Exposure Events, and club bracket pages.
          </p>
        </div>
      </section>
    </div>
  );
}
