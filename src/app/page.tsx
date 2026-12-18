import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  Dribbble,
  GraduationCap,
  MapPin,
  Radio,
} from "lucide-react";
import { getAllTournaments, getAllVenues, getHomeStats, getWeekendSlate } from "@/lib/queries";
import { formatDateRange, pacificTodayIso } from "@/lib/hoops-utils";
import { TournamentsFinderClient } from "@/components/TournamentsFinderClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const HERO_VENUE_ORDER = ["pacific-courts", "eastside-basketball-club", "bellevue-college", "nw-sports-hub"];

export default function HomePage() {
  const tournaments = getAllTournaments();
  const allVenues = getAllVenues();
  const venues = HERO_VENUE_ORDER.map((slug) => allVenues.find((v) => v.slug === slug)).filter(
    (v): v is NonNullable<typeof v> => Boolean(v)
  );
  const venuesBySlug: Record<string, { lat: number | null; lng: number | null }> = {};
  for (const v of allVenues) {
    venuesBySlug[v.slug] = { lat: v.lat, lng: v.lng };
  }
  const stats = getHomeStats();
  const weekendSlate = getWeekendSlate();

  const today = pacificTodayIso();
  const upcomingForLd = tournaments.filter((t) => t.end_date >= today).slice(0, 15);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://pnwhoops.ai/#organization",
        name: "PNW Hoops",
        url: "https://pnwhoops.ai",
        logo: "https://pnwhoops.ai/opengraph-image",
        areaServed: {
          "@type": "State",
          name: "Washington",
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://pnwhoops.ai/#website",
        name: "PNW Hoops",
        alternateName: "Washington & Puget Sound Youth Basketball Hub",
        url: "https://pnwhoops.ai",
        publisher: { "@id": "https://pnwhoops.ai/#organization" },
        description:
          "Independent directory of Washington & Puget Sound Girls and Boys youth basketball tournaments, multi-court gym guides, winter HS feeder leagues, school-break camps, and verified AAU clubs.",
      },
      {
        "@type": "ItemList",
        name: "Upcoming 2026–27 Washington Youth Basketball Tournaments",
        itemListElement: upcomingForLd.map((t, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "SportsEvent",
            name: t.name,
            sport: "Basketball",
            startDate: t.start_date,
            endDate: t.end_date,
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            eventStatus: "https://schema.org/EventScheduled",
            image: ["https://pnwhoops.ai/opengraph-image"],
            url: `https://pnwhoops.ai/tournaments/${t.slug}`,
            description: `${t.genders} Grades ${t.grades} · ${t.divisions} · ${t.summary}`,
            performer: {
              "@type": "SportsOrganization",
              name: t.operator_name,
              ...(t.operator_slug
                ? { url: `https://pnwhoops.ai/programs/${t.operator_slug}` }
                : t.source_url
                  ? { url: t.source_url }
                  : {}),
            },
            organizer: {
              "@type": "Organization",
              name: t.operator_name,
              url:
                t.source_url ||
                (t.operator_slug
                  ? `https://pnwhoops.ai/programs/${t.operator_slug}`
                  : `https://pnwhoops.ai/tournaments/${t.slug}`),
            },
            location: {
              "@type": "Place",
              name: t.venue_name,
              address: {
                "@type": "PostalAddress",
                addressLocality: t.city,
                addressRegion: t.state,
                addressCountry: "US",
              },
            },
          },
        })),
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* Arena Hero */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Dribbble className="w-3.5 h-3.5" />
              Washington &amp; Puget Sound · 2026–27 Season · Girls &amp; Boys
            </div>
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              PUGET SOUND YOUTH <span className="text-amber-400">BASKETBALL</span> HUB
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Every Washington weekend tournament, WA State Qualifier, Tourney Machine &amp; Exposure bracket link,
              multi-court gym survival guide, school-break camp, winter HS feeder league, and verified AAU club in one
              fast parent-first hub — Grades 3rd–12th, Girls &amp; Boys from day one.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/this-weekend"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm hover:bg-emerald-300 transition"
              >
                <Radio className="w-4 h-4" /> This Weekend Hub
              </Link>
              <Link
                href="/season"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm hover:bg-amber-300 transition"
              >
                <ClipboardList className="w-4 h-4" /> Team Season Planner
              </Link>
              <Link
                href="/guide"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-amber-300 font-semibold text-xs sm:text-sm transition"
              >
                <BookOpen className="w-4 h-4 text-amber-400" /> WA Hoops 101 &amp; Matcher
              </Link>
              <Link
                href="/camps"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300 font-semibold text-xs sm:text-sm transition"
              >
                <GraduationCap className="w-4 h-4 text-emerald-400" /> Camps &amp; Clinics ({stats.campCount})
              </Link>
              <Link
                href="/venues"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 font-semibold text-xs sm:text-sm transition"
              >
                <MapPin className="w-4 h-4 text-cyan-400" /> Gym Guides
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0 tabular-nums">
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-amber-400">
                {stats.upcomingTournaments}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Upcoming Events</div>
            </div>
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-emerald-400">
                {stats.upcomingQualifiers}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">State Qualifiers</div>
            </div>
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-cyan-300">{stats.campCount}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Camps &amp; Clinics</div>
            </div>
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-white">{stats.programCount}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Clubs &amp; Feeders</div>
            </div>
          </div>
        </div>
      </section>

      {/* This Weekend / Up Next Live Strip */}
      {weekendSlate.weekendTournaments.length > 0 && (
        <section className="glass-panel rounded-2xl px-4 sm:px-5 py-3.5 border-emerald-500/30 bg-emerald-500/[0.04] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-extrabold uppercase tracking-wider shrink-0">
              <Radio className="w-3 h-3 animate-pulse" />
              {weekendSlate.isCurrentWeekend ? "This Weekend" : "Up Next"} ·{" "}
              {formatDateRange(weekendSlate.windowStartIso, weekendSlate.windowEndIso)}
            </span>
            <div className="text-xs sm:text-sm text-slate-200 truncate">
              {weekendSlate.weekendTournaments.map((t, idx) => (
                <span key={t.slug}>
                  {idx > 0 ? " · " : ""}
                  <Link href={`/tournaments/${t.slug}`} className="font-bold text-white hover:text-amber-300 hover:underline">
                    {t.name}
                  </Link>{" "}
                  <span className="text-slate-400">({t.city})</span>
                </span>
              ))}
              {weekendSlate.activeWinterLeagues.length > 0 && (
                <span className="text-slate-400"> + Winter Feeder Leagues</span>
              )}
            </div>
          </div>
          <Link
            href="/this-weekend"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-300 hover:text-emerald-200 whitespace-nowrap shrink-0"
          >
            Brackets, Gate Fees &amp; Parking <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      )}

      {/* Quick Anchor Multi-Court Gym Hubs Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {venues.map((v) => (
          <Link
            key={v.slug}
            href={`/venues/${v.slug}`}
            className="glass-panel rounded-xl px-4 py-3 border-slate-800 hover:border-amber-400/45 transition group flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold text-amber-400">
                <MapPin className="w-3 h-3" />
                {v.city}, WA · {v.court_count} Courts
              </div>
              <div className="font-bold text-sm text-white group-hover:text-amber-300 transition truncate mt-0.5">
                {v.short_name}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                {v.upcoming_tournaments} upcoming {v.upcoming_tournaments === 1 ? "tournament" : "tournaments"}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 group-hover:translate-x-0.5 transition shrink-0" />
          </Link>
        ))}
      </section>

      {/* Optional Regional Sponsor Slot (invisible until an active sponsor exists) */}
      <SponsorSlot slot="hub_banner" region="Eastside" />

      {/* Main Tournament Finder */}
      <TournamentsFinderClient tournaments={tournaments} venuesBySlug={venuesBySlug} />
    </div>
  );
}
