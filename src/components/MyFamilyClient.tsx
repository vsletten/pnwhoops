"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CalendarPlus,
  Check,
  Cloud,
  ExternalLink,
  Heart,
  Link2,
  LogOut,
  MapPin,
  Trash2,
  Users,
} from "lucide-react";
import type { ProgramRow, TournamentRow } from "@/lib/db";
import {
  getSavedEventSlugs,
  getSavedProgramSlugs,
  setCloudSyncActive,
  setSavedEventSlugs,
  setSavedProgramSlugs,
  toggleSavedEvent,
  toggleSavedProgram,
} from "@/lib/family-store";
import { platformLabel } from "@/lib/venues";

interface MyFamilyClientProps {
  tournaments: TournamentRow[];
  programs: ProgramRow[];
}

interface SessionUser {
  id: number;
  provider: "google" | "microsoft";
  email: string | null;
  displayName: string;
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

export function MyFamilyClient({ tournaments, programs }: MyFamilyClientProps) {
  const [eventSlugs, setEventSlugs] = useState<string[]>([]);
  const [programSlugs, setProgramSlugs] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [importedBanner, setImportedBanner] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [providers, setProviders] = useState<{ google: boolean; microsoft: boolean }>({
    google: false,
    microsoft: false,
  });
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("signed_in") === "1") {
      setAuthMsg("Signed in! Your pinned tournaments and clubs now sync across devices.");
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

    if (incomingEvents.length > 0 || incomingPrograms.length > 0) {
      const mergedEvents = setSavedEventSlugs([...getSavedEventSlugs(), ...incomingEvents]);
      const mergedPrograms = setSavedProgramSlugs([...getSavedProgramSlugs(), ...incomingPrograms]);
      setEventSlugs(mergedEvents);
      setProgramSlugs(mergedPrograms);
      setImportedBanner(true);
      window.history.replaceState({}, "", "/my-family");
    } else if (params.get("signed_in") || params.get("auth_error")) {
      window.history.replaceState({}, "", "/my-family");
    }

    const sync = () => {
      setEventSlugs(getSavedEventSlugs());
      setProgramSlugs(getSavedProgramSlugs());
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

  const savedTournaments = useMemo(
    () => tournaments.filter((t) => eventSlugs.includes(t.slug)),
    [tournaments, eventSlugs]
  );

  const savedPrograms = useMemo(
    () => programs.filter((p) => programSlugs.includes(p.slug)),
    [programs, programSlugs]
  );

  const combinedIcsHref = useMemo(() => {
    if (savedTournaments.length === 0) return null;
    return `/api/calendar/my-family?slugs=${encodeURIComponent(savedTournaments.map((t) => t.slug).join(","))}`;
  }, [savedTournaments]);

  function copySyncLink() {
    const url = new URL("/my-family", window.location.origin);
    if (eventSlugs.length > 0) url.searchParams.set("events", eventSlugs.join(","));
    if (programSlugs.length > 0) url.searchParams.set("programs", programSlugs.join(","));
    navigator.clipboard.writeText(url.toString()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setCloudSyncActive(false);
    setUser(null);
    setAuthMsg("Signed out. Your saved pins remain in this browser.");
  }

  const anyOAuthEnabled = providers.google || providers.microsoft;

  return (
    <div className="space-y-6">
      {importedBanner && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3 text-sm text-emerald-200">
          Synced pinned tournaments and clubs from your Family Sync Link into this browser.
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
                    Signed in via {user.provider === "google" ? "Google" : "Microsoft"} — pinned tournaments and
                    followed clubs stay in sync across phone &amp; laptop automatically.
                  </p>
                </>
              ) : (
                <>
                  <div className="font-bold text-sm text-white">Optional Cloud Sync Across Devices</div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Sign in with Google or Microsoft to sync your family&rsquo;s tournaments and clubs automatically
                    (or keep using local storage + Sync Link with zero login required).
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

      {/* Action Strip */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs sm:text-sm text-slate-300">
          <strong className="text-white tabular-nums">{savedTournaments.length}</strong> pinned{" "}
          {savedTournaments.length === 1 ? "tournament" : "tournaments"} ·{" "}
          <strong className="text-white tabular-nums">{savedPrograms.length}</strong> followed{" "}
          {savedPrograms.length === 1 ? "club/feeder" : "clubs & feeders"}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {combinedIcsHref && (
            <a
              href={combinedIcsHref}
              download="pnw-hoops-my-family.ics"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs sm:text-sm font-bold transition"
            >
              <CalendarPlus className="w-4 h-4" />
              Export All Pinned (.ics)
            </a>
          )}
          {(eventSlugs.length > 0 || programSlugs.length > 0) && (
            <button
              type="button"
              onClick={copySyncLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/25 text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Link2 className="w-4 h-4" />}
              {copied ? "Sync Link Copied!" : "Copy Family Sync Link"}
            </button>
          )}
        </div>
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
              No tournaments pinned yet. Click <strong>Pin</strong> on any tournament on the home page to build a single
              family weekend calendar and export all dates as one <code>.ics</code> file.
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
                    <h3 className="font-bold text-white text-base mt-1">{t.name}</h3>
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
                    {link ? (
                      <a
                        href={link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-300 hover:underline font-semibold inline-flex items-center gap-1"
                      >
                        Brackets / Info <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span />
                    )}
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
                    <div className="font-bold text-sm text-white">{p.name}</div>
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
