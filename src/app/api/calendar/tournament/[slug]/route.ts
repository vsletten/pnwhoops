import { NextResponse } from "next/server";
import { getTournamentBySlug } from "@/lib/queries";
import { buildTournamentIcs } from "@/lib/ics";

export async function GET(_req: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug: rawSlug } = await context.params;
  const slug = rawSlug.replace(/\.ics$/i, "");
  const tournament = getTournamentBySlug(slug);
  if (!tournament) {
    return NextResponse.json({ error: "Tournament not found" }, { status: 404 });
  }

  const ics = buildTournamentIcs(tournament);
  const safeFilename = tournament.slug.replace(/[^a-z0-9-]/gi, "") || "tournament";
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeFilename}.ics"`,
      "Cache-Control": "public, max-age=1800",
    },
  });
}
