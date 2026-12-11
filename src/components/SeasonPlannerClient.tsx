"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookmarkCheck,
  Calendar,
  CalendarPlus,
  Car,
  Check,
  ClipboardList,
  Coffee,
  Copy,
  DollarSign,
  Edit3,
  ExternalLink,
  Eye,
  Heart,
  Link2,
  MapPin,
  Plus,
  Rss,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import type { LeagueRow, TournamentRow, VenueRow } from "@/lib/db";
import {
  findDateConflicts,
  formatDateRange,
  formatGradeLabel,
  pacificTodayIso,
  parseEntryFeeRange,
  parseGameGuaranteeCount,
} from "@/lib/hoops-utils";
import { googleMapsUrl, platformLabel } from "@/lib/venues";
import { getSavedEventSlugs, setSavedEventSlugs } from "@/lib/family-store";

interface SeasonPlannerClientProps {
  tournaments: TournamentRow[];
  leagues: LeagueRow[];
  venuesBySlug: Record<string, VenueRow>;
}

const STARTER_TEMPLATES = [
  {
    id: "eastside-winter",
    label: "Eastside Winter Feeder + Qualifiers",
    title: "Eastside 6th Select — Winter 2026–27",
    league: "eastside-travel-league",
    note: "Regular ETL weekends Dec–Feb plus 3 WA State Qualifier tournaments.",
    events: [
      "hoopsource-winterfest-shootout-2026",
      "king-holiday-hoopfest-girls-2027",
      "presidents-day-feeder-frenzy-2027",
      "etl-championship-tournament-2027",
    ],
  },
  {
    id: "spring-aau",
    label: "Spring AAU Puget Sound 4-Pack",
    title: "Puget Sound Spring AAU — 2027",
    league: "",
    note: "4 Puget Sound spring weekends — zero date overlaps.",
    events: [
      "syb-pnw-power-play-2027",
      "syb-spring-showdown-2027",
      "nw-premier-invitational-2027",
      "syb-memorial-weekend-main-event-2027",
    ],
  },
];

export function SeasonPlannerClient({ tournaments, leagues, venuesBySlug }: SeasonPlannerClientProps) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [selectedLeagueSlug, setSelectedLeagueSlug] = useState("");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"builder" | "shared">("builder");
  const [hydrated, setHydrated] = useState(false);

  // Picker filters
  const [pickerGender, setPickerGender] = useState<"all" | "Girls" | "Boys">("all");
  const [pickerGrade, setPickerGrade] = useState("all");
  const [pickerSeason, setPickerSeason] = useState<"all" | "qualifiers" | "winter_select" | "spring_summer">("all");
  const [pickerRegion, setPickerRegion] = useState("all");
  const [pickerQuery, setPickerQuery] = useState("");

  // Copy & Pin feedback
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedFeed, setCopiedFeed] = useState(false);
  const [pinnedAllMsg, setPinnedAllMsg] = useState(false);

  const validSlugs = useMemo(() => new Set(tournaments.map((t) => t.slug)), [tournaments]);
  const validLeagues = useMemo(() => new Set(leagues.map((l) => l.slug)), [leagues]);
  const regions = useMemo(() => [...new Set(tournaments.map((t) => t.region))].sort(), [tournaments]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawEvents = (params.get("events") || "")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => validSlugs.has(s));
    const rawTitle = (params.get("title") || "").trim().slice(0, 80);
    const rawLeague = (params.get("league") || "").trim();
    const rawNote = (params.get("note") || "").trim().slice(0, 220);
    const forceEdit = params.get("edit") === "1";

    if (rawTitle) setTitle(rawTitle);
    if (rawNote) setNote(rawNote);
    if (rawLeague && validLeagues.has(rawLeague)) setSelectedLeagueSlug(rawLeague);
    if (rawEvents.length > 0) setSelectedSlugs([...new Set(rawEvents)]);

    if ((rawEvents.length > 0 || (rawLeague && validLeagues.has(rawLeague))) && !forceEdit) {
      setViewMode("shared");
    } else {
      setViewMode("builder");
    }
    setHydrated(true);
  }, [validSlugs, validLeagues]);

  const selectedTournaments = useMemo(
    () =>
      tournaments
        .filter((t) => selectedSlugs.includes(t.slug))
        .sort((a, b) => a.start_date.localeCompare(b.start_date)),
    [tournaments, selectedSlugs]
  );

  const selectedLeague = useMemo(
    () => leagues.find((l) => l.slug === selectedLeagueSlug) || null,
    [leagues, selectedLeagueSlug]
  );

  const conflicts = useMemo(() => findDateConflicts(selectedTournaments), [selectedTournaments]);
  const conflictSlugSet = useMemo(() => {
    const set = new Set<string>();
    for (const c of conflicts) {
      set.add(c.a.slug);
      set.add(c.b.slug);
    }
    return set;
  }, [conflicts]);

  const metrics = useMemo(() => {
    let minBudget = 0;
    let maxBudget = 0;
    let pricedCount = 0;
    let totalGames = 0;
    let qualifiers = 0;
    let aauCount = 0;
    const uniqueVenues = new Set<string>();

    for (const t of selectedTournaments) {
      if (t.is_state_qualifier === 1) qualifiers += 1;
      if (t.aau_required === 1) aauCount += 1;
      uniqueVenues.add(t.primary_venue_slug || t.venue_name);
      const g = parseGameGuaranteeCount(t.game_guarantee);
      if (g) totalGames += g;
      const fee = parseEntryFeeRange(t.entry_fee_note);
      if (fee) {
        minBudget += fee.min;
        maxBudget += fee.max;
        pricedCount += 1;
      }
    }

    return { minBudget, maxBudget, pricedCount, totalGames, qualifiers, aauCount, uniqueVenues: uniqueVenues.size };
  }, [selectedTournaments]);

  const today = pacificTodayIso();
  const pickerList = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return tournaments.filter((t) => {
      if (t.end_date < today && !selectedSlugs.includes(t.slug)) return false;
      if (pickerGender === "Girls" && !t.genders.toLowerCase().includes("girl")) return false;
      if (pickerGender === "Boys" && !t.genders.toLowerCase().includes("boy")) return false;
      if (pickerGrade !== "all") {
        if (pickerGrade === "hs") {
          if (t.max_grade < 9) return false;
        } else {
          const g = parseInt(pickerGrade, 10);
          if (g < t.min_grade || g > t.max_grade) return false;
        }
      }
      if (pickerSeason === "qualifiers" && t.is_state_qualifier !== 1) return false;
      if (pickerSeason === "winter_select" && t.season_type !== "winter_select") return false;
      if (pickerSeason === "spring_summer" && t.season_type === "winter_select") return false;
      if (pickerRegion !== "all" && t.region !== pickerRegion) return false;
      if (q) {
        const hay = `${t.name} ${t.operator_name} ${t.venue_name} ${t.city} ${t.region}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tournaments, today, selectedSlugs, pickerGender, pickerGrade, pickerSeason, pickerRegion, pickerQuery]);

  function buildShareUrl(includeEdit = false): string {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://pnwhoops.ai";
    const url = new URL("/season", origin);
    if (title.trim()) url.searchParams.set("title", title.trim().slice(0, 80));
    if (selectedLeagueSlug) url.searchParams.set("league", selectedLeagueSlug);
    if (selectedSlugs.length > 0) url.searchParams.set("events", selectedSlugs.join(","));
    if (note.trim()) url.searchParams.set("note", note.trim().slice(0, 220));
    if (includeEdit) url.searchParams.set("edit", "1");
    return url.toString();
  }

  const calendarPaths = useMemo(() => {
    if (selectedSlugs.length === 0) return null;
    const params = new URLSearchParams();
    params.set("slugs", selectedSlugs.join(","));
    if (title.trim()) params.set("title", title.trim().slice(0, 60));
    const subscribePath = `/api/calendar/my-family?${params.toString()}`;
    params.set("download", "1");
    const downloadPath = `/api/calendar/my-family?${params.toString()}`;
    return { subscribePath, downloadPath };
  }, [selectedSlugs, title]);

  function toggleSlug(slug: string) {
    setSelectedSlugs((cur) => (cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug]));
  }

  function applyTemplate(tpl: (typeof STARTER_TEMPLATES)[number]) {
    setTitle(tpl.title);
    setSelectedLeagueSlug(tpl.league);
    setNote(tpl.note);
    setSelectedSlugs(tpl.events.filter((s) => validSlugs.has(s)));
  }

  function copyShareLink() {
    const shareUrl = buildShareUrl(false);
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
    });
  }

  function copyCalendarFeedUrl() {
    if (!calendarPaths) return;
    const full = `${window.location.origin}${calendarPaths.subscribePath}`;
    navigator.clipboard.writeText(full).then(() => {
      setCopiedFeed(true);
      setTimeout(() => setCopiedFeed(false), 2400);
    });
  }

  function copyWhatsAppSummary() {
    const shareUrl = buildShareUrl(false);
    const lines: string[] = [];
    lines.push(title.trim() ? `🏀 ${title.trim()}` : "🏀 Team Basketball Season Schedule");
    if (note.trim()) lines.push(note.trim());
    if (selectedLeague) {
      lines.push(`• Winter League: ${selectedLeague.name} (${selectedLeague.season_window})`);
    }
    if (selectedTournaments.length > 0) {
      lines.push("");
      lines.push("Tournaments:");
      for (const t of selectedTournaments) {
        const qual = t.is_state_qualifier === 1 ? " [WA State Qualifier]" : "";
        lines.push(`• ${formatDateRange(t.start_date, t.end_date)} — ${t.name} @ ${t.venue_name} (${t.city})${qual}`);
      }
    }
    lines.push("");
    lines.push(`Full schedule, gym parking & gate fees, and calendar subscribe link:\n${shareUrl}`);
    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2400);
    });
  }

  function pinAllToMyFamily() {
    if (selectedSlugs.length === 0) return;
    const merged = [...getSavedEventSlugs(), ...selectedSlugs];
    setSavedEventSlugs(merged);
    setPinnedAllMsg(true);
    setTimeout(() => setPinnedAllMsg(false), 3000);
  }

  const webcalHref =
    calendarPaths && typeof window !== "undefined"
      ? `webcal://${window.location.host}${calendarPaths.subscribePath}`
      : calendarPaths?.subscribePath || "#";

  const hasPlan = selectedTournaments.length > 0 || Boolean(selectedLeague);

  if (!hydrated) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
        Loading Team Season Planner...
      </div>
    );
  }

  // ==================== SHARED PARENT PACKET VIEW ====================
  if (viewMode === "shared" && hasPlan) {
    return (
      <div className="space-y-6">
        {/* Shared Packet Header */}
        <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-emerald-500/30">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-amber-400 to-cyan-400" />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <ClipboardList className="w-3.5 h-3.5" />
                Shareable Team Season Hub · Zero Player Data
              </div>
              <h1 className="font-display italic font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-[0.95]">
                {(title.trim() || "TEAM BASKETBALL SEASON HUB").toUpperCase()}
              </h1>
              {note.trim() && <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{note.trim()}</p>}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 pt-1">
                <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 font-semibold">
                  {selectedTournaments.length} {selectedTournaments.length === 1 ? "Tournament" : "Tournaments"}
                </span>
                {metrics.qualifiers > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold">
                    {metrics.qualifiers} WA State {metrics.qualifiers === 1 ? "Qualifier" : "Qualifiers"}
                  </span>
                )}
                {metrics.totalGames > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-cyan-200 font-semibold">
                    ~{metrics.totalGames}+ Guaranteed Games
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
                  {metrics.aauCount > 0 ? `AAU Card Needed (${metrics.aauCount} event${metrics.aauCount === 1 ? "" : "s"})` : "No AAU Card Required"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {calendarPaths && (
                <>
                  <a
                    href={webcalHref}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs sm:text-sm font-extrabold transition"
                  >
                    <Rss className="w-4 h-4" />
                    Subscribe Live Calendar
                  </a>
                  <a
                    href={calendarPaths.downloadPath}
                    download="pnw-hoops-team-season.ics"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 text-xs sm:text-sm font-semibold transition"
                  >
                    <CalendarPlus className="w-4 h-4" /> .ics
                  </a>
                </>
              )}
              <button
                type="button"
                onClick={pinAllToMyFamily}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/25 text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                {pinnedAllMsg ? <BookmarkCheck className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
                {pinnedAllMsg ? "Pinned to My Family!" : "Pin All to My Family"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("builder")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                <Edit3 className="w-4 h-4" /> Customize Plan
              </button>
            </div>
          </div>

          {/* Copy / Share Strip */}
          <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-400">
              Bookmark this link for tournament weekend brackets, gym parking hacks, and spectator gate fees.
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyShareLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400/50 font-semibold cursor-pointer transition"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
                {copiedLink ? "Link Copied!" : "Copy Team Link"}
              </button>
              {calendarPaths && (
                <button
                  type="button"
                  onClick={copyCalendarFeedUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-400/50 font-semibold cursor-pointer transition"
                >
                  {copiedFeed ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedFeed ? "Feed URL Copied!" : "Copy Google Cal URL"}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Winter League Anchor Card */}
        {selectedLeague && (
          <section className="glass-panel rounded-2xl p-5 border-emerald-500/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" /> Winter League Anchor · {selectedLeague.season_window}
              </div>
              <h2 className="font-display italic font-extrabold text-2xl text-white">{selectedLeague.name}</h2>
              <p className="text-xs text-slate-300 max-w-3xl">{selectedLeague.summary}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {selectedLeague.schedule_url && (
                <a
                  href={selectedLeague.schedule_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-400 hover:text-slate-950 text-xs font-bold transition"
                >
                  Live League Schedule <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {selectedLeague.standings_url && selectedLeague.standings_url !== selectedLeague.schedule_url && (
                <a
                  href={selectedLeague.standings_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 text-xs font-semibold transition"
                >
                  Standings <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </section>
        )}

        {/* Tournament Timeline with Inline Gym Survival Info */}
        <section className="space-y-4">
          {selectedTournaments.map((t, index) => {
            const venue = t.primary_venue_slug ? venuesBySlug[t.primary_venue_slug] : null;
            const primaryUrl = t.schedule_url || t.registration_url || t.source_url;
            const mapHref = venue
              ? googleMapsUrl(venue.name, venue.address, `${venue.city}, ${venue.state}`)
              : googleMapsUrl(t.venue_name, null, `${t.city}, ${t.state}`);

            return (
              <article
                key={t.slug}
                className="glass-panel rounded-2xl p-5 space-y-4 border-slate-800 hover:border-amber-400/40 transition"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-slate-900 border border-slate-700 text-slate-300 tabular-nums">
                        #{index + 1}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateRange(t.start_date, t.end_date)}
                      </span>
                      {t.is_state_qualifier === 1 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-400/40">
                          <Award className="w-2.5 h-2.5" /> State Qualifier
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-900 border border-slate-700 text-slate-300">
                        {platformLabel(t.platform)}
                      </span>
                    </div>

                    <Link href={`/tournaments/${t.slug}`} className="group inline-block">
                      <h3 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white group-hover:text-amber-300 transition leading-tight">
                        {t.name}
                      </h3>
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
                      <span>{t.operator_name}</span>
                      <span className="text-slate-600">·</span>
                      <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                        <MapPin className="w-3.5 h-3.5" />
                        {venue ? `${venue.name} (${venue.city})` : `${t.venue_name} (${t.city})`}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span>{t.game_guarantee}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {primaryUrl && (
                      <a
                        href={primaryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs font-extrabold transition"
                      >
                        {t.platform === "tourney_machine" ? "Tourney Machine" : "Brackets / Info"}{" "}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {mapHref && (
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400/50 text-xs font-semibold transition"
                      >
                        Directions ↗
                      </a>
                    )}
                    {venue && (
                      <Link
                        href={`/venues/${venue.slug}`}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-400/50 text-xs font-semibold transition"
                      >
                        Gym Guide
                      </Link>
                    )}
                  </div>
                </div>

                {/* Parent Survival Mini-Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-3 border-t border-slate-800/80 text-xs">
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800/90 px-3 py-2.5 space-y-1">
                    <div className="font-bold text-[11px] uppercase tracking-wider text-amber-300 flex items-center gap-1">
                      <Ticket className="w-3 h-3" /> Spectator Gate
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {t.gate_fee_note || venue?.admission_notes || "Check operator site for gate fee."}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800/90 px-3 py-2.5 space-y-1">
                    <div className="font-bold text-[11px] uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                      <Car className="w-3 h-3" /> Parking &amp; Arrival
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {venue?.parking_notes || `${t.venue_name}, ${t.city}, ${t.state}. Arrive 20–30 min early.`}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800/90 px-3 py-2.5 space-y-1">
                    <div className="font-bold text-[11px] uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                      <Coffee className="w-3 h-3" /> Between-Game Coffee &amp; Food
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {venue?.coffee_food_notes || "Check nearby coffee & lunch spots on Google Maps."}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  // ==================== COACH BUILDER MODE ====================
  return (
    <div className="space-y-6">
      {/* Builder Hero */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-cyan-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs font-bold uppercase tracking-wider">
              <ClipboardList className="w-3.5 h-3.5" />
              For Coaches, Team Managers &amp; AAU Directors · Zero Login Required
            </div>
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              TEAM SEASON <span className="text-cyan-400">PLANNER</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Build your team&rsquo;s winter feeder or spring AAU tournament schedule in 60 seconds — auto-check date
              conflicts, WA State Qualifier count, and estimated entry budget, then drop{" "}
              <strong className="text-white">one shareable link</strong> into TeamSnap, GameChanger, or WhatsApp so
              every parent has brackets, gym parking, gate fees, and a live subscribable calendar.
            </p>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
              Try a Starter Template:
            </span>
            {STARTER_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-amber-400/50 text-xs font-semibold text-amber-200 transition cursor-pointer text-left"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                {tpl.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Team Details & Live Analytics Bar */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Team / Schedule Label (No Player Names)
            </label>
            <input
              type="text"
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Issaquah 6th Girls Select — Winter 2026–27"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Optional Winter Feeder League
            </label>
            <select
              value={selectedLeagueSlug}
              onChange={(e) => setSelectedLeagueSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="">No League Selected (Tournaments Only)</option>
              {leagues.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.name} ({l.region})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Optional Parent Note (220 chars max)
            </label>
            <input
              type="text"
              maxLength={220}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Bring both jerseys & $15 cash for gate fees."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Live Coach Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-slate-800/80 tabular-nums">
          <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-3 py-2.5 text-center">
            <div className="font-display italic font-extrabold text-2xl text-white">{selectedTournaments.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Tournaments</div>
          </div>
          <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-3 py-2.5 text-center">
            <div className="font-display italic font-extrabold text-2xl text-cyan-300">
              {metrics.totalGames > 0 ? `${metrics.totalGames}+` : "0"}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Est. Games</div>
          </div>
          <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-3 py-2.5 text-center">
            <div className="font-display italic font-extrabold text-2xl text-amber-400">{metrics.qualifiers}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">State Qualifiers</div>
          </div>
          <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-3 py-2.5 text-center">
            <div className="font-display italic font-extrabold text-xl sm:text-2xl text-emerald-400">
              {metrics.pricedCount > 0
                ? metrics.minBudget === metrics.maxBudget
                  ? `$${metrics.minBudget.toLocaleString()}`
                  : `$${metrics.minBudget.toLocaleString()}–$${metrics.maxBudget.toLocaleString()}`
                : metrics.uniqueVenues}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              {metrics.pricedCount > 0 ? "Est. Entry Budget" : "Unique Venues"}
            </div>
          </div>
          <div className="rounded-xl bg-slate-950/85 border border-slate-800 px-3 py-2.5 text-center col-span-2 sm:col-span-1">
            <div className="font-display italic font-extrabold text-xl sm:text-2xl text-slate-200">
              {metrics.aauCount > 0 ? `${metrics.aauCount} AAU` : "No AAU"}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Card Requirement</div>
          </div>
        </div>

        {/* Date Conflict Alert */}
        {conflicts.length > 0 && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-400/45 px-4 py-3 text-xs text-rose-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white">Weekend Date Overlap Detected:</strong>{" "}
              {conflicts.map((c, idx) => (
                <span key={`${c.a.slug}-${c.b.slug}`}>
                  {idx > 0 ? " · " : ""}
                  <strong>{c.a.name}</strong> overlaps <strong>{c.b.name}</strong> (
                  {formatDateRange(c.a.start_date, c.a.end_date)})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Share & Export Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!hasPlan}
              onClick={copyShareLink}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 disabled:opacity-40 text-xs sm:text-sm font-extrabold transition cursor-pointer disabled:cursor-not-allowed"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
              {copiedLink ? "Shareable Parent Link Copied!" : "Copy Shareable Parent Link"}
            </button>

            <button
              type="button"
              disabled={!hasPlan}
              onClick={copyWhatsAppSummary}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-40 text-xs sm:text-sm font-bold transition cursor-pointer disabled:cursor-not-allowed"
            >
              {copiedText ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedText ? "Copied for TeamSnap / WhatsApp!" : "Copy Text Summary"}
            </button>

            <button
              type="button"
              disabled={!hasPlan}
              onClick={() => setViewMode("shared")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400/50 disabled:opacity-40 text-xs sm:text-sm font-semibold transition cursor-pointer disabled:cursor-not-allowed"
            >
              <Eye className="w-4 h-4" /> Preview Parent View
            </button>
          </div>

          {calendarPaths && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={webcalHref}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 hover:bg-cyan-500/25 text-xs font-bold transition"
              >
                <Rss className="w-3.5 h-3.5" /> Subscribe Live Cal
              </a>
              <a
                href={calendarPaths.downloadPath}
                download="pnw-hoops-team-season.ics"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400/50 text-xs font-semibold transition"
              >
                <CalendarPlus className="w-3.5 h-3.5" /> Download .ics
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Main 2-Column Picker + Selected Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Tournament Picker */}
        <section className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white">
              1. PICK TOURNAMENTS ({pickerList.length})
            </h2>
            <div className="inline-flex items-center rounded-xl bg-slate-950 border border-slate-800 p-0.5">
              {(["all", "Girls", "Boys"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setPickerGender(g)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                    pickerGender === g ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {g === "all" ? "All" : g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search tournament, gym, city..."
                className="w-full pl-8 pr-7 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              {pickerQuery && (
                <button
                  type="button"
                  onClick={() => setPickerQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={pickerSeason}
              onChange={(e) => setPickerSeason(e.target.value as typeof pickerSeason)}
              className="px-2.5 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs text-slate-200"
            >
              <option value="all">All Seasons</option>
              <option value="qualifiers">WA State Qualifiers</option>
              <option value="winter_select">Winter Select</option>
              <option value="spring_summer">Spring / Summer AAU</option>
            </select>

            <select
              value={pickerGrade}
              onChange={(e) => setPickerGrade(e.target.value)}
              className="px-2.5 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs text-slate-200"
            >
              <option value="all">All Grades</option>
              {["3", "4", "5", "6", "7", "8"].map((g) => (
                <option key={g} value={g}>
                  {formatGradeLabel(g)}
                </option>
              ))}
              <option value="hs">HS (9th–12th)</option>
            </select>

            <select
              value={pickerRegion}
              onChange={(e) => setPickerRegion(e.target.value)}
              className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs text-slate-200"
            >
              <option value="all">All WA Regions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {pickerList.map((t) => {
              const isAdded = selectedSlugs.includes(t.slug);
              return (
                <div
                  key={t.slug}
                  className={`rounded-xl p-3.5 border flex items-center justify-between gap-3 transition ${
                    isAdded
                      ? "bg-emerald-500/10 border-emerald-400/45"
                      : "bg-slate-900/75 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-bold text-cyan-300 tabular-nums">
                        {formatDateRange(t.start_date, t.end_date)}
                      </span>
                      {t.is_state_qualifier === 1 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">
                          Qualifier
                        </span>
                      )}
                      <span className="text-slate-400">
                        {t.genders} · Grades {t.grades}
                      </span>
                    </div>
                    <Link
                      href={`/tournaments/${t.slug}`}
                      className="font-bold text-sm text-white hover:text-amber-300 block truncate transition"
                    >
                      {t.name}
                    </Link>
                    <div className="text-[11px] text-slate-400 truncate">
                      {t.venue_name} ({t.city}) · {t.entry_fee_note || t.game_guarantee}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSlug(t.slug)}
                    className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      isAdded
                        ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-rose-500/20 hover:border-rose-400/50 hover:text-rose-200"
                        : "bg-slate-950 border-slate-700 text-amber-300 hover:bg-amber-400 hover:text-slate-950 hover:border-amber-400"
                    }`}
                  >
                    {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    {isAdded ? "Added" : "Add"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Selected Schedule Summary */}
        <section className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display italic font-extrabold text-2xl text-white">
              2. YOUR SEASON LINEUP ({selectedTournaments.length})
            </h2>
            {selectedSlugs.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedSlugs([])}
                className="text-xs text-slate-400 hover:text-rose-300 cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {selectedLeague && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/35 p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Winter League</div>
                <div className="font-bold text-sm text-white truncate">{selectedLeague.name}</div>
                <div className="text-[11px] text-slate-400">{selectedLeague.season_window}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeagueSlug("")}
                className="text-slate-400 hover:text-rose-300 p-1 cursor-pointer"
                aria-label="Remove league"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {selectedTournaments.length === 0 ? (
            <div className="rounded-xl bg-slate-900/70 border border-dashed border-slate-700 p-6 text-center space-y-2">
              <DollarSign className="w-6 h-6 text-slate-500 mx-auto" />
              <div className="text-sm font-semibold text-slate-300">No tournaments selected yet</div>
              <p className="text-xs text-slate-400">
                Click <strong>Add</strong> on any tournament on the left — or load one of the starter templates above —
                to build your shareable parent season packet.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {selectedTournaments.map((t, idx) => {
                const hasConflict = conflictSlugSet.has(t.slug);
                return (
                  <div
                    key={t.slug}
                    className={`rounded-xl p-3.5 border flex items-start justify-between gap-3 ${
                      hasConflict
                        ? "bg-rose-500/10 border-rose-400/45"
                        : "bg-slate-900/80 border-slate-800"
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-bold text-slate-400 tabular-nums">#{idx + 1}</span>
                        <span className="font-bold text-cyan-300 tabular-nums">
                          {formatDateRange(t.start_date, t.end_date)}
                        </span>
                        {hasConflict && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 font-bold text-[10px]">
                            Overlap
                          </span>
                        )}
                        {t.is_state_qualifier === 1 && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">
                            Qualifier
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-sm text-white leading-snug">{t.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {t.venue_name} ({t.city}) · {t.entry_fee_note || t.game_guarantee}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSlug(t.slug)}
                      className="text-slate-400 hover:text-rose-300 p-1 shrink-0 cursor-pointer"
                      aria-label={`Remove ${t.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 text-[11px] text-slate-400 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-200">Zero Youth PII:</strong> Share links encode tournament slugs &amp; your
              public team label directly in the URL — nothing is stored on our servers and no player names are ever
              collected.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
