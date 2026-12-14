"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  ExternalLink,
  GitMerge,
  MapPin,
  Search,
  X,
} from "lucide-react";
import type { ProgramRow } from "@/lib/db";
import { programTypeLabel } from "@/lib/venues";
import { getSavedProgramSlugs, toggleSavedProgram } from "@/lib/family-store";

interface ProgramsDirectoryClientProps {
  programs: ProgramRow[];
}

function formatVerifiedMonth(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(d);
}

const TYPE_TABS = [
  { id: "all", label: "All Programs" },
  { id: "shoe_circuit_aau", label: "Shoe Circuit AAU" },
  { id: "regional_club", label: "Regional AAU Clubs" },
  { id: "training_academy", label: "Training Academies" },
  { id: "hs_feeder_select", label: "HS Feeder Select" },
  { id: "tournament_operator", label: "Operators" },
] as const;

export function ProgramsDirectoryClient({ programs }: ProgramsDirectoryClientProps) {
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [genderFilter, setGenderFilter] = useState<"all" | "Girls" | "Boys">("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setSavedSlugs(getSavedProgramSlugs());
    sync();
    window.addEventListener("pnw-hoops-family-updated", sync);
    return () => window.removeEventListener("pnw-hoops-family-updated", sync);
  }, []);

  const regions = useMemo(() => [...new Set(programs.map((p) => p.region))].sort(), [programs]);
  const programBySlug = useMemo(() => new Map(programs.map((p) => [p.slug, p])), [programs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return programs.filter((p) => {
      if (typeFilter !== "all" && p.program_type !== typeFilter) return false;
      if (genderFilter === "Girls" && !p.genders.toLowerCase().includes("girl")) return false;
      if (genderFilter === "Boys" && !p.genders.toLowerCase().includes("boy")) return false;
      if (regionFilter !== "all" && p.region !== regionFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.short_name} ${p.circuit} ${p.city} ${p.region} ${p.grades} ${p.genders} ${p.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [programs, typeFilter, genderFilter, regionFilter, query]);

  function handlePin(slug: string) {
    setSavedSlugs(toggleSavedProgram(slug));
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {TYPE_TABS.map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-amber-500/20 text-amber-200 border-amber-400/50"
                      : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-8">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search club, HS feeder, city, or circuit (e.g. Blazers, Rotary, Eastlake, WESCO, LocalHoops)..."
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
            aria-label="Filter by region"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="md:col-span-4 px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-amber-400/70"
          >
            <option value="all">All WA Regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
          <span>
            Showing <strong className="text-white tabular-nums">{filtered.length}</strong> WA basketball clubs,
            academies &amp; feeders
          </span>
          <span className="text-[11px]">
            Every listing displays a freshness timestamp and flags merged/rebranded clubs cleanly.
          </span>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
          No programs match those filters.{" "}
          <button
            type="button"
            onClick={() => {
              setTypeFilter("all");
              setGenderFilter("all");
              setRegionFilter("all");
              setQuery("");
            }}
            className="text-amber-400 underline cursor-pointer font-semibold"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const isSaved = savedSlugs.includes(p.slug);
            const isMerged = p.status === "merged";
            const mergedTarget = p.merged_into_slug ? programBySlug.get(p.merged_into_slug) : null;

            return (
              <article
                key={p.slug}
                className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition ${
                  isMerged
                    ? "border-slate-700/70 opacity-85"
                    : "hover:border-amber-400/45"
                }`}
              >
                <div className="space-y-3">
                  {/* Top row: monogram + freshness badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-extrabold text-sm text-white shrink-0 border border-white/15"
                        style={{ backgroundColor: p.primary_color }}
                      >
                        {p.short_name
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join("")
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block">
                          {programTypeLabel(p.program_type)}
                        </span>
                        <Link href={`/programs/${p.slug}`} className="group inline-block">
                          <h3 className="font-bold text-base text-white group-hover:text-amber-300 leading-snug transition">
                            {p.name}
                          </h3>
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Merged alert or Verified badge */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {isMerged ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-amber-200 font-semibold">
                        <GitMerge className="w-3 h-3" />
                        Merged{mergedTarget ? ` → ${mergedTarget.short_name}` : ""}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified {formatVerifiedMonth(p.last_verified_at)}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-md border font-semibold ${
                        p.genders === "Girls"
                          ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
                          : p.genders === "Boys"
                            ? "bg-cyan-500/15 border-cyan-400/35 text-cyan-200"
                            : "bg-slate-900 border-slate-700 text-slate-200"
                      }`}
                    >
                      {p.genders}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 font-semibold">
                      Grades {p.grades}
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>
                        {p.city} ({p.region}) · <strong className="text-slate-300">{p.circuit}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>Tryouts: {p.tryout_window}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{p.summary}</p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {p.website && (
                      <a
                        href={p.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-300 hover:bg-amber-400 hover:text-slate-950 text-xs font-bold transition"
                      >
                        {isMerged ? "Current Home" : "Website"} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {!isMerged && (
                      <button
                        type="button"
                        onClick={() => handlePin(p.slug)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          isSaved
                            ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                            : "bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/50 hover:text-amber-300"
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                        {isSaved ? "Saved" : "Follow"}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      href={`/programs/${p.slug}`}
                      className="text-xs text-white hover:text-amber-300 inline-flex items-center gap-0.5 font-semibold transition"
                    >
                      Profile <ArrowRight className="w-3 h-3" />
                    </Link>
                    {p.home_venue_slug && (
                      <Link
                        href={`/venues/${p.home_venue_slug}`}
                        className="text-xs text-cyan-400 hover:underline inline-flex items-center gap-0.5 font-semibold"
                      >
                        Home Gym
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
