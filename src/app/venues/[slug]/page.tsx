import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Calendar,
  CalendarPlus,
  Car,
  Coffee,
  ExternalLink,
  Info,
  MapPin,
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import { getVenueDetail } from "@/lib/queries";
import { googleMapsUrl, platformLabel } from "@/lib/venues";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const detail = getVenueDetail(slug);
  if (!detail) return { title: "Basketball Gym Guide" };
  const { venue, tournaments } = detail;
  const title = `${venue.name} (${venue.city}, ${venue.state}) Basketball Gym Guide`;
  const description = `${venue.name} (${venue.address}, ${venue.city}, ${venue.state}) — ${venue.court_count} courts, parking tips, spectator gate fees, nearby coffee/food, and ${tournaments.length} tracked 2026–27 youth basketball tournaments.`;
  return {
    title,
    description,
    alternates: { canonical: `/venues/${venue.slug}` },
    openGraph: {
      title: `${title} | PNW Hoops`,
      description,
      url: `https://pnwhoops.ai/venues/${venue.slug}`,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${venue.name} — PNW Hoops` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PNW Hoops`,
      description,
      images: ["/opengraph-image"],
    },
  };
}

function formatDateRange(startIso: string, endIso: string): string {
  const s = new Date(`${startIso}T12:00:00Z`);
  const e = new Date(`${endIso}T12:00:00Z`);
  if (Number.isNaN(s.getTime())) return startIso;
  const monShort = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
  if (startIso === endIso) return `${monShort.format(s)} ${s.getUTCDate()}, ${s.getUTCFullYear()}`;
  if (s.getUTCMonth() === e.getUTCMonth()) {
    return `${monShort.format(s)} ${s.getUTCDate()}–${e.getUTCDate()}, ${s.getUTCFullYear()}`;
  }
  return `${monShort.format(s)} ${s.getUTCDate()} – ${monShort.format(e)} ${e.getUTCDate()}, ${e.getUTCFullYear()}`;
}

export default async function VenueDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = getVenueDetail(slug);
  if (!detail) notFound();

  const { venue, tournaments, programs } = detail;
  const mapHref = googleMapsUrl(venue.name, venue.address, `${venue.city}, ${venue.state}`);
  const today = new Date().toISOString().slice(0, 10);
  const upcomingCount = tournaments.filter((t) => t.end_date >= today).length;

  const venueJsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsActivityLocation",
    name: venue.name,
    url: `https://pnwhoops.ai/venues/${venue.slug}`,
    description: `${venue.court_count}-court youth basketball venue in ${venue.city}, ${venue.state}. ${venue.amenities_notes}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: venue.address,
      addressLocality: venue.city,
      addressRegion: venue.state,
      addressCountry: "US",
    },
    ...(venue.lat && venue.lng
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: venue.lat,
            longitude: venue.lng,
          },
        }
      : {}),
    event: tournaments.slice(0, 10).map((t) => ({
      "@type": "SportsEvent",
      name: t.name,
      sport: "Basketball",
      url: `https://pnwhoops.ai/tournaments/${t.slug}`,
      startDate: t.start_date,
      endDate: t.end_date,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      image: ["https://pnwhoops.ai/opengraph-image"],
      description: `${t.genders} · Grades ${t.grades} · ${t.divisions}. ${t.summary}`,
      location: {
        "@type": "Place",
        name: venue.name,
        address: {
          "@type": "PostalAddress",
          streetAddress: venue.address,
          addressLocality: venue.city,
          addressRegion: venue.state,
          addressCountry: "US",
        },
      },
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
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(venueJsonLd) }} />
      <div className="flex items-center gap-3 text-xs font-semibold">
        <Link href="/venues" className="text-slate-400 hover:text-amber-300 inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Puget Sound Gym Guides
        </Link>
      </div>

      {/* Hero */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5" />
              {venue.region} · {venue.city}, {venue.state}
            </div>
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              {venue.name.toUpperCase()}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{venue.amenities_notes}</p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
              {mapHref && (
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold hover:bg-amber-300 transition"
                >
                  <MapPin className="w-3.5 h-3.5" /> Directions ({venue.address}) ↗
                </a>
              )}
              {venue.website_url && (
                <a
                  href={venue.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 font-semibold transition"
                >
                  Official Facility Site <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0 tabular-nums">
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-amber-400">{venue.court_count}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Courts</div>
            </div>
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-cyan-300">{upcomingCount}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Upcoming</div>
            </div>
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-emerald-400">{programs.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Home Clubs</div>
            </div>
          </div>
        </div>
      </section>

      {/* Parent Survival Tips Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <h2 className="font-display italic font-extrabold text-xl text-white flex items-center gap-2">
            <Car className="w-5 h-5 text-cyan-400" />
            PARKING &amp; ARRIVAL
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{venue.parking_notes}</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <h2 className="font-display italic font-extrabold text-xl text-white flex items-center gap-2">
            <Ticket className="w-5 h-5 text-amber-400" />
            SPECTATOR GATE FEES
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{venue.admission_notes}</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <h2 className="font-display italic font-extrabold text-xl text-white flex items-center gap-2">
            <Coffee className="w-5 h-5 text-emerald-400" />
            COFFEE &amp; BETWEEN-GAME FOOD
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{venue.coffee_food_notes}</p>
        </div>
      </section>

      <SponsorSlot slot="venue_strip" region={venue.region} />

      {/* Scheduled Tournaments at this Gym */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            2026–27 TOURNAMENTS AT {venue.short_name.toUpperCase()} ({tournaments.length})
          </h2>
          <Link href="/" className="text-xs font-semibold text-amber-300 hover:underline">
            Explore Full WA Calendar →
          </Link>
        </div>

        {tournaments.length === 0 ? (
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-6 text-center text-sm text-slate-400">
            <Info className="w-5 h-5 text-slate-500 mx-auto mb-2" />
            Primary league &amp; overflow tournament gym — check the main Tournament Finder for weekend assignments.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {tournaments.map((t) => {
              const link = t.schedule_url || t.registration_url || t.source_url;
              return (
                <div
                  key={t.slug}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/40 p-4 flex flex-col justify-between gap-3 transition"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-cyan-300 tabular-nums inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateRange(t.start_date, t.end_date)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {t.is_state_qualifier === 1 && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 inline-flex items-center gap-1">
                            <Award className="w-2.5 h-2.5" /> Qualifier
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300">
                          {platformLabel(t.platform)}
                        </span>
                      </div>
                    </div>
                    <Link href={`/tournaments/${t.slug}`} className="group inline-block mt-1.5">
                      <h3 className="font-bold text-white group-hover:text-amber-300 text-base transition">{t.name}</h3>
                    </Link>
                    <div className="text-xs text-slate-400 mt-1">
                      {t.operator_name} · Grades {t.grades} · {t.genders} · {t.divisions}
                    </div>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">{t.summary}</p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                    {link ? (
                      <a
                        href={link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-amber-300 hover:underline font-semibold"
                      >
                        Brackets / Registration <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span />
                    )}
                    <a
                      href={`/api/calendar/tournament/${t.slug}.ics`}
                      download={`${t.slug}.ics`}
                      className="inline-flex items-center gap-1 text-cyan-400 hover:underline font-semibold"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" /> Add .ics
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Programs / Clubs anchored here */}
      {programs.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            CLUBS, FEEDERS &amp; OPERATORS USING THIS HUB ({programs.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {programs.map((p) => (
              <div key={p.slug} className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/programs/${p.slug}`} className="font-bold text-sm text-white hover:text-amber-300 transition">
                    {p.name}
                  </Link>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-amber-300 shrink-0">
                    {p.genders}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  {p.circuit} · Grades {p.grades}
                </div>
                {p.website && (
                  <a
                    href={p.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline font-semibold pt-1"
                  >
                    Official Website <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
