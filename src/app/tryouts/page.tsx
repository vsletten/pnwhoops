import Link from "next/link";
import { Calendar, CheckCircle2, ExternalLink, MapPin, Sparkles } from "lucide-react";
import { getAllPrograms } from "@/lib/queries";
import { programTypeLabel } from "@/lib/venues";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Washington Youth Basketball Tryouts Calendar (Girls & Boys)",
  description:
    "Seasonal tryout windows for Washington Girls & Boys AAU travel clubs (Spring/Summer) and KingCo/WESCO/South Sound HS feeder select programs (Fall/Winter).",
  alternates: { canonical: "/tryouts" },
};

export default function TryoutsPage() {
  const active = getAllPrograms().filter((p) => p.status === "active" && p.program_type !== "tournament_operator");

  const springClubs = active.filter((p) => p.program_type !== "hs_feeder_select");
  const winterFeeders = active.filter((p) => p.program_type === "hs_feeder_select");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-cyan-400 to-emerald-400" />
        <div className="space-y-2.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Girls &amp; Boys · Grades 2nd–12th · Puget Sound
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
            WASHINGTON BASKETBALL <span className="text-amber-400">TRYOUT WINDOWS</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Basketball tryouts run on two distinct cycles in Washington: <strong>Jan–Mar</strong> for Spring/Summer AAU
            clubs &amp; training academies, and <strong>Sept–Oct</strong> for Winter High School Feeder Select programs.
          </p>
        </div>
      </section>

      <SponsorSlot slot="hub_banner" region="Eastside" />

      {/* Spring / Summer AAU Cycle */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-bold text-amber-400">Up Next · Jan – Mar 2027</div>
            <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
              SPRING / SUMMER AAU &amp; ACADEMY TRYOUTS ({springClubs.length})
            </h2>
          </div>
          <Link href="/programs" className="text-xs font-semibold text-amber-300 hover:underline">
            Full Club Directory →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {springClubs.map((p) => (
            <article
              key={p.slug}
              className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/45 p-4 flex flex-col justify-between gap-3 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-amber-300 uppercase tracking-wider">
                    {programTypeLabel(p.program_type)}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">{p.genders}</span>
                </div>
                <Link href={`/programs/${p.slug}`} className="group inline-block">
                  <h3 className="font-bold text-base text-white group-hover:text-amber-300 transition">{p.name}</h3>
                </Link>
                <div className="text-xs text-cyan-300 font-semibold inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  {p.tryout_window}
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                  {p.city} ({p.region}) · Grades {p.grades}
                </div>
              </div>
              <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs">
                <a
                  href={p.tryouts_url || p.website || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-300 hover:underline font-bold inline-flex items-center gap-1"
                >
                  Tryout Portal <ExternalLink className="w-3 h-3" />
                </a>
                <span className="text-[11px] text-emerald-300 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Active
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Fall / Winter HS Feeder Select Cycle */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400">
              Annual Cycle · Sept – Early Oct
            </div>
            <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
              WINTER HS FEEDER SELECT TRYOUTS ({winterFeeders.length})
            </h2>
          </div>
          <Link href="/leagues" className="text-xs font-semibold text-emerald-300 hover:underline">
            Winter Feeder Leagues →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {winterFeeders.map((p) => (
            <div
              key={p.slug}
              className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <Link
                  href={`/programs/${p.slug}`}
                  className="font-bold text-sm text-white hover:text-amber-300 block truncate transition"
                >
                  {p.name}
                </Link>
                <div className="text-[11px] text-slate-400 truncate">
                  {p.circuit} · {p.genders} · Grades {p.grades}
                </div>
                <div className="text-[11px] text-emerald-300 mt-0.5">{p.tryout_window}</div>
              </div>
              {(p.tryouts_url || p.website) && (
                <a
                  href={p.tryouts_url || p.website || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-cyan-400 hover:underline font-semibold shrink-0"
                >
                  Info ↗
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
