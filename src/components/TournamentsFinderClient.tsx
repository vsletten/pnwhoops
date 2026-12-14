"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ClipboardList,
  Crosshair,
  ExternalLink,
  Heart,
  Link2,
  MapPin,
  Navigation,
  PlusCircle,
  Search,
  Sparkles,
  Ticket,
  Trophy,
  X,
} from "lucide-react";
import type { FamilyPreset, TournamentRow } from "@/lib/db";
import { googleMapsUrl, platformLabel, seasonTypeLabel } from "@/lib/venues";
import { getFamilyPresets, getSavedEventSlugs, toggleSavedEvent } from "@/lib/family-store";
import { formatDateRange, formatPresetSummary, pacificTodayIso } from "@/lib/hoops-utils";
import {
  estimateRoadDrive,
  formatDriveShort,
  haversineMiles,
  resolveCityCoords,
  WA_CITY_PRESETS,
  type GeoPoint,
} from "@/lib/geo";

interface TournamentsFinderClientProps {
  tournaments: TournamentRow[];
  venuesBySlug?: Record<string, { lat: number | null; lng: number | null }>;
}

function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

function monthLabel(ym: string): string {
  const d = new Date(`${ym}-15T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return ym;
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(d);
}

const GRADE_OPTIONS = [
  { id: "all", label: "All Grades (3rd–12th)" },
  { id: "3", label: "3rd Grade" },
  { id: "4", label: "4th Grade" },
  { id: "5", label: "5th Grade" },
  { id: "6", label: "6th Grade" },
  { id: "7", label: "7th Grade" },
  { id: "8", label: "8th Grade" },
  { id: "hs", label: "High School (9th–12th)" },
] as const;

export function TournamentsFinderClient({ tournaments, venuesBySlug = {} }: TournamentsFinderClientProps) {
  const [quickTab, setQuickTab] = useState<"upcoming" | "qualifiers" | "winter" | "spring_summer" | "all">("upcoming");
  const [genderFilter, setGenderFilter] = useState<"all" | "Girls" | "Boys">("all");
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [aauFilter, setAauFilter] = useState<"all" | "no_aau" | "aau">("all");
  const [query, setQuery] = useState("");
  const [fromCityId, setFromCityId] = useState<string>("");
  const [geoPoint, setGeoPoint] = useState<GeoPoint | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [radiusMiles, setRadiusMiles] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"date" | "closest">("date");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [familyPresets, setFamilyPresets] = useState<FamilyPreset[]>([]);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [urlHydrated, setUrlHydrated] = useState(false);
  const [copiedFilterLink, setCopiedFilterLink] = useState(false);

  // Submit modal state
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submissionType, setSubmissionType] = useState<"tournament" | "tryout" | "camp">("tournament");
  const [title, setTitle] = useState("");
  const [hostOrg, setHostOrg] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [venueCity, setVenueCity] = useState("");
  const [genders, setGenders] = useState("Boys & Girls");
  const [grades, setGrades] = useState("3rd–8th");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [companyHp, setCompanyHp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitDone, setSubmitDone] = useState(false);

  useEffect(() => {
    const sync = () => {
      setSavedSlugs(getSavedEventSlugs());
      setFamilyPresets(getFamilyPresets());
    };
    sync();
    window.addEventListener("pnw-hoops-family-updated", sync);
    return () => window.removeEventListener("pnw-hoops-family-updated", sync);
  }, []);

  // Hydrate filters from URL query params so filtered views are bookmarkable & shareable
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab === "upcoming" || tab === "qualifiers" || tab === "winter" || tab === "spring_summer" || tab === "all") {
      setQuickTab(tab);
    }
    const g = params.get("gender");
    if (g === "Girls" || g === "Boys") setGenderFilter(g);
    const grade = params.get("grade");
    if (grade && ["3", "4", "5", "6", "7", "8", "hs"].includes(grade)) setGradeFilter(grade);
    const m = params.get("month");
    if (m && /^\d{4}-\d{2}$/.test(m)) setMonthFilter(m);
    const r = params.get("region");
    if (r) setRegionFilter(r);
    const aau = params.get("aau");
    if (aau === "no_aau" || aau === "aau") setAauFilter(aau);
    const q = params.get("q");
    if (q) setQuery(q);
    const from = params.get("from");
    if (from && WA_CITY_PRESETS.some((c) => c.id === from)) setFromCityId(from);
    const rad = Number(params.get("radius") || "0");
    if ([15, 30, 60].includes(rad)) setRadiusMiles(rad);
    if (params.get("sort") === "closest") setSortBy("closest");
    setUrlHydrated(true);
  }, []);

  // Keep URL query params cleanly synced with active filters
  useEffect(() => {
    if (!urlHydrated) return;
    const params = new URLSearchParams();
    if (quickTab !== "upcoming") params.set("tab", quickTab);
    if (genderFilter !== "all") params.set("gender", genderFilter);
    if (gradeFilter !== "all") params.set("grade", gradeFilter);
    if (monthFilter !== "all") params.set("month", monthFilter);
    if (regionFilter !== "all") params.set("region", regionFilter);
    if (aauFilter !== "all") params.set("aau", aauFilter);
    if (query.trim()) params.set("q", query.trim());
    if (fromCityId) params.set("from", fromCityId);
    if (radiusMiles > 0) params.set("radius", String(radiusMiles));
    if (sortBy === "closest" && (fromCityId || geoPoint)) params.set("sort", "closest");
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState({}, "", nextUrl);
  }, [
    urlHydrated,
    quickTab,
    genderFilter,
    gradeFilter,
    monthFilter,
    regionFilter,
    aauFilter,
    query,
    fromCityId,
    radiusMiles,
    sortBy,
    geoPoint,
  ]);

  const userOrigin = useMemo<{ label: string; point: GeoPoint } | null>(() => {
    if (geoPoint) return { label: "My Location", point: geoPoint };
    if (fromCityId) {
      const c = WA_CITY_PRESETS.find((x) => x.id === fromCityId);
      if (c) return { label: c.label, point: { lat: c.lat, lng: c.lng } };
    }
    return null;
  }, [geoPoint, fromCityId]);

  const today = pacificTodayIso();
  const hasCustomFilter =
    quickTab !== "upcoming" ||
    genderFilter !== "all" ||
    gradeFilter !== "all" ||
    monthFilter !== "all" ||
    regionFilter !== "all" ||
    aauFilter !== "all" ||
    Boolean(userOrigin) ||
    radiusMiles > 0 ||
    query.trim().length > 0;

  function handleUseMyLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoStatus("Location unavailable — select your WA city.");
      return;
    }
    setGeoStatus("Locating (stays in browser)...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFromCityId("");
        setGeoPoint({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus(null);
      },
      () => setGeoStatus("Permission declined — pick a WA city instead."),
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  function applyPreset(preset: FamilyPreset) {
    if (activePresetId === preset.id) {
      setActivePresetId(null);
      setGenderFilter("all");
      setGradeFilter("all");
      setRegionFilter("all");
      return;
    }
    setActivePresetId(preset.id);
    setGenderFilter(preset.gender);
    setGradeFilter(preset.grade);
    setRegionFilter(regions.includes(preset.region) ? preset.region : "all");
  }

  function copyFilteredLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopiedFilterLink(true);
      setTimeout(() => setCopiedFilterLink(false), 2200);
    });
  }
  const regions = useMemo(() => [...new Set(tournaments.map((t) => t.region))].sort(), [tournaments]);
  const months = useMemo(() => [...new Set(tournaments.map((t) => monthKey(t.start_date)))].sort(), [tournaments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = tournaments
      .map((t) => {
        const venueCoord = t.primary_venue_slug ? venuesBySlug[t.primary_venue_slug] : null;
        const pt =
          venueCoord && typeof venueCoord.lat === "number" && typeof venueCoord.lng === "number"
            ? { lat: venueCoord.lat, lng: venueCoord.lng }
            : resolveCityCoords(t.city, t.region);
        const straightMiles = userOrigin && pt ? haversineMiles(userOrigin.point, pt) : null;
        const roadMiles = straightMiles !== null ? estimateRoadDrive(straightMiles).roadMiles : null;
        return { tournament: t, straightMiles, roadMiles };
      })
      .filter(({ tournament: t, roadMiles }) => {
        const isUpcoming = t.end_date >= today;
        if (quickTab === "upcoming" && !isUpcoming) return false;
        if (quickTab === "qualifiers" && (!t.is_state_qualifier || !isUpcoming)) return false;
        if (quickTab === "winter" && t.season_type !== "winter_select") return false;
        if (quickTab === "spring_summer" && t.season_type === "winter_select") return false;

        if (genderFilter === "Girls" && !t.genders.toLowerCase().includes("girl")) return false;
        if (genderFilter === "Boys" && !t.genders.toLowerCase().includes("boy")) return false;

        if (gradeFilter !== "all") {
          if (gradeFilter === "hs") {
            if (t.max_grade < 9) return false;
          } else {
            const g = parseInt(gradeFilter, 10);
            if (g < t.min_grade || g > t.max_grade) return false;
          }
        }

        if (monthFilter !== "all" && monthKey(t.start_date) !== monthFilter) return false;
        if (regionFilter !== "all" && t.region !== regionFilter) return false;

        if (aauFilter === "no_aau" && t.aau_required === 1) return false;
        if (aauFilter === "aau" && t.aau_required !== 1) return false;

        if (userOrigin && radiusMiles > 0 && (roadMiles === null || roadMiles > radiusMiles)) return false;

        if (q) {
          const hay =
            `${t.name} ${t.operator_name} ${t.venue_name} ${t.city} ${t.region} ${t.grades} ${t.genders} ${t.divisions} ${t.summary} ${platformLabel(t.platform)}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    if (sortBy === "closest" && userOrigin) {
      items.sort((a, b) => {
        const da = a.straightMiles ?? 9999;
        const db = b.straightMiles ?? 9999;
        if (da !== db) return da - db;
        return a.tournament.start_date.localeCompare(b.tournament.start_date);
      });
    }

    return items;
  }, [
    tournaments,
    venuesBySlug,
    userOrigin,
    radiusMiles,
    sortBy,
    quickTab,
    genderFilter,
    gradeFilter,
    monthFilter,
    regionFilter,
    aauFilter,
    query,
    today,
  ]);

  function handlePinToggle(slug: string) {
    const next = toggleSavedEvent(slug);
    setSavedSlugs(next);
  }

  function resetFilters() {
    setQuickTab("upcoming");
    setGenderFilter("all");
    setGradeFilter("all");
    setMonthFilter("all");
    setRegionFilter("all");
    setAauFilter("all");
    setQuery("");
    setFromCityId("");
    setGeoPoint(null);
    setGeoStatus(null);
    setRadiusMiles(0);
    setSortBy("date");
    setActivePresetId(null);
  }

  function resetModal() {
    setSubmitOpen(false);
    setSubmitDone(false);
    setSubmitError(null);
    setTitle("");
    setHostOrg("");
    setStartDate("");
    setEndDate("");
    setVenueCity("");
    setWebsiteUrl("");
    setContactEmail("");
    setNotes("");
  }

  async function handleSubmitEvent(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/tournaments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionType,
          title,
          hostOrg,
          startDate,
          endDate,
          venueCity,
          genders,
          grades,
          websiteUrl,
          contactEmail,
          notes,
          company_hp: companyHp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit right now.");
      } else {
        setSubmitDone(true);
      }
    } catch {
      setSubmitError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="space-y-6">
        {/* Filter Bar */}
        <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
          {/* Top row: Quick Tabs + Gender Pills + Submit CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "upcoming", label: "All Upcoming" },
                { id: "qualifiers", label: "WA State Qualifiers" },
                { id: "winter", label: "Winter Select" },
                { id: "spring_summer", label: "Spring & Summer AAU" },
                { id: "all", label: "Full 2026–27" },
              ].map((tab) => {
                const active = quickTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setQuickTab(tab.id as typeof quickTab)}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                      active
                        ? tab.id === "qualifiers"
                          ? "bg-amber-400/20 text-amber-300 border-amber-400/50"
                          : "bg-amber-500/20 text-amber-200 border-amber-400/50"
                        : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    {tab.id === "qualifiers" && <Award className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-amber-300" />}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* First-class Girls / Boys toggle */}
              <div className="inline-flex items-center rounded-xl bg-slate-950/90 border border-slate-800 p-0.5">
                {(["all", "Girls", "Boys"] as const).map((g) => {
                  const active = genderFilter === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGenderFilter(g)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        active
                          ? g === "Girls"
                            ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                            : g === "Boys"
                              ? "bg-cyan-500/25 text-cyan-200 border border-cyan-400/40"
                              : "bg-amber-400 text-slate-950"
                          : "text-slate-400 hover:text-white border border-transparent"
                      }`}
                    >
                      {g === "all" ? "Girls & Boys" : g}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setSubmitOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/25 text-xs sm:text-sm font-bold transition cursor-pointer shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                Submit Event / Tryout
              </button>
            </div>
          </div>

          {/* Search & Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tournament, gym, city, operator (e.g. Pacific Courts, 90TEN, Hoopfest)..."
                className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter by grade"
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-amber-400/70"
            >
              {GRADE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-amber-400/70"
            >
              <option value="all">All Months</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by region"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-amber-400/70"
            >
              <option value="all">All WA Regions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by AAU requirement"
              value={aauFilter}
              onChange={(e) => setAauFilter(e.target.value as typeof aauFilter)}
              className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-amber-400/70"
            >
              <option value="all">AAU: Any</option>
              <option value="no_aau">No AAU Card Needed</option>
              <option value="aau">AAU Required</option>
            </select>
          </div>

          {/* Near Me / Drive Distance Strip */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <Navigation className="w-3 h-3" /> Drive Radius:
            </span>
            <select
              aria-label="Calculate tournament drive distance from city"
              value={fromCityId}
              onChange={(e) => {
                setGeoPoint(null);
                setGeoStatus(null);
                setFromCityId(e.target.value);
                if (!e.target.value) {
                  setRadiusMiles(0);
                  setSortBy("date");
                }
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950/90 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="">From WA City...</option>
              {WA_CITY_PRESETS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 hover:bg-cyan-500/25 text-xs font-bold cursor-pointer transition"
              title="Calculate drive times privately in your browser"
            >
              <Crosshair className="w-3 h-3" /> Near Me
            </button>
            <select
              aria-label="Filter tournaments by max drive radius"
              disabled={!userOrigin}
              value={radiusMiles}
              onChange={(e) => setRadiusMiles(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950/90 border border-slate-700 text-xs text-slate-200 disabled:opacity-45"
            >
              <option value={0}>Any Distance</option>
              <option value={15}>≤ 15 mi</option>
              <option value={30}>≤ 30 mi</option>
              <option value={60}>≤ 60 mi</option>
            </select>
            {userOrigin && (
              <>
                <div className="inline-flex items-center rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setSortBy("date")}
                    className={`px-2 py-1 rounded-md cursor-pointer transition ${
                      sortBy === "date" ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    By Date
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy("closest")}
                    className={`px-2 py-1 rounded-md cursor-pointer transition ${
                      sortBy === "closest" ? "bg-cyan-400 text-slate-950" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Closest
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFromCityId("");
                    setGeoPoint(null);
                    setRadiusMiles(0);
                    setSortBy("date");
                  }}
                  className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" /> Clear
                </button>
              </>
            )}
            {geoStatus && <span className="text-[11px] text-amber-300">{geoStatus}</span>}
            <Link href="/venues" className="text-[11px] text-amber-300 hover:underline ml-auto font-semibold">
              Interactive Gym Map →
            </Link>
          </div>

          {/* My Household Quick-Filter Strip (when family presets exist) */}
          {familyPresets.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pb-1 border-b border-slate-800/80">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Heart className="w-3 h-3" /> My Household:
              </span>
              {familyPresets.map((p) => {
                const isActive = activePresetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p)}
                    title={formatPresetSummary(p)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      isActive
                        ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                        : "bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-amber-200"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
              <Link href="/my-family" className="text-[11px] text-cyan-400 hover:underline ml-auto">
                Edit Presets →
              </Link>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center gap-2.5">
              <span>
                Showing <strong className="text-white tabular-nums">{filtered.length}</strong> Puget Sound &amp; WA tournaments
              </span>
              {hasCustomFilter && (
                <>
                  <button
                    type="button"
                    onClick={copyFilteredLink}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 hover:bg-cyan-500/25 font-semibold text-[11px] transition cursor-pointer"
                  >
                    {copiedFilterLink ? <Check className="w-3 h-3 text-emerald-400" /> : <Link2 className="w-3 h-3" />}
                    {copiedFilterLink ? "Filtered Link Copied!" : "Share Filtered View"}
                  </button>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-[11px] text-amber-300 hover:underline font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                </>
              )}
            </div>
            <span className="text-[11px]">
              Emerald = confirmed 2026–27 dates · Amber = typical annual window · Click Pin to build your family calendar
            </span>
          </div>
        </section>

        {/* Tournament Cards */}
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
            No tournaments match those filters.{" "}
            <button type="button" onClick={resetFilters} className="text-amber-400 underline cursor-pointer font-semibold">
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filtered.map(({ tournament: t, straightMiles }) => {
              const isConfirmed = t.date_confidence === "confirmed";
              const isSaved = savedSlugs.includes(t.slug);
              const mapHref = googleMapsUrl(t.venue_name, null, `${t.city}, ${t.state}`);
              const primaryUrl = t.schedule_url || t.registration_url || t.source_url;

              return (
                <article
                  key={t.slug}
                  className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition ${
                    t.is_state_qualifier
                      ? "border-amber-500/25 hover:border-amber-400/55"
                      : "hover:border-cyan-400/40"
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top meta row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                          {formatDateRange(t.start_date, t.end_date)}
                        </div>
                        {straightMiles !== null && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-cyan-500/15 text-cyan-200 border border-cyan-400/35 tabular-nums">
                            <Navigation className="w-2.5 h-2.5" /> {formatDriveShort(straightMiles)}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {t.is_state_qualifier === 1 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/40">
                            <Award className="w-2.5 h-2.5" /> State Qualifier
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                            isConfirmed
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                              : "bg-slate-800/90 text-amber-200/90 border-amber-500/25"
                          }`}
                        >
                          {isConfirmed ? "Confirmed" : "Est. Window"}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-900 text-slate-300 border border-slate-700/80">
                          {platformLabel(t.platform)}
                        </span>
                      </div>
                    </div>

                    {/* Title & Operator + Gym */}
                    <div>
                      <Link href={`/tournaments/${t.slug}`} className="group inline-block">
                        <h3 className="font-display italic font-extrabold text-2xl text-white group-hover:text-amber-300 tracking-tight leading-tight transition">
                          {t.name}
                        </h3>
                      </Link>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 mt-1.5">
                        <span>
                          Operator: <strong className="text-slate-200">{t.operator_name}</strong>
                        </span>
                        <span>·</span>
                        {t.primary_venue_slug ? (
                          <Link
                            href={`/venues/${t.primary_venue_slug}`}
                            className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 hover:underline font-semibold"
                          >
                            <MapPin className="w-3 h-3" />
                            {t.venue_name} ({t.city})
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-500" />
                            {t.venue_name} ({t.city}, {t.state})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Basketball-native badges */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-white font-bold">
                        Grades {t.grades}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md border font-semibold ${
                          t.genders === "Girls"
                            ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
                            : t.genders === "Boys"
                              ? "bg-cyan-500/15 border-cyan-400/35 text-cyan-200"
                              : "bg-slate-900 border-slate-700 text-slate-200"
                        }`}
                      >
                        {t.genders}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-amber-200 font-medium">
                        {t.divisions}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900/70 border border-slate-800 text-slate-300">
                        {t.game_guarantee}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900/70 border border-slate-800 text-slate-400">
                        {t.aau_required === 1 ? "AAU Card Required" : "No AAU Card Needed"}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900/70 border border-slate-800 text-slate-400">
                        {seasonTypeLabel(t.season_type)}
                      </span>
                    </div>

                    {t.summary && <p className="text-xs text-slate-300 leading-relaxed">{t.summary}</p>}

                    {/* Gate fee & parking strip */}
                    {t.gate_fee_note && (
                      <div className="rounded-xl bg-slate-950/75 border border-slate-800/90 px-3 py-2 flex items-center gap-2 text-[11px] text-slate-300">
                        <Ticket className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>
                          <strong className="text-slate-200">Gate / Parking:</strong> {t.gate_fee_note}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {primaryUrl && (
                        <a
                          href={primaryUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 hover:bg-amber-400 hover:text-slate-950 text-xs font-bold transition"
                        >
                          {t.platform === "tourney_machine" ? "Tourney Machine" : "Brackets / Info"}{" "}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handlePinToggle(t.slug)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          isSaved
                            ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                            : "bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-amber-300"
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                        {isSaved ? "Pinned" : "Pin"}
                      </button>
                      <a
                        href={`/api/calendar/tournament/${t.slug}.ics`}
                        download={`${t.slug}.ics`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 text-xs font-semibold transition"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" /> .ics
                      </a>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <Link
                        href={`/tournaments/${t.slug}`}
                        className="text-white hover:text-amber-300 font-semibold inline-flex items-center gap-0.5 transition"
                      >
                        Details <ArrowRight className="w-3 h-3" />
                      </Link>
                      <Link
                        href={`/season?events=${encodeURIComponent(t.slug)}&edit=1`}
                        className="text-slate-300 hover:text-emerald-300 inline-flex items-center gap-1 transition"
                        title="Add to Coach Team Season Planner"
                      >
                        <ClipboardList className="w-3 h-3" /> Plan
                      </Link>
                      {t.primary_venue_slug && (
                        <Link
                          href={`/venues/${t.primary_venue_slug}`}
                          className="text-amber-300 hover:underline font-semibold"
                        >
                          Gym Guide
                        </Link>
                      )}
                      {mapHref && (
                        <a href={mapHref} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">
                          Map ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Submit Tournament / Tryout Modal (outside backdrop-blur cards) */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-hoops-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) resetModal();
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#0c1220] border border-amber-500/35 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2
                id="submit-hoops-title"
                className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2"
              >
                <Trophy className="w-5 h-5 text-amber-400" />
                SUBMIT A WA TOURNAMENT OR TRYOUT
              </h2>
              <button
                type="button"
                onClick={resetModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitDone ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <div className="font-bold text-lg text-white">Submitted for Verification!</div>
                <p className="text-sm text-slate-300">
                  Thanks for keeping Puget Sound youth basketball families in the loop. We&rsquo;ll verify the Tourney
                  Machine / Exposure / club link and add it to PNW Hoops for free.
                </p>
                <button
                  type="button"
                  onClick={resetModal}
                  className="mt-2 px-5 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 transition cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitEvent} className="space-y-3.5">
                <p className="text-xs text-slate-400">
                  Tournament director, feeder coordinator, AAU coach, or basketball parent? Share any WA Girls or Boys
                  event or tryout window and we&rsquo;ll list it free.
                </p>

                <input
                  type="text"
                  name="company_hp"
                  value={companyHp}
                  onChange={(e) => setCompanyHp(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "tournament", label: "Tournament" },
                      { id: "tryout", label: "Tryout Window" },
                      { id: "camp", label: "Camp / Clinic" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSubmissionType(opt.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        submissionType === opt.id
                          ? "bg-amber-500/20 text-amber-300 border-amber-400/60"
                          : "bg-slate-900 text-slate-300 border-slate-800"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {submissionType === "tournament"
                      ? "Tournament Name *"
                      : submissionType === "camp"
                        ? "Camp / Clinic Name *"
                        : "Program / Tryout Title *"}
                  </label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      submissionType === "tournament"
                        ? "e.g. Tacoma Tip-Off Classic"
                        : submissionType === "camp"
                          ? "e.g. Eastside Spring Break Shooting Camp"
                          : "e.g. Puyallup Select Spring Tryouts"
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Operator / Club Organization *
                  </label>
                  <input
                    required
                    type="text"
                    value={hostOrg}
                    onChange={(e) => setHostOrg(e.target.value)}
                    placeholder="e.g. NW All Stars, LocalHoops, Snohomish SBA"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Genders
                    </label>
                    <select
                      value={genders}
                      onChange={(e) => setGenders(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="Boys & Girls">Boys &amp; Girls</option>
                      <option value="Girls">Girls Only</option>
                      <option value="Boys">Boys Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Grades
                    </label>
                    <input
                      type="text"
                      value={grades}
                      onChange={(e) => setGrades(e.target.value)}
                      placeholder="e.g. 3rd–8th or 9th–12th"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Gym Venue &amp; City
                  </label>
                  <input
                    type="text"
                    value={venueCity}
                    onChange={(e) => setVenueCity(e.target.value)}
                    placeholder="e.g. Pacific Courts, Newcastle WA"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Official / Bracket URL
                    </label>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Your Email (optional)
                    </label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="coach@club.org"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Divisions, Gate Fees, or Notes (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. 4-game guarantee, D1 Club & D2 School, $10/day spectator gate, no AAU required..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                {submitError && (
                  <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3.5 py-2 text-xs text-rose-200">
                    {submitError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={resetModal}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 disabled:opacity-60 transition cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    {submitting ? "Sending..." : "Submit to Directory"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
