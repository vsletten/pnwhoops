"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  Compass,
  ExternalLink,
  GraduationCap,
  Heart,
  MapPin,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import type { CampRow, LeagueRow, ProgramRow, TournamentRow } from "@/lib/db";
import { addFamilyPreset } from "@/lib/family-store";
import {
  campTypeLabel,
  formatDateRange,
  formatGradeLabel,
  formatGradeShort,
  matchesPresetGender,
  matchesPresetGrade,
  pacificTodayIso,
} from "@/lib/hoops-utils";
import { getRegionSlugByName } from "@/lib/regions";

interface HoopsGuideMatcherClientProps {
  tournaments: TournamentRow[];
  programs: ProgramRow[];
  leagues: LeagueRow[];
  camps: CampRow[];
}

const REGION_CHOICES = [
  { id: "Eastside", label: "Eastside (Bellevue · Issaquah · Redmond · Sammamish · Snoqualmie)" },
  { id: "Greater Seattle", label: "Greater Seattle & Mercer Island" },
  { id: "North Sound", label: "North Sound (Snohomish · Edmonds · Mukilteo · WESCO)" },
  { id: "South King", label: "South King (Renton · Kent · Auburn · Maple Valley)" },
  { id: "South Sound", label: "South Sound (Tacoma · Puyallup · Olympia)" },
  { id: "Centralia / I-5", label: "Centralia / Southwest WA (I-5 Corridor)" },
  { id: "Eastern WA", label: "Eastern WA (Spokane · Liberty Lake)" },
] as const;

const TRACK_CHOICES = [
  {
    id: "exploring",
    label: "Moving Up From Rec",
    sub: "Skills clinics, camps & intro select",
  },
  {
    id: "feeder",
    label: "Winter HS Feeder Select",
    sub: "ETL / WESCO / South End + Qualifiers",
  },
  {
    id: "aau",
    label: "Spring / Summer AAU",
    sub: "Travel clubs, showcases & tournaments",
  },
] as const;

export function HoopsGuideMatcherClient({
  tournaments,
  programs,
  leagues,
  camps,
}: HoopsGuideMatcherClientProps) {
  const [region, setRegion] = useState<string>("Eastside");
  const [grade, setGrade] = useState<string>("5");
  const [gender, setGender] = useState<"Girls" | "Boys" | "all">("Girls");
  const [track, setTrack] = useState<"exploring" | "feeder" | "aau">("exploring");
  const [savedPreset, setSavedPreset] = useState(false);

  const today = pacificTodayIso();
  const isHs = grade === "hs";
  const gradeNum = isHs ? 10 : parseInt(grade, 10);

  const matchedLeagues = useMemo(() => {
    if (isHs) return [];
    const exact = leagues.filter((l) => l.region === region);
    if (exact.length > 0) return exact;
    return leagues.slice(0, 2);
  }, [leagues, region, isHs]);

  const matchedFeeders = useMemo(() => {
    if (isHs) return [];
    const active = programs.filter(
      (p) => p.status === "active" && p.program_type === "hs_feeder_select" && matchesPresetGender(p.genders, gender)
    );
    const regional = active.filter((p) => p.region === region);
    return (regional.length > 0 ? regional : active).slice(0, 6);
  }, [programs, region, gender, isHs]);

  const matchedClubs = useMemo(() => {
    const allowedTypes =
      track === "exploring"
        ? new Set(["training_academy", "regional_club"])
        : new Set(["shoe_circuit_aau", "regional_club", "training_academy"]);
    const active = programs.filter(
      (p) => p.status === "active" && allowedTypes.has(p.program_type) && matchesPresetGender(p.genders, gender)
    );
    const regional = active.filter((p) => p.region === region);
    const fallback = active.filter((p) => p.region !== region);
    return [...regional, ...fallback].slice(0, 6);
  }, [programs, region, gender, track]);

  const matchedTournaments = useMemo(() => {
    const eligible = tournaments.filter(
      (t) =>
        t.end_date >= today &&
        matchesPresetGender(t.genders, gender) &&
        matchesPresetGrade(t.min_grade, t.max_grade, grade)
    );
    const ranked = [...eligible].sort((a, b) => {
      const aReg = a.region === region ? 0 : 1;
      const bReg = b.region === region ? 0 : 1;
      if (aReg !== bReg) return aReg - bReg;
      if (track === "feeder" && a.is_state_qualifier !== b.is_state_qualifier) {
        return b.is_state_qualifier - a.is_state_qualifier;
      }
      if (track === "aau" && a.season_type !== b.season_type) {
        return a.season_type === "winter_select" ? 1 : -1;
      }
      return a.start_date.localeCompare(b.start_date);
    });
    return ranked.slice(0, 4);
  }, [tournaments, today, gender, grade, region, track]);

  const matchedCamps = useMemo(() => {
    const eligible = camps.filter(
      (c) =>
        c.end_date >= today &&
        matchesPresetGender(c.genders, gender) &&
        matchesPresetGrade(c.min_grade, c.max_grade, grade)
    );
    const ranked = [...eligible].sort((a, b) => {
      const aReg = a.region === region ? 0 : 1;
      const bReg = b.region === region ? 0 : 1;
      if (aReg !== bReg) return aReg - bReg;
      return a.start_date.localeCompare(b.start_date);
    });
    return ranked.slice(0, 4);
  }, [camps, today, gender, grade, region]);

  const pathwayAdvice = useMemo(() => {
    if (isHs) {
      return {
        headline: "High School WIAA Winter → Spring/Summer AAU & Live Periods",
        body: "In grades 9–12, November–February belongs to WIAA high school basketball (JV/Varsity). Use Jan–Mar tryouts to join a Puget Sound AAU club or training academy for April–July weekend tournaments, June HS team camps, and NCAA Live Period showcases.",
        nextWindow: "Spring/Summer AAU Tryouts: Feb – Mar 2027",
      };
    }
    if (track === "exploring" || gradeNum <= 4) {
      return {
        headline: "Start With Skills Clinics, School-Break Camps & Intro Feeder Tryouts",
        body: `For ${gradeNum}th grade players moving up from community rec (YMCA / Boys & Girls Club), start with an academy skills clinic or break camp to build ball-handling and game confidence, then attend September tryouts for your local high school feeder select program (many offer both A/Gold and B/Silver squads).`,
        nextWindow: "Winter Break & Mid-Winter Camps (Dec/Feb) · Feeder Tryouts (Sept–Oct)",
      };
    }
    if (track === "feeder") {
      return {
        headline: "Winter HS Feeder League + 2–4 WA State Qualifier Tournaments",
        body: `In ${region}, ${gradeNum}th grade winter select teams play weekend league games Dec–Feb plus 2–4 local WA State Qualifier tournaments aiming for March's WA State Middle School Championships in Spokane. Most feeder tryouts run in September/October based on your future high school boundary.`,
        nextWindow: "Winter Qualifiers: Dec – Feb · WA State (Spokane): March",
      };
    }
    return {
      headline: "Spring & Summer AAU Travel Club & Puget Sound Weekend Circuit",
      body: `After winter school/feeder ball wraps in March, ${gradeNum}th grade players shift to AAU clubs (Feb–Mar tryouts) competing April–July across Pacific Courts, EBC, Bellevue College, Auburn, and Centralia's NW Sports Hub.`,
      nextWindow: "Spring AAU Tryouts: Feb – Mar 2027 · Season: Apr – Jul",
    };
  }, [isHs, track, gradeNum, region]);

  function handleSavePreset() {
    const label = `${formatGradeShort(grade)} ${gender === "all" ? "Hoops" : gender} · ${region}`.slice(0, 32);
    addFamilyPreset({ label, gender, grade, region });
    setSavedPreset(true);
    setTimeout(() => setSavedPreset(false), 3000);
  }

  const finderUrl = `/?${new URLSearchParams({
    ...(gender !== "all" ? { gender } : {}),
    grade,
    region,
  }).toString()}`;

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5 border-cyan-500/25">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" /> Interactive Zero-PII Matcher
          </div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
            FIND YOUR WASHINGTON YOUTH BASKETBALL PATH
          </h2>
        </div>
        <button
          type="button"
          onClick={handleSavePreset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/45 text-emerald-200 hover:bg-emerald-500/25 text-xs font-bold transition cursor-pointer"
        >
          {savedPreset ? <Check className="w-4 h-4 text-emerald-300" /> : <Heart className="w-4 h-4 text-amber-400" />}
          {savedPreset ? "Saved to My Family Presets!" : "Save as My Family Preset"}
        </button>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-slate-950/75 border border-slate-800 rounded-xl p-4">
        <div className="md:col-span-5">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            1. Your Area / Region
          </label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white"
          >
            {REGION_CHOICES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            2. Grade Level
          </label>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white"
          >
            {["3", "4", "5", "6", "7", "8"].map((g) => (
              <option key={g} value={g}>
                {formatGradeLabel(g)}
              </option>
            ))}
            <option value="hs">High School (9th–12th)</option>
          </select>
        </div>

        <div className="md:col-span-4">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            3. Division
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900 border border-slate-700 p-1">
            {(["Girls", "Boys", "all"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                  gender === g ? "bg-amber-400 text-slate-950" : "text-slate-300 hover:text-white"
                }`}
              >
                {g === "all" ? "Both" : g}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-12 pt-1">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            4. Primary Goal Right Now
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {TRACK_CHOICES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTrack(opt.id)}
                className={`rounded-xl p-3 border text-left transition cursor-pointer ${
                  track === opt.id
                    ? "bg-amber-500/15 border-amber-400/55 text-white"
                    : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="font-bold text-xs sm:text-sm">{opt.label}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{opt.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Personalized Action Plan */}
      <div className="rounded-xl bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-cyan-500/10 border border-amber-400/30 p-4 sm:p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Recommended Playbook
          </div>
          <span className="text-[11px] font-bold text-emerald-300">{pathwayAdvice.nextWindow}</span>
        </div>
        <h3 className="font-display italic font-extrabold text-xl sm:text-2xl text-white">
          {pathwayAdvice.headline}
        </h3>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{pathwayAdvice.body}</p>
      </div>

      {/* Live Matched Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Winter Leagues & Feeders */}
        {!isHs && (
          <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display italic font-extrabold text-lg text-white flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-emerald-400" />
                WINTER LEAGUES &amp; HS FEEDERS ({region})
              </h3>
              <Link href="/leagues" className="text-[11px] font-semibold text-emerald-300 hover:underline">
                All Leagues →
              </Link>
            </div>
            <div className="space-y-2">
              {matchedLeagues.map((l) => (
                <div key={l.slug} className="rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-white">{l.name}</span>
                    <span className="text-[10px] text-emerald-300 font-semibold">{l.season_window}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Grades {l.grades} · {l.aau_required ? "AAU Sanctioned" : "No AAU Card Needed"}
                  </div>
                </div>
              ))}
              {matchedFeeders.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {matchedFeeders.map((f) => (
                    <Link
                      key={f.slug}
                      href={`/programs/${f.slug}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 hover:border-emerald-400/50 text-[11px] font-semibold text-slate-200 hover:text-emerald-200 transition"
                    >
                      {f.short_name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Clubs & Training Academies */}
        <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display italic font-extrabold text-lg text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-cyan-400" />
              CLUBS &amp; TRAINING ACADEMIES
            </h3>
            <Link href="/tryouts" className="text-[11px] font-semibold text-amber-300 hover:underline">
              Tryout Windows →
            </Link>
          </div>
          <div className="space-y-2">
            {matchedClubs.slice(0, 4).map((p) => (
              <div
                key={p.slug}
                className="rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <Link href={`/programs/${p.slug}`} className="font-bold text-xs text-white hover:text-amber-300 block truncate transition">
                    {p.name}
                  </Link>
                  <div className="text-[11px] text-slate-400 truncate">
                    {p.city} · {p.tryout_window}
                  </div>
                </div>
                {(p.tryouts_url || p.website) && (
                  <a
                    href={p.tryouts_url || p.website || "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-bold text-cyan-300 hover:underline shrink-0 inline-flex items-center gap-0.5"
                  >
                    Site <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Matching Tournaments */}
        <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display italic font-extrabold text-lg text-white flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-400" />
              MATCHED UPCOMING TOURNAMENTS
            </h3>
            <Link href={finderUrl} className="text-[11px] font-semibold text-amber-300 hover:underline">
              See All Matching →
            </Link>
          </div>
          <div className="space-y-2">
            {matchedTournaments.map((t) => (
              <Link
                key={t.slug}
                href={`/tournaments/${t.slug}`}
                className="rounded-lg bg-slate-950/80 border border-slate-800 hover:border-amber-400/45 px-3 py-2 flex items-center justify-between gap-2 transition group"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-cyan-300 tabular-nums">
                    {formatDateRange(t.start_date, t.end_date)} · {t.city}
                  </div>
                  <div className="font-bold text-xs text-white group-hover:text-amber-300 truncate">{t.name}</div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-300 shrink-0" />
              </Link>
            ))}
          </div>
        </div>

        {/* Matching Camps & Clinics */}
        <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display italic font-extrabold text-lg text-white flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-emerald-400" />
              MATCHED CAMPS &amp; SKILLS CLINICS
            </h3>
            <Link href="/camps" className="text-[11px] font-semibold text-emerald-300 hover:underline">
              All Camps →
            </Link>
          </div>
          <div className="space-y-2">
            {matchedCamps.map((c) => (
              <div
                key={c.slug}
                className="rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase text-emerald-300">
                    {campTypeLabel(c.camp_type)} · {c.city}
                  </div>
                  <div className="font-bold text-xs text-white truncate">{c.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {c.date_window} · {c.price_note}
                  </div>
                </div>
                {c.website_url && (
                  <a
                    href={c.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-bold text-amber-300 hover:underline shrink-0 inline-flex items-center gap-0.5"
                  >
                    Info <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Region Jump */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
        <span className="text-slate-400 inline-flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-amber-400" />
          Want the full local breakdown for {region}?
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {getRegionSlugByName(region) && (
            <Link href={`/regions/${getRegionSlugByName(region)}`} className="font-bold text-cyan-300 hover:underline">
              Open {region} Regional Hub →
            </Link>
          )}
          <Link href="/venues" className="font-bold text-amber-300 hover:underline">
            Interactive Gym Map →
          </Link>
        </div>
      </div>
    </section>
  );
}
