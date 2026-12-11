import { getAllLeagues, getAllTournaments, getAllVenues } from "@/lib/queries";
import { SeasonPlannerClient } from "@/components/SeasonPlannerClient";
import type { VenueRow } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Team Season Planner & Shareable Parent Hub",
  description:
    "Build a conflict-free Washington youth basketball tournament schedule for your feeder or AAU team — track WA State Qualifiers, entry fee budgets, gym survival guides, and share one live calendar link with parents.",
  alternates: { canonical: "/season" },
};

export default function SeasonPlannerPage() {
  const tournaments = getAllTournaments();
  const leagues = getAllLeagues();
  const venues = getAllVenues();
  const venuesBySlug: Record<string, VenueRow> = {};
  for (const v of venues) {
    venuesBySlug[v.slug] = v;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <SeasonPlannerClient tournaments={tournaments} leagues={leagues} venuesBySlug={venuesBySlug} />
    </div>
  );
}
