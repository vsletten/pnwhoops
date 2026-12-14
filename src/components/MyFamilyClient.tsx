"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CalendarPlus,
  Check,
  ClipboardList,
  Cloud,
  Copy,
  ExternalLink,
  Heart,
  Link2,
  LogOut,
  MapPin,
  Plus,
  Rss,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import type { CampRow, FamilyPreset, ProgramRow, TournamentRow } from "@/lib/db";
import {
  addFamilyPreset,
  getFamilyPresets,
  getSavedEventSlugs,
  getSavedProgramSlugs,
  removeFamilyPreset,
  setCloudSyncActive,
  setFamilyPresets,
  setSavedEventSlugs,
  setSavedProgramSlugs,
  toggleSavedEvent,
  toggleSavedProgram,
} from "@/lib/family-store";
import { PUGET_REGIONS, platformLabel } from "@/lib/venues";
import {
  campTypeLabel,
  formatDateRange,
  formatGradeShort,
  formatPresetSummary,
  matchesFamilyPreset,
  matchesPresetGender,
  matchesPresetGrade,
  pacificTodayIso,
  sanitizeFamilyPresets,
} from "@/lib/hoops-utils";

interface MyFamilyClientProps {
  tournaments: TournamentRow[];
  programs: ProgramRow[];
  camps: CampRow[];
}

interface SessionUser {
  id: number;
  provider: "google" | "microsoft";
  email: string | null;
  displayName: string;
}

const GRADE_CHOICES = [
  { id: "all", label: "All Grades" },
  { id: "3", label: "3rd Grade" },
  { id: "4", label: "4th Grade" },
  { id: "5", label: "5th Grade" },
  { id: "6", label: "6th Grade" },
  { id: "7", label: "7th Grade" },
  { id: "8", label: "8th Grade" },
  { id: "hs", label: "High School (9–12)" },
] as const;

export function MyFamilyClient({ tournaments, programs, camps }: MyFamilyClientProps) {
  const [eventSlugs, setEventSlugs] = useState<string[]>([]);
  const [programSlugs, setProgramSlugs] = useState<string[]>([]);
  const [presets, setPresets] = useState<FamilyPreset[]>([]);
  const [copied, setCopied] = useState(false);
  const [copiedFeed, setCopiedFeed] = useState<string | null>(null);
  const [importedBanner, setImportedBanner] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [providers, setProviders] = useState<{ google: boolean; microsoft: boolean }>({
    google: false,
    microsoft: false,
  });
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  // Add preset form state
  const [newLabel, setNewLabel] = useState("");
  const [newGender, setNewGender] = useState<"all" | "Girls" | "Boys">("Girls");
  const [newGrade, setNewGrade] = useState("6");
  const [newRegion, setNewRegion] = useState("Eastside");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("signed_in") === "1") {
      setAuthMsg("Signed in! Your pinned tournaments, clubs, and household presets now sync across devices.");
    } else if (params.get("auth_error")) {
      setAuthMsg(`Sign-in note: ${params.get("auth_error")?.replace(/_/g, " ")}`);
    }

    const incomingEvents = (params.get("events") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const incomingPrograms = (params.get("programs") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const incomingPresetsRaw = params.get("presets");
    let incomingPresets: FamilyPreset[] = [];
    if (incomingPresetsRaw) {
      try {
        incomingPresets = sanitizeFamilyPresets(JSON.parse(incomingPresetsRaw));
      } catch {
        // ignore malformed query param
      }
    }

    if (incomingEvents.length > 0 || incomingPrograms.length > 0 || incomingPresets.length > 0) {
      const mergedEvents = setSavedEventSlugs([...getSavedEventSlugs(), ...incomingEvents]);
      const mergedPrograms = setSavedProgramSlugs([...getSavedProgramSlugs(), ...incomingPrograms]);
      const mergedPresets =
        incomingPresets.length > 0
          ? setFamilyPresets([...getFamilyPresets(), ...incomingPresets])
          : getFamilyPresets();
      setEventSlugs(mergedEvents);
      setProgramSlugs(mergedPrograms);
      setPresets(mergedPresets);
      setImportedBanner(true);
      window.history.replaceState({}, "", "/my-family");
    } else if (params.get("signed_in") || params.get("auth_error")) {
      window.history.replaceState({}, "", "/my-family");
    }

    const sync = () => {
      setEventSlugs(getSavedEventSlugs());
      setProgramSlugs(getSavedProgramSlugs());
      setPresets(getFamilyPresets());
    };
    sync();

    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setProviders(data.providers || { google: false, microsoft: false });
        if (data.user) {
          setUser(data.user);
          setCloudSyncActive(true);
        }
      })
      .catch(() => {});

    window.addEventListener("pnw-hoops-family-updated", sync);
    return () => window.removeEventListener("pnw-hoops-family-updated", sync);
  }, []);

  const today = pacificTodayIso();

  const savedTournaments = useMemo(
    () => tournaments.filter((t) => eventSlugs.includes(t.slug)),
    [tournaments, eventSlugs]
  );

  const savedPrograms = useMemo(
    () => programs.filter((p) => programSlugs.includes(p.slug)),
    [programs, programSlugs]
  );

  const matchedTournamentsInfo = useMemo(() => {
    if (presets.length === 0) return { items: [] as TournamentRow[], isNearbyFallback: false };
    const exact = tournaments
      .filter((t) => t.end_date >= today && presets.some((p) => matchesFamilyPreset(t, p)))
      .slice(0, 8);
    if (exact.length > 0) return { items: exact, isNearbyFallback: false };
    // If no tournaments are hosted directly in the preset's region (e.g. North Sound), surface closest WA events matching grade & gender
    const nearby = tournaments
      .filter(
        (t) =>
          t.end_date >= today &&
          presets.some((p) => matchesPresetGender(t.genders, p.gender) && matchesPresetGrade(t.min_grade, t.max_grade, p.grade))
      )
      .slice(0, 6);
    return { items: nearby, isNearbyFallback: nearby.length > 0 };
  }, [tournaments, presets, today]);

  const matchedTournaments = matchedTournamentsInfo.items;

  const matchedCamps = useMemo(() => {
    if (presets.length === 0) return [];
    return camps
      .filter((c) => c.end_date >= today && presets.some((p) => matchesFamilyPreset(c, p)))
      .slice(0, 4);
  }, [camps, presets, today]);

  const pinnedFeedPath = useMemo(() => {
    if (savedTournaments.length === 0) return null;
    return `/api/calendar/my-family?slugs=${encodeURIComponent(savedTournaments.map((t) => t.slug).join(","))}`;
  }, [savedTournaments]);

  const combinedIcsDownloadHref = pinnedFeedPath ? `${pinnedFeedPath}&download=1` : null;
  const pinnedWebcalHref =
    pinnedFeedPath && typeof window !== "undefined"
      ? `webcal://${window.location.host}${pinnedFeedPath}`
      : pinnedFeedPath;

  function buildPresetFeedPath(p: FamilyPreset): string {
    const params = new URLSearchParams();
    if (p.gender !== "all") params.set("gender", p.gender);
    if (p.grade !== "all") params.set("grade", p.grade);
    if (p.region !== "all") params.set("region", p.region);
    params.set("title", p.label);
    return `/api/calendar/my-family?${params.toString()}`;
  }

  function handleAddPreset(e: React.FormEvent) {
    e.preventDefault();
    const autoLabel =
      newLabel.trim() ||
      `${formatGradeShort(newGrade)} ${newGender === "all" ? "Hoops" : newGender}${
        newRegion !== "all" ? ` · ${newRegion}` : ""
      }`.slice(0, 32);

    const next = addFamilyPreset({
      label: autoLabel,
      gender: newGender,
      grade: newGrade,
      region: newRegion,
    });
    setPresets(next);
    setNewLabel("");
  }

  function copySyncLink() {
    const url = new URL("/my-family", window.location.origin);
    if (eventSlugs.length > 0) url.searchParams.set("events", eventSlugs.join(","));
    if (programSlugs.length > 0) url.searchParams.set("programs", programSlugs.join(","));
    if (presets.length > 0) url.searchParams.set("presets", JSON.stringify(presets));
    navigator.clipboard.writeText(url.toString()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  function copyFeedUrl(id: string, relPath: string) {
    const full = `${window.location.origin}${relPath}`;
    navigator.clipboard.writeText(full).then(() => {
      setCopiedFeed(id);
      setTimeout(() => setCopiedFeed(null), 2400);
    });
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setCloudSyncActive(false);
    setUser(null);
    setAuthMsg("Signed out. Your saved pins and household presets remain in this browser.");
  }

  const anyOAuthEnabled = providers.google || providers.microsoft;

  return (
    <div className="space-y-6">
      {importedBanner && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3 text-sm text-emerald-200">
          Synced pinned tournaments, followed clubs, and household presets from your Family Sync Link into this browser.
        </div>
      )}

      {authMsg && (
        <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/35 px-4 py-3 text-sm text-cyan-200">
          {authMsg}
        </div>
      )}

      {/* Optional Cross-Device Cloud Sync Card */}
      {(user || anyOAuthEnabled) && (
        <section className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-cyan-500/25">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              {user ? (
                <>
                  <div className="font-bold text-sm text-white">
                    Cloud Sync Active · {user.displayName}
                    {user.email ? <span className="text-slate-400 font-normal"> ({user.email})</span> : null}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Signed in via {user.provider === "google" ? "Google" : "Microsoft"} — pinned tournaments, followed
                    clubs, and household presets stay in sync across phone &amp; laptop automatically.
                  </p>
                </>
              ) : (
                <>
                  <div className="font-bold text-sm text-white">Optional Cloud Sync Across Devices</div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Sign in with Google or Microsoft to sync your family&rsquo;s tournaments, clubs, and presets
                    automatically (or keep using local storage + Sync Link with zero login required).
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold cursor-pointer transition"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            ) : (
              <>
                {providers.google && (
                  <a
                    href="/api/auth/google?next=/my-family"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold transition"
                  >
                    Sign in with Google
                  </a>
                )}
                {providers.microsoft && (
                  <a
                    href="/api/auth/microsoft?next=/my-family"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-600 text-white hover:border-cyan-400 text-xs font-bold transition"
                  >
                    Sign in with Microsoft
                  </a>
                )}
              </>
            )}
          </div>
        </section>
      )}

      {/* Household Filter Presets (Zero Youth PII) */}
      <section className="glass-panel rounded-2xl p-5 space-y-4 border-emerald-500/25">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" /> 1-Tap Household Presets · Live Auto-Updating Calendar Feeds
            </div>
            <h2 className="font-display italic font-extrabold text-2xl text-white">
              MY HOUSEHOLD FILTERS ({presets.length}/6)
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl">
              Save anonymous grade + division + region presets (e.g. &ldquo;6th Girls · Eastside&rdquo; — no real names
              needed). Your presets appear as 1-tap filter buttons across the Tournament Finder, This Weekend, and Camps
              directory — and each preset gets a live subscribable <code>webcal://</code> calendar feed.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" /> Zero Player Names
          </span>
        </div>

        {/* Add Preset Form */}
        {presets.length < 6 && (
          <form
            onSubmit={handleAddPreset}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 bg-slate-950/70 border border-slate-800 rounded-xl p-3.5"
          >
            <input
              type="text"
              maxLength={32}
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder='Short label (e.g. "6th Girls")'
              className="lg:col-span-3 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
            <select
              aria-label="Preset gender"
              value={newGender}
              onChange={(e) => setNewGender(e.target.value as typeof newGender)}
              className="lg:col-span-2 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
            >
              <option value="Girls">Girls</option>
              <option value="Boys">Boys</option>
              <option value="all">Girls &amp; Boys</option>
            </select>
            <select
              aria-label="Preset grade"
              value={newGrade}
              onChange={(e) => setNewGrade(e.target.value)}
              className="lg:col-span-2 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
            >
              {GRADE_CHOICES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Preset region"
              value={newRegion}
              onChange={(e) => setNewRegion(e.target.value)}
              className="lg:col-span-3 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
            >
              <option value="all">All WA Regions</option>
              {PUGET_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="lg:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-emerald-400 text-slate-950 hover:bg-emerald-300 text-xs font-extrabold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Preset
            </button>
          </form>
        )}

        {/* Saved Presets Cards */}
        {presets.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {presets.map((p) => {
              const feedPath = buildPresetFeedPath(p);
              const presetWebcal =
                typeof window !== "undefined" ? `webcal://${window.location.host}${feedPath}` : feedPath;
              const exactCount = tournaments.filter((t) => t.end_date >= today && matchesFamilyPreset(t, p)).length;
              const statewideCount = tournaments.filter(
                (t) =>
                  t.end_date >= today &&
                  matchesPresetGender(t.genders, p.gender) &&
                  matchesPresetGrade(t.min_grade, t.max_grade, p.grade)
              ).length;
              const browseParams = new URLSearchParams();
              if (p.gender !== "all") browseParams.set("gender", p.gender);
              if (p.grade !== "all") browseParams.set("grade", p.grade);
              if (p.region !== "all" && exactCount > 0) browseParams.set("region", p.region);

              return (
                <div
                  key={p.id}
                  className="rounded-xl bg-slate-900/85 border border-slate-800 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-base text-white">{p.label}</div>
                        <div className="text-[11px] text-emerald-300 font-semibold mt-0.5">
                          {formatPresetSummary(p)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPresets(removeFamilyPreset(p.id))}
                        className="text-slate-500 hover:text-rose-300 p-1 cursor-pointer"
                        title="Remove preset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-xs text-slate-400 mt-2 tabular-nums">
                      {exactCount > 0 ? (
                        <>
                          <strong className="text-white">{exactCount}</strong> matching upcoming{" "}
                          {exactCount === 1 ? "tournament" : "tournaments"}
                        </>
                      ) : (
                        <>
                          <strong className="text-white">{statewideCount}</strong> WA tournaments for this grade/division
                          <span className="text-slate-500"> (nearby regions)</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2">
                      <a
                        href={presetWebcal}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 hover:bg-amber-400 hover:text-slate-950 font-bold transition"
                        title="Auto-updating live calendar subscription"
                      >
                        <Rss className="w-3 h-3" /> Live Cal
                      </a>
                      <button
                        type="button"
                        onClick={() => copyFeedUrl(p.id, feedPath)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 hover:border-cyan-400/50 font-semibold cursor-pointer transition"
                      >
                        {copiedFeed === p.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copiedFeed === p.id ? "Copied" : "URL"}
                      </button>
                    </div>
                    <Link
                      href={`/?${browseParams.toString()}`}
                      className="text-slate-300 hover:text-white font-semibold inline-flex items-center gap-0.5"
                    >
                      View <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Matched For Your Household (when presets exist) */}
      {presets.length > 0 && (matchedTournaments.length > 0 || matchedCamps.length > 0) && (
        <section className="glass-panel rounded-2xl p-5 space-y-4 border-amber-500/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-bold text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Personalized From Your Presets
              </div>
              <h2 className="font-display italic font-extrabold text-2xl text-white">
                {matchedTournamentsInfo.isNearbyFallback
                  ? "NEARBY WA TOURNAMENTS & MATCHING CAMPS"
                  : "MATCHED UPCOMING TOURNAMENTS & CAMPS"}
              </h2>
            </div>
            <Link href="/camps" className="text-xs font-semibold text-cyan-300 hover:underline">
              All WA Camps &amp; Clinics →
            </Link>
          </div>

          {matchedTournaments.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchedTournaments.map((t) => {
                const isSaved = eventSlugs.includes(t.slug);
                return (
                  <div
                    key={t.slug}
                    className="rounded-xl bg-slate-900/80 border border-slate-800 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-cyan-300 tabular-nums">
                        {formatDateRange(t.start_date, t.end_date)} · {t.region}
                      </div>
                      <Link
                        href={`/tournaments/${t.slug}`}
                        className="font-bold text-sm text-white hover:text-amber-300 block truncate transition"
                      >
                        {t.name}
                      </Link>
                      <div className="text-[11px] text-slate-400 truncate">
                        {t.venue_name} · {t.genders} · Grades {t.grades}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEventSlugs(toggleSavedEvent(t.slug))}
                      className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        isSaved
                          ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                          : "bg-slate-950 border-slate-700 text-amber-300 hover:border-amber-400"
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      {isSaved ? "Pinned" : "Pin"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {matchedCamps.length > 0 && (
            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <div className="text-xs font-bold text-slate-300">Matching School-Break Camps &amp; Clinics</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {matchedCamps.map((c) => (
                  <div
                    key={c.slug}
                    className="rounded-xl bg-slate-950/75 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase text-emerald-300">
                        {campTypeLabel(c.camp_type)} · {c.date_window}
                      </div>
                      <div className="font-bold text-xs text-white truncate">{c.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {c.city} · Grades {c.grades} · {c.price_note}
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
            </div>
          )}
        </section>
      )}

      {/* Action Strip for Pinned Calendar & Sync Link */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-300">
            <strong className="text-white tabular-nums">{savedTournaments.length}</strong> pinned{" "}
            {savedTournaments.length === 1 ? "tournament" : "tournaments"} ·{" "}
            <strong className="text-white tabular-nums">{savedPrograms.length}</strong> followed{" "}
            {savedPrograms.length === 1 ? "club/feeder" : "clubs & feeders"} ·{" "}
            <strong className="text-white tabular-nums">{presets.length}</strong> household{" "}
            {presets.length === 1 ? "preset" : "presets"}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pinnedWebcalHref && pinnedFeedPath && (
              <>
                <a
                  href={pinnedWebcalHref}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs sm:text-sm font-extrabold transition"
                >
                  <Rss className="w-4 h-4" />
                  Subscribe Live Calendar
                </a>
                <button
                  type="button"
                  onClick={() => copyFeedUrl("pinned", pinnedFeedPath)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-400/50 text-xs font-bold transition cursor-pointer"
                >
                  {copiedFeed === "pinned" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedFeed === "pinned" ? "Feed URL Copied!" : "Google Cal URL"}
                </button>
              </>
            )}
            {combinedIcsDownloadHref && (
              <a
                href={combinedIcsDownloadHref}
                download="pnw-hoops-my-family.ics"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 text-xs font-semibold transition"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                Download .ics
              </a>
            )}
            {eventSlugs.length > 0 && (
              <Link
                href={`/season?events=${encodeURIComponent(eventSlugs.join(","))}&edit=1`}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/25 text-xs font-bold transition"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                Open in Season Planner
              </Link>
            )}
            {(eventSlugs.length > 0 || programSlugs.length > 0 || presets.length > 0) && (
              <button
                type="button"
                onClick={copySyncLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/25 text-xs font-semibold transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Link2 className="w-3.5 h-3.5" />}
                {copied ? "Sync Link Copied!" : "Copy Family Sync Link"}
              </button>
            )}
          </div>
        </div>

        {pinnedFeedPath && (
          <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
            <strong className="text-slate-200">Live Calendar Tip:</strong> Tap <strong>Subscribe Live Calendar</strong>{" "}
            on iPhone/Mac/Outlook, or click <strong>Google Cal URL</strong> and paste it into Google Calendar →{" "}
            <em>Other calendars (+) → From URL</em> so tournament dates &amp; gym notes refresh automatically.
          </p>
        )}
      </section>

      {/* Pinned Tournaments */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-400" />
            PINNED TOURNAMENTS ({savedTournaments.length})
          </h2>
          <Link href="/" className="text-xs font-semibold text-amber-300 hover:underline">
            Browse Tournaments →
          </Link>
        </div>

        {savedTournaments.length === 0 ? (
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-8 text-center space-y-3">
            <Heart className="w-7 h-7 text-slate-600 mx-auto" />
            <p className="text-sm text-slate-300">
              No tournaments pinned yet. Click <strong>Pin</strong> on any tournament to build a single family weekend
              calendar and subscribe via live <code>webcal://</code> or export <code>.ics</code>.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition"
            >
              Explore Puget Sound Tournaments
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {savedTournaments.map((t) => {
              const link = t.schedule_url || t.registration_url || t.source_url;
              return (
                <div
                  key={t.slug}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-cyan-300 tabular-nums">
                        {formatDateRange(t.start_date, t.end_date)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEventSlugs(toggleSavedEvent(t.slug))}
                        className="text-slate-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
                        title="Remove from My Family"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                    <Link href={`/tournaments/${t.slug}`} className="group inline-block mt-1">
                      <h3 className="font-bold text-white group-hover:text-amber-300 text-base transition">{t.name}</h3>
                    </Link>
                    <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-x-2">
                      <span>{t.operator_name}</span>
                      <span>·</span>
                      {t.primary_venue_slug ? (
                        <Link href={`/venues/${t.primary_venue_slug}`} className="text-amber-300 hover:underline">
                          <MapPin className="w-3 h-3 inline mr-0.5" />
                          {t.venue_name}
                        </Link>
                      ) : (
                        <span>{t.venue_name}</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-2">
                      Grades {t.grades} · {t.genders} · {platformLabel(t.platform)}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      {link && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-amber-300 hover:underline font-semibold inline-flex items-center gap-1"
                        >
                          Brackets / Info <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <Link href={`/tournaments/${t.slug}`} className="text-slate-300 hover:text-white font-semibold">
                        Details
                      </Link>
                    </div>
                    <a
                      href={`/api/calendar/tournament/${t.slug}.ics`}
                      download={`${t.slug}.ics`}
                      className="text-cyan-400 hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" /> .ics
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Followed Clubs & Feeders */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            FOLLOWED CLUBS &amp; FEEDERS ({savedPrograms.length})
          </h2>
          <Link href="/programs" className="text-xs font-semibold text-cyan-300 hover:underline">
            Browse Clubs &amp; Feeders →
          </Link>
        </div>

        {savedPrograms.length === 0 ? (
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-6 text-center text-sm text-slate-400">
            No clubs or feeder programs followed yet. Follow your kids&rsquo; AAU clubs or HS feeder programs from the{" "}
            <Link href="/programs" className="text-amber-300 underline font-semibold">
              Clubs &amp; Feeders
            </Link>{" "}
            page for quick tryout &amp; gym access.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedPrograms.map((p) => (
              <div key={p.slug} className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link href={`/programs/${p.slug}`} className="font-bold text-sm text-white hover:text-amber-300 transition block">
                      {p.name}
                    </Link>
                    <div className="text-[11px] text-slate-400">
                      {p.circuit} · {p.genders} · Grades {p.grades}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProgramSlugs(toggleSavedProgram(p.slug))}
                    className="text-slate-400 hover:text-rose-300 cursor-pointer"
                    title="Unfollow"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[11px] text-slate-300">Tryouts: {p.tryout_window}</div>
                <div className="flex items-center gap-3 text-xs pt-1">
                  {p.website && (
                    <a
                      href={p.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-amber-300 hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      Website <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {p.home_venue_slug && (
                    <Link href={`/venues/${p.home_venue_slug}`} className="text-cyan-400 hover:underline font-semibold">
                      Home Gym →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
