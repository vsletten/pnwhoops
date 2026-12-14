"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  GraduationCap,
  Heart,
  MapPin,
  PlusCircle,
  Search,
  X,
} from "lucide-react";
import type { CampRow, FamilyPreset } from "@/lib/db";
import { getFamilyPresets } from "@/lib/family-store";
import { campTypeLabel, formatPresetSummary, matchesPresetGender, matchesPresetGrade } from "@/lib/hoops-utils";
import { googleMapsUrl } from "@/lib/venues";

interface CampsDirectoryClientProps {
  camps: CampRow[];
}

const BREAK_TABS = [
  { id: "all", label: "All Camps & Clinics" },
  { id: "winter_break", label: "Winter Break" },
  { id: "midwinter_break", label: "Mid-Winter Break" },
  { id: "spring_break", label: "Spring Break" },
  { id: "summer_camp", label: "Summer Camps" },
  { id: "skills_clinic", label: "Skills Clinics" },
] as const;

const GRADE_OPTIONS = [
  { id: "all", label: "All Grades (2nd–12th)" },
  { id: "3", label: "3rd Grade" },
  { id: "4", label: "4th Grade" },
  { id: "5", label: "5th Grade" },
  { id: "6", label: "6th Grade" },
  { id: "7", label: "7th Grade" },
  { id: "8", label: "8th Grade" },
  { id: "hs", label: "High School (9th–12th)" },
] as const;

export function CampsDirectoryClient({ camps }: CampsDirectoryClientProps) {
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [genderFilter, setGenderFilter] = useState<"all" | "Girls" | "Boys">("all");
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [familyPresets, setFamilyPresets] = useState<FamilyPreset[]>([]);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  // Submit Camp Modal
  const [submitOpen, setSubmitOpen] = useState(false);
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
    const sync = () => setFamilyPresets(getFamilyPresets());
    sync();
    window.addEventListener("pnw-hoops-family-updated", sync);
    return () => window.removeEventListener("pnw-hoops-family-updated", sync);
  }, []);

  const regions = useMemo(() => [...new Set(camps.map((c) => c.region))].sort(), [camps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return camps.filter((c) => {
      if (typeFilter !== "all" && c.camp_type !== typeFilter) return false;
      if (!matchesPresetGender(c.genders, genderFilter)) return false;
      if (!matchesPresetGrade(c.min_grade, c.max_grade, gradeFilter)) return false;
      if (regionFilter !== "all" && c.region !== regionFilter) return false;
      if (q) {
        const hay = `${c.name} ${c.host_org} ${c.venue_name} ${c.city} ${c.region} ${c.season_label} ${c.skill_level} ${c.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [camps, typeFilter, genderFilter, gradeFilter, regionFilter, query]);

  function applyPreset(p: FamilyPreset) {
    if (activePresetId === p.id) {
      setActivePresetId(null);
      setGenderFilter("all");
      setGradeFilter("all");
      setRegionFilter("all");
      return;
    }
    setActivePresetId(p.id);
    setGenderFilter(p.gender);
    setGradeFilter(p.grade);
    setRegionFilter(p.region);
  }

  function resetFilters() {
    setTypeFilter("all");
    setGenderFilter("all");
    setGradeFilter("all");
    setRegionFilter("all");
    setQuery("");
    setActivePresetId(null);
  }

  function closeSubmit() {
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

  async function handleSubmitCamp(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/tournaments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionType: "camp",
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
      if (!res.ok) setSubmitError(data.error || "Unable to submit right now.");
      else setSubmitDone(true);
    } catch {
      setSubmitError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="space-y-6">
        <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {BREAK_TABS.map((tab) => {
                const active = typeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTypeFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                      active
                        ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/50"
                        : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-xl bg-slate-950/90 border border-slate-800 p-0.5">
                {(["all", "Girls", "Boys"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenderFilter(g)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      genderFilter === g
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
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSubmitOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/25 text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" /> Submit Camp / Clinic
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="relative sm:col-span-2 lg:col-span-6">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search camp, academy, city (e.g. LocalHoops, Redmond, Shooting, Summer)..."
                className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/70"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter camps by grade"
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="lg:col-span-3 px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-200"
            >
              {GRADE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter camps by region"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="lg:col-span-3 px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-200"
            >
              <option value="all">All WA Regions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {familyPresets.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Heart className="w-3 h-3" /> My Household:
              </span>
              {familyPresets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  title={formatPresetSummary(p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    activePresetId === p.id
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                      : "bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400/50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
            <span>
              Showing <strong className="text-white tabular-nums">{filtered.length}</strong> WA youth basketball camps
              &amp; clinics
            </span>
            <span>Verify exact session dates &amp; registration openings directly with each academy.</span>
          </div>
        </section>

        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
            No camps or clinics match those filters.{" "}
            <button type="button" onClick={resetFilters} className="text-amber-400 underline font-semibold cursor-pointer">
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filtered.map((c) => {
              const mapHref = googleMapsUrl(c.venue_name, null, `${c.city}, ${c.state}`);
              return (
                <article
                  id={c.slug}
                  key={c.slug}
                  className="scroll-mt-24 glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-400/45 transition"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                        {campTypeLabel(c.camp_type)}
                      </span>
                      <span className="text-xs font-bold text-cyan-300 inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {c.date_window}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display italic font-extrabold text-2xl text-white leading-tight">{c.name}</h2>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 mt-1">
                        <span>
                          Host: <strong className="text-slate-200">{c.host_org}</strong>
                        </span>
                        <span>·</span>
                        {c.venue_slug ? (
                          <Link
                            href={`/venues/${c.venue_slug}`}
                            className="inline-flex items-center gap-1 text-amber-300 hover:underline font-semibold"
                          >
                            <MapPin className="w-3 h-3" /> {c.venue_name} ({c.city})
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-500" /> {c.venue_name} ({c.city})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-white font-bold">
                        Grades {c.grades}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-cyan-200 font-semibold">
                        {c.genders}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-amber-200 font-semibold">
                        {c.skill_level}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900/70 border border-slate-800 text-slate-300">
                        {c.region}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{c.summary}</p>

                    {c.price_note && (
                      <div className="rounded-xl bg-slate-950/75 border border-slate-800/90 px-3 py-2 flex items-center gap-2 text-[11px] text-slate-300">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>
                          <strong className="text-slate-200">Typical Tuition:</strong> {c.price_note}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                    {c.website_url ? (
                      <a
                        href={c.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-400 hover:text-slate-950 font-bold transition"
                      >
                        Camp Registration &amp; Dates <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-3">
                      {c.venue_slug && (
                        <Link href={`/venues/${c.venue_slug}`} className="text-amber-300 hover:underline font-semibold">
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

      {/* Submit Camp Modal */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeSubmit();
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#0c1220] border border-emerald-500/35 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-emerald-400" />
                SUBMIT A WA CAMP OR CLINIC
              </h2>
              <button
                type="button"
                onClick={closeSubmit}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitDone ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <div className="font-bold text-lg text-white">Camp Submitted!</div>
                <p className="text-sm text-slate-300">
                  Thanks! We&rsquo;ll verify the registration page and list your Washington camp or clinic for free.
                </p>
                <button
                  type="button"
                  onClick={closeSubmit}
                  className="mt-2 px-5 py-2 rounded-xl bg-emerald-400 text-slate-950 font-bold text-sm hover:bg-emerald-300 transition cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitCamp} className="space-y-3">
                <input
                  type="text"
                  name="company_hp"
                  value={companyHp}
                  onChange={(e) => setCompanyHp(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Camp or Clinic Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Issaquah Spring Break Shooting & Skills Camp"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Host Academy / School / Club *
                  </label>
                  <input
                    required
                    type="text"
                    value={hostOrg}
                    onChange={(e) => setHostOrg(e.target.value)}
                    placeholder="e.g. LocalHoops, Mount Si HS, Snohomish SBA"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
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
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Gym &amp; City
                    </label>
                    <input
                      type="text"
                      value={venueCity}
                      onChange={(e) => setVenueCity(e.target.value)}
                      placeholder="e.g. Pacific Courts, Newcastle"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Grades &amp; Division
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={grades}
                        onChange={(e) => setGrades(e.target.value)}
                        placeholder="3rd–8th"
                        className="px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      />
                      <select
                        value={genders}
                        onChange={(e) => setGenders(e.target.value)}
                        className="px-2 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      >
                        <option>Boys &amp; Girls</option>
                        <option>Girls</option>
                        <option>Boys</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Registration URL
                  </label>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Contact Email (optional)
                    </label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="director@academy.org"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Tuition / Notes
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. $210 half-day, all levels"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                </div>

                {submitError && (
                  <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-3 py-2 text-xs text-rose-200">
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-extrabold text-sm hover:bg-emerald-300 disabled:opacity-50 transition cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Submit Camp for Free Listing"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
