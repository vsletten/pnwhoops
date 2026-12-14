import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  Calendar,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  MapPin,
  Trophy,
  Users,
} from "lucide-react";
import { getRegionHubDetail } from "@/lib/queries";
import { campTypeLabel, formatDateRange } from "@/lib/hoops-utils";
import { programTypeLabel } from "@/lib/venues";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const detail = getRegionHubDetail(slug);
  if (!detail) return { title: "Washington Regional Youth Basketball Hub" };
  const { config } = detail;
  const title = `${config.headline} (${config.cities.slice(0, 4).join(", ")}, WA)`;
  const description = `${config.headline} for Girls & Boys (Grades 3rd–12th): local youth basketball tournaments, ${config.cities.slice(0, 5).join(", ")} HS feeder leagues, AAU clubs, multi-court gyms, and school-break camps.`;

  return {
    title,
    description,
    keywords: config.seoKeywords,
    alternates: { canonical: `/regions/${config.slug}` },
    openGraph: {
      title: `${title} | PNW Hoops`,
      description,
      url: `https://pnwhoops.ai/regions/${config.slug}`,
    },
  };
}

export default async function RegionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = getRegionHubDetail(slug);
  if (!detail) notFound();

  const { config, tournaments, nearbyTournaments, venues, leagues, programs, camps, nearbyConfigs } = detail;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: config.headline,
    url: `https://pnwhoops.ai/regions/${config.slug}`,
    description: config.summary,
    about: {
      "@type": "Place",
      name: `${config.regionName}, Washington`,
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <Link href="/regions" className="text-slate-400 hover:text-amber-300 inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> All Washington Regional Hubs
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/venues" className="text-cyan-300 hover:underline">
            Interactive Gym Map
          </Link>
          <span className="text-slate-600">·</span>
          <Link href="/guide" className="text-amber-300 hover:underline">
            WA Hoops 101 Matcher
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-cyan-400 to-emerald-400" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5" />
              {config.regionName}, WA · Girls &amp; Boys · Grades 3rd–12th
            </div>
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              {config.headline.toUpperCase()}
            </h1>
            <p className="text-xs sm:text-sm text-cyan-300 font-semibold">
              Serving {config.cities.join(" · ")}
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{config.summary}</p>
            <p className="text-xs text-slate-400">
              <strong className="text-slate-300">School Districts:</strong> {config.schoolDistricts}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0 tabular-nums">
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-amber-400">{tournaments.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Upcoming Events</div>
            </div>
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-cyan-300">{venues.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Anchor Gyms</div>
            </div>
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-emerald-400">{programs.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Clubs &amp; Feeders</div>
            </div>
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-white">{camps.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Camps &amp; Clinics</div>
            </div>
          </div>
        </div>

        {/* Local Insider Tip */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-amber-300">Local Parent Insider Tip:</strong> {config.localInsiderTip}
          </p>
        </div>
      </section>

      <SponsorSlot slot="hub_banner" region={config.regionName} />

      {/* Upcoming Tournaments in Region */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-400" />
            UPCOMING {config.regionName.toUpperCase()} TOURNAMENTS ({tournaments.length})
          </h2>
          <Link
            href={`/?region=${encodeURIComponent(config.regionName)}`}
            className="text-xs font-semibold text-amber-300 hover:underline"
          >
            Open in Full Tournament Finder →
          </Link>
        </div>

        {tournaments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {tournaments.map((t) => (
              <Link
                key={t.slug}
                href={`/tournaments/${t.slug}`}
                className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/45 p-4 flex items-center justify-between gap-3 transition group"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-bold text-cyan-300 tabular-nums">
                      {formatDateRange(t.start_date, t.end_date)}
                    </span>
                    {t.is_state_qualifier === 1 && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">
                        <Award className="w-2.5 h-2.5" /> State Qualifier
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-base text-white group-hover:text-amber-300 truncate transition">
                    {t.name}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {t.venue_name} ({t.city}) · {t.genders} · Grades {t.grades}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 text-xs text-slate-300">
            No weekend tournaments are currently hosted directly inside {config.regionName} — local teams typically
            enter the nearby Puget Sound tournaments listed below.
          </div>
        )}

        {nearbyTournaments.length > 0 && (
          <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Closest Upcoming Tournaments in Neighboring Regions
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {nearbyTournaments.map((t) => (
                <Link
                  key={t.slug}
                  href={`/tournaments/${t.slug}`}
                  className="rounded-xl bg-slate-950/75 border border-slate-800 hover:border-cyan-400/45 p-3 flex items-center justify-between gap-2 transition group"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-cyan-300 tabular-nums">
                      {formatDateRange(t.start_date, t.end_date)} · {t.city}
                    </div>
                    <div className="font-bold text-xs text-white group-hover:text-amber-300 truncate">{t.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {t.genders} · Grades {t.grades}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Winter Leagues & Anchor Gyms */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Winter Leagues */}
        <div className="glass-panel rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-emerald-400" />
              WINTER LEAGUES ({leagues.length})
            </h2>
            <Link href="/leagues" className="text-xs font-semibold text-emerald-300 hover:underline">
              All WA Leagues →
            </Link>
          </div>
          {leagues.length === 0 ? (
            <p className="text-xs text-slate-400">
              Teams in {config.regionName} participate in neighboring Puget Sound feeder leagues and weekend qualifiers.{" "}
              <Link href="/leagues" className="text-emerald-300 underline">
                Compare all WA winter leagues
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-2.5">
              {leagues.map((l) => (
                <div key={l.slug} className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm text-white">{l.name}</div>
                    <span className="text-[10px] font-bold text-emerald-300 shrink-0">{l.season_window}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{l.summary}</p>
                  <div className="flex items-center gap-3 text-xs pt-1">
                    {l.schedule_url && (
                      <a
                        href={l.schedule_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-300 hover:underline font-bold inline-flex items-center gap-1"
                      >
                        Live Schedule <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {l.standings_url && l.standings_url !== l.schedule_url && (
                      <a
                        href={l.standings_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-400 hover:underline font-semibold inline-flex items-center gap-1"
                      >
                        Standings <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Anchor Multi-Court Gyms */}
        <div className="glass-panel rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-cyan-400" />
              ANCHOR GYMS ({venues.length})
            </h2>
            <Link href="/venues" className="text-xs font-semibold text-cyan-300 hover:underline">
              Interactive Map →
            </Link>
          </div>
          {venues.length === 0 ? (
            <p className="text-xs text-slate-400">
              Explore neighboring multi-court tournament complexes on the{" "}
              <Link href="/venues" className="text-cyan-300 underline">
                Puget Sound Interactive Gym Map
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-2.5">
              {venues.map((v) => (
                <Link
                  key={v.slug}
                  href={`/venues/${v.slug}`}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/45 p-4 flex items-center justify-between gap-3 transition group"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-amber-400">
                      {v.city}, WA · {v.court_count} Courts · {v.upcoming_tournaments} Upcoming Events
                    </div>
                    <div className="font-bold text-sm text-white group-hover:text-amber-300 truncate transition">
                      {v.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">{v.parking_notes}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Clubs, Academies & HS Feeders */}
      {programs.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" />
              {config.regionName.toUpperCase()} CLUBS, ACADEMIES &amp; HS FEEDERS ({programs.length})
            </h2>
            <Link href="/programs" className="text-xs font-semibold text-cyan-300 hover:underline">
              Full WA Club Directory →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {programs.map((p) => (
              <Link
                key={p.slug}
                href={`/programs/${p.slug}`}
                className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/45 p-4 space-y-1.5 transition group"
              >
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="font-bold uppercase text-amber-300">{programTypeLabel(p.program_type)}</span>
                  <span className="text-slate-400">{p.genders}</span>
                </div>
                <div className="font-bold text-sm text-white group-hover:text-amber-300 transition">{p.name}</div>
                <div className="text-[11px] text-slate-400">
                  {p.city} · Grades {p.grades} · {p.circuit}
                </div>
                <div className="text-[11px] text-cyan-300">Tryouts: {p.tryout_window}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Camps & Clinics */}
      {camps.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-emerald-400" />
              {config.regionName.toUpperCase()} CAMPS &amp; SKILLS CLINICS ({camps.length})
            </h2>
            <Link href="/camps" className="text-xs font-semibold text-emerald-300 hover:underline">
              All WA Camps →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {camps.map((c) => (
              <div
                key={c.slug}
                className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-[10px] font-bold uppercase text-emerald-300">
                    {campTypeLabel(c.camp_type)} · {c.date_window}
                  </div>
                  <div className="font-bold text-sm text-white">{c.name}</div>
                  <div className="text-xs text-slate-400">
                    {c.host_org} · Grades {c.grades} · {c.price_note}
                  </div>
                </div>
                {c.website_url && (
                  <a
                    href={c.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-amber-300 hover:underline shrink-0 inline-flex items-center gap-1"
                  >
                    Info <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Neighboring Regions */}
      {nearbyConfigs.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Explore Neighboring Washington Basketball Hubs
          </div>
          <div className="flex flex-wrap gap-2">
            {nearbyConfigs.map((nc) => (
              <Link
                key={nc.slug}
                href={`/regions/${nc.slug}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400/50 text-xs font-bold text-slate-200 hover:text-amber-300 transition"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {nc.shortTitle}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
