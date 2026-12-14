import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  Car,
  CheckCircle2,
  Coffee,
  ExternalLink,
  GitMerge,
  GraduationCap,
  MapPin,
  Sparkles,
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import { getProgramDetail } from "@/lib/queries";
import { googleMapsUrl, programTypeLabel } from "@/lib/venues";
import { campTypeLabel, formatDateRange } from "@/lib/hoops-utils";
import { getRegionSlugByName } from "@/lib/regions";
import { ProgramActionsClient } from "@/components/ProgramActionsClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const detail = getProgramDetail(slug);
  if (!detail) return { title: "WA Youth Basketball Club & Feeder" };
  const { program: p } = detail;
  const title = `${p.name} (${p.city}, WA) — Tryouts, Seasons & Info`;
  const description = `${p.name} (${programTypeLabel(p.program_type)} · ${p.circuit}) in ${p.city}, WA (${p.region}). ${p.genders}, Grades ${p.grades}. Tryout window: ${p.tryout_window}. ${p.summary}`;

  return {
    title,
    description,
    alternates: { canonical: `/programs/${p.slug}` },
    openGraph: {
      title: `${title} | PNW Hoops`,
      description,
      url: `https://pnwhoops.ai/programs/${p.slug}`,
    },
  };
}

export default async function ProgramDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = getProgramDetail(slug);
  if (!detail) notFound();

  const {
    program: p,
    mergedInto,
    homeVenue,
    hostedTournaments,
    homeVenueTournaments,
    camps,
    regionalLeagues,
    siblingPrograms,
  } = detail;

  const regionSlug = getRegionSlugByName(p.region);
  const venueMapHref = homeVenue
    ? googleMapsUrl(homeVenue.name, homeVenue.address, `${homeVenue.city}, ${homeVenue.state}`)
    : null;

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: p.name,
    sport: "Basketball",
    url: `https://pnwhoops.ai/programs/${p.slug}`,
    ...(p.website ? { sameAs: p.website } : {}),
    description: `${programTypeLabel(p.program_type)} (${p.circuit}) serving ${p.genders} Grades ${p.grades} in ${p.city}, WA (${p.region}). ${p.summary}`,
    location: {
      "@type": "Place",
      name: homeVenue ? homeVenue.name : `${p.city}, WA`,
      address: {
        "@type": "PostalAddress",
        ...(homeVenue?.address ? { streetAddress: homeVenue.address } : {}),
        addressLocality: homeVenue ? homeVenue.city : p.city,
        addressRegion: "WA",
        addressCountry: "US",
      },
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <Link href="/programs" className="text-slate-400 hover:text-amber-300 inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Clubs &amp; Feeders Directory
        </Link>
        <div className="flex items-center gap-3">
          {regionSlug && (
            <Link href={`/regions/${regionSlug}`} className="text-cyan-300 hover:underline">
              {p.region} Basketball Hub →
            </Link>
          )}
          <Link href="/tryouts" className="text-amber-300 hover:underline">
            All Tryout Windows
          </Link>
        </div>
      </div>

      {/* Merged Program Notice */}
      {p.status === "merged" && mergedInto && (
        <section className="rounded-2xl bg-amber-500/15 border border-amber-400/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <GitMerge className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-100 leading-relaxed">
              <strong className="text-white">Program Transition Notice:</strong> {p.name} has merged into{" "}
              <strong className="text-amber-200">{mergedInto.name}</strong>. Follow the active successor program for
              current tryouts and schedules.
            </div>
          </div>
          <Link
            href={`/programs/${mergedInto.slug}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs hover:bg-amber-300 transition shrink-0"
          >
            View {mergedInto.short_name} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      )}

      {/* Hero */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{
            background: `linear-gradient(90deg, ${p.primary_color || "#f59e0b"}, #34d399, #22d3ee)`,
          }}
        />
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
              {programTypeLabel(p.program_type)}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-cyan-300 text-xs font-semibold">
              {p.circuit}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold">
              {p.genders} · Grades {p.grades}
            </span>
            {p.status === "active" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified {p.last_verified_at}
              </span>
            )}
          </div>

          <div className="space-y-2 max-w-4xl">
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              {p.name.toUpperCase()}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4 text-amber-400" />
                {p.city}, WA
              </span>
              <span className="text-slate-600">·</span>
              {regionSlug ? (
                <Link href={`/regions/${regionSlug}`} className="text-cyan-300 hover:underline font-semibold">
                  {p.region} Region
                </Link>
              ) : (
                <span>{p.region}</span>
              )}
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">{p.active_seasons}</span>
            </div>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed pt-1">{p.summary}</p>
          </div>

          {/* Primary External CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {p.tryouts_url && (
              <a
                href={p.tryouts_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs sm:text-sm font-extrabold transition"
              >
                <Sparkles className="w-4 h-4" />
                Official Tryout / Registration Info <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {p.website && p.website !== p.tryouts_url && (
              <a
                href={p.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white hover:border-cyan-400/50 hover:text-cyan-300 text-xs sm:text-sm font-bold transition"
              >
                Official Website <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <div className="pt-3 border-t border-slate-800/80">
            <ProgramActionsClient
              slug={p.slug}
              homeVenueSlug={homeVenue?.slug || null}
              homeVenueShortName={homeVenue?.short_name || null}
            />
          </div>
        </div>
      </section>

      {/* Key Program Facts */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider font-bold text-amber-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> Tryout Window
          </div>
          <div className="font-bold text-sm text-white leading-snug">{p.tryout_window}</div>
          <Link href="/tryouts" className="text-[11px] text-cyan-300 hover:underline inline-block">
            Compare WA tryout cycles →
          </Link>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5" /> Active Seasons
          </div>
          <div className="font-bold text-sm text-white leading-snug">{p.active_seasons}</div>
          <p className="text-[11px] text-slate-400">{p.circuit}</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> Grades &amp; Divisions
          </div>
          <div className="font-bold text-sm text-white">
            {p.genders} · Grades {p.grades}
          </div>
          <p className="text-[11px] text-slate-400">{programTypeLabel(p.program_type)}</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider font-bold text-slate-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-amber-400" /> Home Area
          </div>
          <div className="font-bold text-sm text-white">
            {p.city}, WA ({p.region})
          </div>
          {regionSlug && (
            <Link href={`/regions/${regionSlug}`} className="text-[11px] text-amber-300 hover:underline inline-block">
              Explore {p.region} hub →
            </Link>
          )}
        </div>
      </section>

      {/* Embedded Home Venue Guide */}
      {homeVenue && (
        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border-cyan-500/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400">
                Home Gym Survival Guide
              </div>
              <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
                {homeVenue.name.toUpperCase()} ({homeVenue.court_count} COURTS)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {homeVenue.address}, {homeVenue.city}, {homeVenue.state}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {venueMapHref && (
                <a
                  href={venueMapHref}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400/50 text-xs font-semibold transition"
                >
                  Directions ↗
                </a>
              )}
              <Link
                href={`/venues/${homeVenue.slug}`}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 hover:bg-amber-400 hover:text-slate-950 text-xs font-bold transition"
              >
                Full Gym Guide <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1">
              <div className="font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5" /> Parking &amp; Arrival
              </div>
              <p className="text-slate-300 leading-relaxed">{homeVenue.parking_notes}</p>
            </div>
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1">
              <div className="font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5" /> Spectator Gate
              </div>
              <p className="text-slate-300 leading-relaxed">{homeVenue.admission_notes}</p>
            </div>
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1">
              <div className="font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Coffee className="w-3.5 h-3.5" /> Coffee &amp; Food
              </div>
              <p className="text-slate-300 leading-relaxed">{homeVenue.coffee_food_notes}</p>
            </div>
          </div>
        </section>
      )}

      {/* Hosted Tournaments (for Tournament Operators) */}
      {hostedTournaments.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              TOURNAMENTS OPERATED BY {p.short_name.toUpperCase()} ({hostedTournaments.length})
            </h2>
            <Link href="/" className="text-xs font-semibold text-amber-300 hover:underline">
              Full WA Calendar →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {hostedTournaments.map((t) => (
              <Link
                key={t.slug}
                href={`/tournaments/${t.slug}`}
                className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/45 p-4 flex items-center justify-between gap-3 transition group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-bold text-cyan-300 tabular-nums">
                      {formatDateRange(t.start_date, t.end_date)}
                    </span>
                    {t.is_state_qualifier === 1 && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">
                        <Award className="w-2.5 h-2.5" /> Qualifier
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-base text-white group-hover:text-amber-300 truncate mt-0.5 transition">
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
        </section>
      )}

      {/* Camps Hosted by This Program */}
      {camps.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-emerald-400" />
              CAMPS &amp; CLINICS BY {p.short_name.toUpperCase()} ({camps.length})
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
                    Grades {c.grades} · {c.genders} · {c.price_note}
                  </div>
                </div>
                {c.website_url && (
                  <a
                    href={c.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-amber-300 hover:underline shrink-0 inline-flex items-center gap-1"
                  >
                    Register <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Tournaments at Home Gym */}
      {homeVenueTournaments.length > 0 && homeVenue && (
        <section className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-xl text-white">
              UPCOMING TOURNAMENTS AT {homeVenue.short_name.toUpperCase()}
            </h2>
            <Link href={`/venues/${homeVenue.slug}`} className="text-xs font-semibold text-amber-300 hover:underline">
              Gym Schedule →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {homeVenueTournaments.map((t) => (
              <Link
                key={t.slug}
                href={`/tournaments/${t.slug}`}
                className="rounded-xl bg-slate-900/75 border border-slate-800 hover:border-cyan-400/45 px-3.5 py-2.5 flex items-center justify-between gap-2 transition group"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-cyan-300 tabular-nums">
                    {formatDateRange(t.start_date, t.end_date)}
                  </div>
                  <div className="font-bold text-sm text-white group-hover:text-amber-300 truncate">{t.name}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <SponsorSlot slot="venue_strip" region={p.region} />

      {/* Regional Winter Leagues & Sibling Programs */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {regionalLeagues.length > 0 && (
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display italic font-extrabold text-xl text-white">
                {p.region.toUpperCase()} WINTER LEAGUES
              </h2>
              <Link href="/leagues" className="text-xs font-semibold text-emerald-300 hover:underline">
                All Leagues →
              </Link>
            </div>
            <div className="space-y-2">
              {regionalLeagues.map((l) => (
                <div
                  key={l.slug}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white truncate">{l.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {l.season_window} · Grades {l.grades}
                    </div>
                  </div>
                  {l.schedule_url && (
                    <a
                      href={l.schedule_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-emerald-300 hover:underline shrink-0 inline-flex items-center gap-1"
                    >
                      Schedule <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {siblingPrograms.length > 0 && (
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display italic font-extrabold text-xl text-white">
                OTHER {p.region.toUpperCase()} CLUBS &amp; FEEDERS
              </h2>
              <Link href="/programs" className="text-xs font-semibold text-cyan-300 hover:underline">
                Directory →
              </Link>
            </div>
            <div className="space-y-2">
              {siblingPrograms.map((sib) => (
                <Link
                  key={sib.slug}
                  href={`/programs/${sib.slug}`}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/45 px-3.5 py-2.5 flex items-center justify-between gap-3 transition group"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white group-hover:text-amber-300 truncate transition">
                      {sib.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {programTypeLabel(sib.program_type)} · {sib.genders} · Grades {sib.grades}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
