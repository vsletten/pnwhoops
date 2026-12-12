import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Compass,
  ExternalLink,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About PNW Hoops",
  description:
    "Built by Victor, a local Eastside basketball & soccer parent, for Washington and Puget Sound youth basketball families, players, coaches, and clubs.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        href="/"
        className="text-xs font-semibold text-slate-400 hover:text-amber-300 inline-flex items-center gap-1"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to PNW Hoops
      </Link>

      {/* Hero */}
      <section className="glass-panel court-grid rounded-2xl p-6 sm:p-8 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
          <Heart className="w-3.5 h-3.5" />
          Built by a Local Parent · For the PNW Basketball Community
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
          ABOUT <span className="text-amber-400">PNW HOOPS</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed max-w-2xl">
          Hi, I&rsquo;m <strong className="text-white">Victor</strong> — a local Eastside youth basketball and soccer
          parent. I built <strong className="text-white">pnwhoops.ai</strong> to give Washington and Puget Sound
          families one fast, organized home for Girls &amp; Boys youth basketball tournaments, gym guides, winter feeder
          leagues, tryouts, and AAU clubs.
        </p>
      </section>

      {/* Why I Built It */}
      <section className="glass-panel rounded-2xl p-6 sm:p-7 space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white flex items-center gap-2">
          <Compass className="w-5 h-5 text-amber-400 shrink-0" />
          WHY I BUILT THIS
        </h2>
        <p>
          Navigating youth basketball in Washington can feel like a full-time job: tournaments split across Tourney
          Machine, Exposure Events, HoopSource, and individual club websites; trying to keep track of WA State Qualifier
          weekends alongside winter high school feeder leagues like ETL and WESCO; and showing up to Pacific Courts,
          Bellevue College, or the NW Sports Hub wishing someone had warned you about parking and gate fees.
        </p>
        <p>
          I wanted one place built from a basketball parent&rsquo;s point of view — where you can filter tournaments by
          grade and gender, plan out a season, export <code>.ics</code> calendars straight to Apple or Google Calendar,
          and look up practical gym guides without fighting cluttered portals or pop-up ads.
        </p>
        <p>
          What started as a simple reference for our own family grew into a resource for the wider Washington youth
          basketball community — parents, players, coaches, team managers, and local programs across the state.
        </p>
      </section>

      {/* Community Commitments */}
      <section className="space-y-3">
        <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
          OUR COMMUNITY COMMITMENTS
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {[
            {
              icon: Users,
              tone: "text-amber-400",
              bg: "bg-amber-500/15 border-amber-400/30",
              title: "Free for Families & Coaches",
              body: "Browse tournaments, gym guides, clubs, tryout windows, and export .ics calendars completely free — no paywalls and no account required.",
            },
            {
              icon: ShieldCheck,
              tone: "text-emerald-400",
              bg: "bg-emerald-500/15 border-emerald-500/30",
              title: "Zero Youth Player Personal Data",
              body: "We never collect or publish individual youth player names, photos, rosters, or stats. Public tournaments, clubs, grades, and gym venues only.",
            },
            {
              icon: Sparkles,
              tone: "text-cyan-400",
              bg: "bg-cyan-500/15 border-cyan-500/30",
              title: "Zero Ad-Network Clutter",
              body: "No popups, no programmatic ad trackers, and no cookies following your family around the web. Supported only by clean, local community sponsors.",
            },
            {
              icon: CalendarDays,
              tone: "text-violet-300",
              bg: "bg-violet-500/15 border-violet-500/30",
              title: "Improved by Local Parents & Coaches",
              body: "Spotted a moved tournament, new camp, or updated gym tip? Use the Feedback button anytime — every submission gets reviewed.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-panel rounded-2xl p-5 flex items-start gap-3.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.bg}`}>
                  <Icon className={`w-4 h-4 ${item.tone}`} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">{item.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sister Site + Community Support */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5 border-emerald-500/25">
          <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
            Also Play Youth Soccer?
          </div>
          <h3 className="font-display italic font-extrabold text-2xl text-white">
            VISIT PNW SOCCER
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Like plenty of Puget Sound families, our household splits the year between basketball gyms and soccer
            fields. I built our sister site for Washington &amp; Pacific Northwest youth soccer schedules, standings,
            venues, tryouts, and tournaments.
          </p>
          <div className="pt-1">
            <a
              href="https://pnwsoccer.ai"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 hover:text-emerald-200 transition"
            >
              Explore pnwsoccer.ai <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5 border-amber-500/25">
          <div className="text-[11px] uppercase tracking-wider font-bold text-amber-300">
            Local Business or Club Partner?
          </div>
          <h3 className="font-display italic font-extrabold text-2xl text-white">
            KEEPING IT FREE &amp; LOCAL
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Hosting, automated syncs, and maintenance are funded by a small number of clean, geo-targeted community
            sponsorships from local businesses serving PNW families — never creepy ad networks.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/sponsors"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 transition"
            >
              Local Sponsorships →
            </Link>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </section>

      {/* Sign-off */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-slate-800">
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
          <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            <p className="text-white font-semibold">See you in the bleachers this weekend.</p>
            <p className="text-slate-400 mt-0.5">
              — Victor, local Eastside basketball &amp; soccer parent · Independent, unofficial community directory (not
              affiliated with PNW AAU, Tourney Machine, Exposure Events, HoopSource, or ETL).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
