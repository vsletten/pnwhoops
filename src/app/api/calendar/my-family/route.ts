import { NextResponse } from "next/server";
import type { TournamentRow } from "@/lib/db";
import { getAllTournaments, getTournamentsBySlugs } from "@/lib/queries";
import { buildMultiTournamentIcs } from "@/lib/ics";
import { matchesPresetGender, matchesPresetGrade } from "@/lib/hoops-utils";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rawSlugs = url.searchParams.get("slugs") || "";
  const slugs = rawSlugs
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);

  const genderParam = url.searchParams.get("gender") || "all";
  const gender: "all" | "Girls" | "Boys" =
    genderParam === "Girls" || genderParam === "Boys" ? genderParam : "all";
  const grade = (url.searchParams.get("grade") || "all").trim();
  const region = (url.searchParams.get("region") || "all").trim();
  const rawTitle = (url.searchParams.get("title") || "").trim().slice(0, 80);
  const isDownload = url.searchParams.get("download") === "1";

  let tournaments: TournamentRow[] = [];
  let defaultTitle = "PNW Hoops — My Family Schedule";

  if (slugs.length > 0) {
    tournaments = getTournamentsBySlugs(slugs);
  } else if (gender !== "all" || grade !== "all" || region !== "all") {
    tournaments = getAllTournaments().filter((t) => {
      if (!matchesPresetGender(t.genders, gender)) return false;
      if (!matchesPresetGrade(t.min_grade, t.max_grade, grade)) return false;
      if (region !== "all" && t.region !== region) return false;
      return true;
    });
    const parts = [
      grade === "hs" ? "HS (9-12)" : grade !== "all" ? `${grade}th Grade` : null,
      gender !== "all" ? gender : null,
      region !== "all" ? region : null,
    ].filter(Boolean);
    defaultTitle = `PNW Hoops — ${parts.join(" ") || "WA"} Schedule`;
  } else {
    tournaments = [];
  }

  const calName = rawTitle ? `PNW Hoops — ${rawTitle}` : defaultTitle;
  const ics = buildMultiTournamentIcs(calName, tournaments);

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": isDownload
        ? 'attachment; filename="pnw-hoops-schedule.ics"'
        : 'inline; filename="pnw-hoops-schedule.ics"',
      "Cache-Control": isDownload ? "no-store" : "public, max-age=1800",
    },
  });
}
