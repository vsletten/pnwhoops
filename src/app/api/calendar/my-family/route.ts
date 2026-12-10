import { NextResponse } from "next/server";
import { getTournamentsBySlugs } from "@/lib/queries";
import { buildMultiTournamentIcs } from "@/lib/ics";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rawSlugs = url.searchParams.get("slugs") || "";
  const slugs = rawSlugs
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);

  const tournaments = getTournamentsBySlugs(slugs);
  const ics = buildMultiTournamentIcs("PNW Hoops — My Family Schedule", tournaments);

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pnw-hoops-my-family.ics"',
      "Cache-Control": "no-store",
    },
  });
}
