import { NextResponse } from "next/server";
import { getHomeStats, getRecentSyncRuns } from "@/lib/queries";
import { runSync } from "@/lib/sync";
import { isSyncSecretConfigured, verifyBearerSecret } from "@/lib/sync-auth";

export async function GET() {
  const stats = getHomeStats();
  const recentRuns = getRecentSyncRuns(6).map((r) => ({
    id: r.id,
    source_slug: r.source_slug,
    status: r.status,
    records_synced: r.records_synced,
    finished_at: r.finished_at,
  }));
  return NextResponse.json(
    {
      ok: true,
      stats,
      recentRuns,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  const rawSecret = process.env.SYNC_SECRET;
  if (!isSyncSecretConfigured(rawSecret)) {
    return NextResponse.json({ error: "Sync endpoint is not configured" }, { status: 503 });
  }

  if (!verifyBearerSecret(req.headers.get("authorization"), rawSecret.trim())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const counts = await runSync("live");
    return NextResponse.json({
      ok: true,
      counts: {
        venues: counts.venues,
        programs: counts.programs,
        tournaments: counts.tournaments,
        leagues: counts.leagues,
      },
    });
  } catch (err) {
    console.error("[api/sync] Live sync failed:", err);
    return NextResponse.json({ ok: false, error: "Sync execution failed" }, { status: 500 });
  }
}
