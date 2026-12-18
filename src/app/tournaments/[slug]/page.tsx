import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  Car,
  Coffee,
  DollarSign,
  ExternalLink,
  Info,
  MapPin,
  ShieldCheck,
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import { getTournamentDetail } from "@/lib/queries";
import { googleMapsUrl, platformLabel, seasonTypeLabel } from "@/lib/venues";
import { formatDateRange } from "@/lib/hoops-utils";
import { TournamentActionsClient } from "@/components/TournamentActionsClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const detail = getTournamentDetail(slug);
  if (!detail) return { title: "WA Youth Basketball Tournament" };
  const { tournament: t } = detail;
  const dates = formatDateRange(t.start_date, t.end_date);
  const title = `${t.name} (${dates} · ${t.city}, ${t.state})`;
  const description = `${t.name} hosted by ${t.operator_name} at ${t.venue_name} (${t.city}, ${t.state}) on ${dates}. ${t.genders}, Grades ${t.grades}, ${t.game_guarantee}. Gate fees, parking tips, and direct ${platformLabel(t.platform)} bracket links.`;

  return {
    title,
    description,
    alternates: { canonical: `/tournaments/${t.slug}` },
    openGraph: {
      title: `${title} | PNW Hoops`,
      description,
      url: `https://pnwhoops.ai/tournaments/${t.slug}`,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${t.name} — PNW Hoops` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PNW Hoops`,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function TournamentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = getTournamentDetail(slug);
  if (!detail) notFound();

  const { tournament: t, venue, operatorProgram, relatedAtVenue, relatedSameRegion } = detail;
  const dates = formatDateRange(t.start_date, t.end_date);
  const isConfirmed = t.date_confidence === "confirmed";
  const primaryUrl = t.schedule_url || t.registration_url || t.source_url;
  const mapHref = venue
    ? googleMapsUrl(venue.name, venue.address, `${venue.city}, ${venue.state}`)
    : googleMapsUrl(t.venue_name, null, `${t.city}, ${t.state}`);

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: t.name,
    sport: "Basketball",
    startDate: t.start_date,
    endDate: t.end_date,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    image: ["https://pnwhoops.ai/opengraph-image"],
    url: `https://pnwhoops.ai/tournaments/${t.slug}`,
    description: `${t.genders} · Grades ${t.grades} · ${t.divisions} · ${t.game_guarantee}. ${t.summary}`,
    performer: {
      "@type": "SportsOrganization",
      name: t.operator_name,
      ...(operatorProgram
        ? { url: `https://pnwhoops.ai/programs/${operatorProgram.slug}` }
        : t.source_url
          ? { url: t.source_url }
          : {}),
    },
    organizer: {
      "@type": "Organization",
      name: t.operator_name,
      url:
        t.source_url ||
        (operatorProgram
          ? `https://pnwhoops.ai/programs/${operatorProgram.slug}`
          : `https://pnwhoops.ai/tournaments/${t.slug}`),
    },
    location: {
      "@type": "Place",
      name: venue ? venue.name : t.venue_name,
      address: {
        "@type": "PostalAddress",
        ...(venue?.address ? { streetAddress: venue.address } : {}),
        addressLocality: venue ? venue.city : t.city,
        addressRegion: venue ? venue.state : t.state,
        addressCountry: "US",
      },
      ...(venue?.lat && venue?.lng
        ? { geo: { "@type": "GeoCoordinates", latitude: venue.lat, longitude: venue.lng } }
        : {}),
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }} />

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <Link href="/" className="text-slate-400 hover:text-amber-300 inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to WA Tournament Finder
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/this-weekend" className="text-emerald-300 hover:underline">
            This Weekend Hub
          </Link>
          <span className="text-slate-600">·</span>
          <Link href="/season" className="text-cyan-300 hover:underline">
            Team Season Planner
          </Link>
        </div>
      </div>

      {/* Hero Card */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400" />
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-bold tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              {dates}
            </span>
            {t.is_state_qualifier === 1 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" /> WA State Qualifier
              </span>
            )}
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                isConfirmed
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                  : "bg-slate-900 text-amber-200 border-amber-500/30"
              }`}
            >
              {isConfirmed ? "Confirmed 2026–27 Dates" : "Typical Annual Window"}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-900 border border-slate-700 text-slate-300">
              {platformLabel(t.platform)}
            </span>
          </div>

          <div className="space-y-2 max-w-4xl">
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              {t.name.toUpperCase()}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-300">
              <span>
                Hosted by <strong className="text-white">{t.operator_name}</strong>
              </span>
              <span className="text-slate-600">·</span>
              {venue ? (
                <Link
                  href={`/venues/${venue.slug}`}
                  className="inline-flex items-center gap-1 text-amber-300 hover:underline font-semibold"
                >
                  <MapPin className="w-4 h-4" />
                  {venue.name} ({venue.city}, {venue.state})
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1 text-slate-200">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  {t.venue_name} ({t.city}, {t.state})
                </span>
              )}
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">{t.region}</span>
            </div>
            {t.summary && <p className="text-sm sm:text-base text-slate-300 leading-relaxed pt-1">{t.summary}</p>}
          </div>

          {/* Primary External Links */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {t.schedule_url && (
              <a
                href={t.schedule_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs sm:text-sm font-extrabold transition"
              >
                {t.platform === "tourney_machine" ? "Open Tourney Machine Brackets" : "Brackets & Live Schedule"}
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {t.registration_url && t.registration_url !== t.schedule_url && (
              <a
                href={t.registration_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 hover:bg-emerald-400 hover:text-slate-950 text-xs sm:text-sm font-bold transition"
              >
                Team Registration Portal <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {!t.schedule_url && primaryUrl && (
              <a
                href={primaryUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs sm:text-sm font-extrabold transition"
              >
                Official Event Info <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {mapHref && (
              <a
                href={mapHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400/50 text-xs sm:text-sm font-semibold transition"
              >
                <MapPin className="w-4 h-4" /> Directions ↗
              </a>
            )}
          </div>

          <div className="pt-3 border-t border-slate-800/80">
            <TournamentActionsClient slug={t.slug} />
          </div>
        </div>
      </section>

      {/* Key Logistics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> Divisions &amp; Grades
          </div>
          <div className="font-bold text-base text-white">
            {t.genders} · Grades {t.grades}
          </div>
          <p className="text-xs text-slate-400">{t.divisions}</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5" /> Format &amp; Season
          </div>
          <div className="font-bold text-base text-white">{t.game_guarantee}</div>
          <p className="text-xs text-slate-400">{seasonTypeLabel(t.season_type)}</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider font-bold text-amber-400 flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5" /> Team Entry Fee
          </div>
          <div className="font-bold text-sm text-white leading-snug">
            {t.entry_fee_note || "Check operator registration page"}
          </div>
          <p className="text-xs text-slate-400">
            {t.aau_required === 1 ? "AAU membership card required" : "No AAU card required"}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider font-bold text-rose-300 flex items-center gap-1.5">
            <Ticket className="w-3.5 h-3.5" /> Spectator Gate &amp; Parking
          </div>
          <div className="text-xs text-slate-200 leading-relaxed">
            {t.gate_fee_note || "Typical WA weekend gate: $10–$15/day for adults."}
          </div>
        </div>
      </section>

      {/* Road to WA State Callout for Qualifiers */}
      {t.is_state_qualifier === 1 && (
        <section className="glass-panel rounded-2xl p-5 border-amber-500/30 bg-amber-500/[0.04] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Award className="w-4 h-4" /> Road to WA State Middle School Championship (Spokane · March)
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              This tournament is an official <strong className="text-white">Washington State Qualifier</strong>. Top
              finishers in eligible 4th–8th grade divisions earn bids to the WA State Middle School Basketball
              Championships in Spokane each March (Girls mid-March, Boys late March). Confirm exact bid allocation per
              division with {t.operator_name}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/?tab=qualifiers"
              className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition"
            >
              All State Qualifiers →
            </Link>
            <Link
              href="/guide#road-to-state"
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400/50 text-xs font-semibold transition"
            >
              How Qualification Works
            </Link>
          </div>
        </section>
      )}

      {/* Embedded Host Venue Survival Guide */}
      {venue && (
        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border-cyan-500/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400">
                Know Before Tip-Off · Host Gym Survival Guide
              </div>
              <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
                {venue.name.toUpperCase()} ({venue.court_count} COURTS)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {venue.address}, {venue.city}, {venue.state}
              </p>
            </div>
            <Link
              href={`/venues/${venue.slug}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 hover:bg-amber-400 hover:text-slate-950 text-xs font-bold transition"
            >
              Full Gym Guide <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1.5">
              <div className="font-bold text-xs uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                <Car className="w-4 h-4" /> Parking &amp; Arrival
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{venue.parking_notes}</p>
            </div>
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1.5">
              <div className="font-bold text-xs uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Ticket className="w-4 h-4" /> Spectator Gate &amp; Cash/Card
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{venue.admission_notes}</p>
            </div>
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1.5">
              <div className="font-bold text-xs uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Coffee className="w-4 h-4" /> Coffee &amp; Between-Game Food
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{venue.coffee_food_notes}</p>
            </div>
          </div>
        </section>
      )}

      <SponsorSlot slot="venue_strip" region={t.region} />

      {/* Operator & Verification Note */}
      <section className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Operator: {t.operator_name} · Last verified {t.last_verified_at}
          </div>
          <p className="text-xs text-slate-400 max-w-2xl">
            Pool schedules and court assignments on {platformLabel(t.platform)} typically post Wednesday or Thursday
            evening before tip-off. Always verify final game times directly on the operator bracket link.
          </p>
        </div>
        {operatorProgram && (
          <Link
            href={`/programs/${operatorProgram.slug}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400/50 text-xs font-semibold shrink-0 transition"
          >
            <Info className="w-3.5 h-3.5" /> View {operatorProgram.short_name} Profile
          </Link>
        )}
      </section>

      {/* Related Tournaments */}
      {(relatedAtVenue.length > 0 || relatedSameRegion.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {relatedAtVenue.length > 0 && (
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h2 className="font-display italic font-extrabold text-xl text-white">
                MORE UPCOMING AT {(venue?.short_name || t.venue_name).toUpperCase()}
              </h2>
              <div className="space-y-2">
                {relatedAtVenue.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/tournaments/${rel.slug}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/45 px-3.5 py-2.5 transition group"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-cyan-300 tabular-nums">
                        {formatDateRange(rel.start_date, rel.end_date)}
                      </div>
                      <div className="font-bold text-sm text-white group-hover:text-amber-300 truncate transition">
                        {rel.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {rel.genders} · Grades {rel.grades}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {relatedSameRegion.length > 0 && (
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h2 className="font-display italic font-extrabold text-xl text-white">
                MORE UPCOMING IN {t.region.toUpperCase()}
              </h2>
              <div className="space-y-2">
                {relatedSameRegion.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/tournaments/${rel.slug}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400/45 px-3.5 py-2.5 transition group"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-cyan-300 tabular-nums">
                        {formatDateRange(rel.start_date, rel.end_date)}
                      </div>
                      <div className="font-bold text-sm text-white group-hover:text-cyan-300 truncate transition">
                        {rel.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {rel.venue_name} · {rel.genders} · Grades {rel.grades}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
