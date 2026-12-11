"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Car,
  Clock,
  Coffee,
  ExternalLink,
  Heart,
  MapPin,
  Radio,
  Ticket,
  Trophy,
} from "lucide-react";
import type { FamilyPreset } from "@/lib/db";
import type { WeekendSlate } from "@/lib/queries";
import {
  daysBetweenIso,
  formatDateRange,
  formatPresetSummary,
  matchesFamilyPreset,
} from "@/lib/hoops-utils";
import { googleMapsUrl, platformLabel } from "@/lib/venues";
import { getFamilyPresets, getSavedEventSlugs, toggleSavedEvent } from "@/lib/family-store";

interface ThisWeekendClientProps {
  slate: WeekendSlate;
}

export function ThisWeekendClient({ slate }: ThisWeekendClientProps) {
  const [genderFilter, setGenderFilter] = useState<"all" | "Girls" | "Boys">("all");
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [presets, setPresets] = useState<FamilyPreset[]>([]);

  useEffect(() => {
    const sync = () => {
      setSavedSlugs(getSavedEventSlugs());
      setPresets(getFamilyPresets());
    };
    sync();
    window.addEventListener("pnw-hoops-family-updated", sync);
    return () => window.removeEventListener("pnw-hoops-family-updated", sync);
  }, []);

  const activePreset = useMemo(
    () => presets.find((p) => p.id === activePresetId) || null,
    [presets, activePresetId]
  );

  const filteredWeekend = useMemo(() => {
    return slate.weekendTournaments.filter((t) => {
      if (pinnedOnly && !savedSlugs.includes(t.slug)) return false;
      if (activePreset) {
        if (!matchesFamilyPreset(t, activePreset)) return false;
      } else {
        if (genderFilter === "Girls" && !t.genders.toLowerCase().includes("girl")) return false;
        if (genderFilter === "Boys" && !t.genders.toLowerCase().includes("boy")) return false;
      }
      return true;
    });
  }, [slate.weekendTournaments, pinnedOnly, savedSlugs, activePreset, genderFilter]);

  const daysUntilStart = daysBetweenIso(slate.todayIso, slate.windowStartIso);
  const statusTag = slate.isCurrentWeekend
    ? daysUntilStart <= 0
      ? "Live This Weekend"
      : daysUntilStart === 1
        ? "Tips Off Tomorrow"
        : `This Weekend · Starts in ${daysUntilStart} Days`
    : daysUntilStart > 0
      ? `Next Active Weekend · In ${daysUntilStart} Days`
      : "Upcoming Slate";

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-emerald-500/30">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-amber-400 to-cyan-400" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              {statusTag} · {formatDateRange(slate.windowStartIso, slate.windowEndIso)}
            </div>
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              {slate.isCurrentWeekend ? (
                <>
                  THIS WEEKEND IN <span className="text-emerald-400">WA HOOPS</span>
                </>
              ) : (
                <>
                  UP NEXT IN <span className="text-emerald-400">WA HOOPS</span>
                </>
              )}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Your Thursday-night &amp; Saturday-morning game-day launchpad — direct Tourney Machine &amp; Exposure
              brackets, spectator gate fees, parking hacks, and coffee stops between pool-play games.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 shrink-0 tabular-nums">
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-emerald-400">
                {slate.weekendTournaments.length}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Weekend {slate.weekendTournaments.length === 1 ? "Tourney" : "Tourneys"}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-4 py-3 text-center">
              <div className="font-display italic font-extrabold text-3xl text-amber-400">
                {slate.activeWinterLeagues.length}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Active Winter Leagues
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Thursday-Night / Game-Day Survival Checklist */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="glass-panel rounded-xl px-4 py-3 flex items-start gap-2.5">
          <Clock className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Bracket Drop Window:</strong> Most WA operators finalize Tourney Machine &amp;
            Exposure pool schedules Wednesday–Thursday evening. Re-check court numbers Friday night.
          </div>
        </div>
        <div className="glass-panel rounded-xl px-4 py-3 flex items-start gap-2.5">
          <Ticket className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Gate Fee Tip:</strong> Carry $15–$20 cash per adult even when card/Venmo is
            accepted — cash lanes move fastest during the 8:00 AM tip-off rush.
          </div>
        </div>
        <div className="glass-panel rounded-xl px-4 py-3 flex items-start gap-2.5">
          <Car className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Parking Buffer:</strong> Multi-court complexes (Pacific Courts, EBC, Bellevue
            College) fill fast between 8:30–11:30 AM. Allow an extra 15 minutes.
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl bg-slate-950 border border-slate-800 p-0.5">
            {(["all", "Girls", "Boys"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setActivePresetId(null);
                  setGenderFilter(g);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  !activePreset && genderFilter === g
                    ? "bg-amber-400 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {g === "all" ? "Girls & Boys" : g}
              </button>
            ))}
          </div>

          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivePresetId((cur) => (cur === p.id ? null : p.id))}
              title={formatPresetSummary(p)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                activePresetId === p.id
                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                  : "bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400/50"
              }`}
            >
              <Heart className="w-3 h-3 text-amber-400" />
              {p.label}
            </button>
          ))}

          {savedSlugs.length > 0 && (
            <button
              type="button"
              onClick={() => setPinnedOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                pinnedOnly
                  ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                  : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white"
              }`}
            >
              <BookmarkCheck className="w-3.5 h-3.5" />
              My Pinned Only
            </button>
          )}
        </div>

        <Link href="/" className="text-xs font-semibold text-amber-300 hover:underline">
          Full 2026–27 Calendar →
        </Link>
      </section>

      {/* Featured Weekend Tournaments */}
      <section className="space-y-4">
        {filteredWeekend.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center space-y-2 text-slate-400">
            <p className="text-sm">No tournaments on this weekend&rsquo;s slate match that filter.</p>
            <button
              type="button"
              onClick={() => {
                setGenderFilter("all");
                setPinnedOnly(false);
                setActivePresetId(null);
              }}
              className="text-xs text-amber-300 underline font-semibold cursor-pointer"
            >
              Show all weekend events
            </button>
          </div>
        ) : (
          filteredWeekend.map((t) => {
            const venue = t.primary_venue_slug ? slate.venuesBySlug[t.primary_venue_slug] : null;
            const isSaved = savedSlugs.includes(t.slug);
            const primaryUrl = t.schedule_url || t.registration_url || t.source_url;
            const mapHref = venue
              ? googleMapsUrl(venue.name, venue.address, `${venue.city}, ${venue.state}`)
              : googleMapsUrl(t.venue_name, null, `${t.city}, ${t.state}`);

            return (
              <article
                key={t.slug}
                className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border-emerald-500/25 hover:border-amber-400/45 transition"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-bold text-cyan-300 tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateRange(t.start_date, t.end_date)}
                      </span>
                      {t.is_state_qualifier === 1 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-400/40">
                          <Award className="w-2.5 h-2.5" /> WA State Qualifier
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-900 border border-slate-700 text-slate-200">
                        {t.genders} · Grades {t.grades}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-900 border border-slate-700 text-slate-300">
                        {platformLabel(t.platform)}
                      </span>
                    </div>

                    <Link href={`/tournaments/${t.slug}`} className="group inline-block">
                      <h2 className="font-display italic font-extrabold text-3xl text-white group-hover:text-amber-300 transition leading-tight">
                        {t.name}
                      </h2>
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
                      <span>
                        Operator: <strong className="text-white">{t.operator_name}</strong>
                      </span>
                      <span className="text-slate-600">·</span>
                      {venue ? (
                        <Link
                          href={`/venues/${venue.slug}`}
                          className="inline-flex items-center gap-1 text-amber-300 hover:underline font-semibold"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          {venue.name} ({venue.city}, {venue.state})
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-400" />
                          {t.venue_name} ({t.city}, {t.state})
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Game-day action buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {primaryUrl && (
                      <a
                        href={primaryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs sm:text-sm font-extrabold transition"
                      >
                        {t.platform === "tourney_machine" ? "Tourney Machine Brackets" : "Open Brackets / Info"}{" "}
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    {mapHref && (
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/25 text-xs sm:text-sm font-bold transition"
                      >
                        <MapPin className="w-4 h-4" /> Maps ↗
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setSavedSlugs(toggleSavedEvent(t.slug))}
                      className={`inline-flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        isSaved
                          ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                          : "bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400/50"
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      {isSaved ? "Pinned" : "Pin"}
                    </button>
                  </div>
                </div>

                {/* Game-Day Survival Info Strip */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-800/80 text-xs">
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 space-y-1">
                    <div className="font-bold text-[11px] uppercase tracking-wider text-amber-300 flex items-center gap-1">
                      <Ticket className="w-3.5 h-3.5" /> Gate Fee
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {t.gate_fee_note || venue?.admission_notes || "Standard WA weekend spectator gate ($10–$15/day)."}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 space-y-1">
                    <div className="font-bold text-[11px] uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                      <Car className="w-3.5 h-3.5" /> Parking &amp; Arrival
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {venue?.parking_notes || `${t.venue_name}, ${t.city}. Plan 15–20 min arrival buffer.`}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 space-y-1">
                    <div className="font-bold text-[11px] uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                      <Coffee className="w-3.5 h-3.5" /> Between-Game Coffee &amp; Lunch
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {venue?.coffee_food_notes || "Check nearby cafes and team lunch spots on Google Maps."}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                  <Link href={`/tournaments/${t.slug}`} className="text-white hover:text-amber-300 font-semibold inline-flex items-center gap-1">
                    Full Tournament Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {venue && (
                    <Link href={`/venues/${venue.slug}`} className="text-amber-300 hover:underline font-semibold">
                      Full {venue.short_name} Gym Survival Guide →
                    </Link>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Active Winter Feeder Leagues */}
      {slate.activeWinterLeagues.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-4 border-amber-500/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-bold text-amber-400">
                Winter League Weekends (Dec – Feb)
              </div>
              <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                WEEKEND FEEDER LEAGUE SCHEDULES &amp; STANDINGS
              </h2>
            </div>
            <Link href="/leagues" className="text-xs font-semibold text-emerald-300 hover:underline">
              All Winter Leagues →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {slate.activeWinterLeagues.map((l) => (
              <div
                key={l.slug}
                className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold uppercase text-emerald-300">{l.region}</span>
                    <span className="text-slate-400">Grades {l.grades}</span>
                  </div>
                  <div className="font-bold text-sm text-white mt-0.5">{l.short_name}</div>
                  <div className="text-[11px] text-slate-400">{l.season_window}</div>
                </div>
                <div className="flex items-center gap-3 text-xs pt-2 border-t border-slate-800/80">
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
        </section>
      )}

      {/* On Deck Next Weekend */}
      {slate.nextWeekendTournaments.length > 0 && slate.nextWeekendStartIso && slate.nextWeekendEndIso && (
        <section className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400">
                On Deck Next · {formatDateRange(slate.nextWeekendStartIso, slate.nextWeekendEndIso)}
              </div>
              <h2 className="font-display italic font-extrabold text-2xl text-white">COMING UP NEXT WEEKEND</h2>
            </div>
            <Link href="/season" className="text-xs font-semibold text-cyan-300 hover:underline">
              Plan Full Season →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {slate.nextWeekendTournaments.map((t) => (
              <Link
                key={t.slug}
                href={`/tournaments/${t.slug}`}
                className="rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400/45 p-4 flex items-center justify-between gap-3 transition group"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-cyan-300 tabular-nums">
                    {formatDateRange(t.start_date, t.end_date)} · {t.city}
                  </div>
                  <div className="font-bold text-base text-white group-hover:text-amber-300 truncate transition">
                    {t.name}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {t.venue_name} · {t.genders} · Grades {t.grades}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
