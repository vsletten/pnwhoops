import type { FamilyPreset } from "./db";

export function formatDateRange(startIso: string, endIso: string): string {
  const s = new Date(`${startIso}T12:00:00Z`);
  const e = new Date(`${endIso}T12:00:00Z`);
  if (Number.isNaN(s.getTime())) return startIso;

  const sameMonth = s.getUTCMonth() === e.getUTCMonth() && s.getUTCFullYear() === e.getUTCFullYear();
  const sameDay = startIso === endIso;
  const monShort = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

  if (sameDay) return `${monShort.format(s)} ${s.getUTCDate()}, ${s.getUTCFullYear()}`;
  if (sameMonth) return `${monShort.format(s)} ${s.getUTCDate()}–${e.getUTCDate()}, ${s.getUTCFullYear()}`;
  return `${monShort.format(s)} ${s.getUTCDate()} – ${monShort.format(e)} ${e.getUTCDate()}, ${e.getUTCFullYear()}`;
}

export function pacificTodayIso(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const y = parts.find((p) => p.type === "year")?.value || "2026";
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const d = parts.find((p) => p.type === "day")?.value || "01";
  return `${y}-${m}-${d}`;
}

export function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetweenIso(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T12:00:00Z`).getTime();
  const b = new Date(`${toIso}T12:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / 86_400_000);
}

/**
 * Computes the active or upcoming Fri–Mon weekend window in Pacific Time.
 * Thu–Sun (and Mon holiday): targets the current weekend.
 * Tue–Wed: targets the coming Fri–Mon weekend.
 */
export function getTargetWeekendWindow(todayIso = pacificTodayIso()): {
  fridayIso: string;
  mondayIso: string;
  saturdayIso: string;
  sundayIso: string;
  isGameWeekActive: boolean;
} {
  const d = new Date(`${todayIso}T12:00:00Z`);
  const dow = d.getUTCDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat

  let offsetToFriday = 5 - dow;
  if (dow === 0) offsetToFriday = -2; // Sunday -> this weekend's Friday
  if (dow === 6) offsetToFriday = -1; // Saturday -> yesterday's Friday
  if (dow === 1) offsetToFriday = -3; // Monday (e.g. MLK/Presidents Day) -> include current holiday weekend

  const fridayIso = addDaysIso(todayIso, offsetToFriday);
  const saturdayIso = addDaysIso(fridayIso, 1);
  const sundayIso = addDaysIso(fridayIso, 2);
  const mondayIso = addDaysIso(fridayIso, 3);
  const isGameWeekActive = dow === 4 || dow === 5 || dow === 6 || dow === 0 || dow === 1;

  return { fridayIso, saturdayIso, sundayIso, mondayIso, isGameWeekActive };
}

export function campTypeLabel(type: string): string {
  switch (type) {
    case "winter_break":
      return "Winter Break";
    case "midwinter_break":
      return "Mid-Winter Break";
    case "spring_break":
      return "Spring Break";
    case "summer_camp":
      return "Summer Camp";
    case "skills_clinic":
      return "Skills & Shooting Clinic";
    default:
      return type;
  }
}

export function parseEntryFeeRange(note: string): { min: number; max: number } | null {
  if (!note) return null;
  const matches = [...note.matchAll(/\$\s*([0-9]{2,4}(?:,[0-9]{3})?)/g)]
    .map((m) => parseInt(m[1].replace(/,/g, ""), 10))
    .filter((n) => n >= 50 && n <= 2500);
  if (matches.length === 0) return null;
  return {
    min: Math.min(...matches),
    max: Math.max(...matches),
  };
}

export function parseGameGuaranteeCount(note: string): number | null {
  if (!note) return null;
  const m = note.match(/(\d+)\s*(?:\+)?\s*(?:-|\s)?game/i);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  return Number.isFinite(n) && n > 0 && n <= 12 ? n : null;
}

export function findDateConflicts<T extends { slug: string; name: string; start_date: string; end_date: string }>(
  items: T[]
): Array<{ a: T; b: T }> {
  const sorted = [...items].sort((x, y) => x.start_date.localeCompare(y.start_date));
  const conflicts: Array<{ a: T; b: T }> = [];
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const a = sorted[i];
      const b = sorted[j];
      if (b.start_date <= a.end_date) {
        conflicts.push({ a, b });
      }
    }
  }
  return conflicts;
}

export function matchesPresetGrade(minGrade: number, maxGrade: number, gradeFilter: string): boolean {
  if (!gradeFilter || gradeFilter === "all") return true;
  if (gradeFilter === "hs") return maxGrade >= 9;
  const g = parseInt(gradeFilter, 10);
  if (Number.isNaN(g)) return true;
  return g >= minGrade && g <= maxGrade;
}

export function matchesPresetGender(gendersText: string, genderFilter: "all" | "Girls" | "Boys"): boolean {
  if (genderFilter === "all") return true;
  const lower = gendersText.toLowerCase();
  if (genderFilter === "Girls") return lower.includes("girl");
  if (genderFilter === "Boys") return lower.includes("boy");
  return true;
}

export function matchesFamilyPreset(
  item: { genders: string; min_grade: number; max_grade: number; region: string },
  preset: FamilyPreset
): boolean {
  if (!matchesPresetGender(item.genders, preset.gender)) return false;
  if (!matchesPresetGrade(item.min_grade, item.max_grade, preset.grade)) return false;
  if (preset.region !== "all" && item.region !== preset.region) return false;
  return true;
}

export function formatGradeLabel(grade: string): string {
  if (grade === "all") return "All Grades";
  if (grade === "hs") return "High School (9th–12th)";
  const n = parseInt(grade, 10);
  if (Number.isNaN(n)) return grade;
  const suffix = n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th";
  return `${n}${suffix} Grade`;
}

export function formatGradeShort(grade: string): string {
  if (grade === "all") return "All";
  if (grade === "hs") return "HS";
  const n = parseInt(grade, 10);
  if (Number.isNaN(n)) return grade;
  const suffix = n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th";
  return `${n}${suffix}`;
}

export function formatPresetSummary(preset: FamilyPreset): string {
  const parts: string[] = [];
  if (preset.grade === "hs") parts.push("HS (9–12)");
  else if (preset.grade !== "all") parts.push(formatGradeLabel(preset.grade));
  else parts.push("All Grades");

  if (preset.gender !== "all") parts.push(preset.gender);
  else parts.push("Girls & Boys");

  if (preset.region !== "all") parts.push(preset.region);
  return parts.join(" · ");
}

export function sanitizeFamilyPresets(raw: unknown): FamilyPreset[] {
  if (!Array.isArray(raw)) return [];
  const validGenders = new Set(["all", "Girls", "Boys"]);
  const validGrades = new Set(["all", "3", "4", "5", "6", "7", "8", "hs"]);
  const seen = new Set<string>();
  const out: FamilyPreset[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === "string" ? obj.id.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) : "";
    if (!id || seen.has(id)) continue;
    seen.add(id);

    const gender = typeof obj.gender === "string" && validGenders.has(obj.gender)
      ? (obj.gender as FamilyPreset["gender"])
      : "all";
    const grade = typeof obj.grade === "string" && validGrades.has(obj.grade) ? obj.grade : "all";
    const region = typeof obj.region === "string" ? obj.region.trim().slice(0, 48) || "all" : "all";
    const rawLabel = typeof obj.label === "string" ? obj.label.trim().slice(0, 32) : "";
    const label = rawLabel || formatPresetSummary({ id, label: "", gender, grade, region }).slice(0, 32);

    out.push({ id, label, gender, grade, region });
    if (out.length >= 6) break;
  }

  return out;
}
