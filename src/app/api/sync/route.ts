import { NextResponse } from "next/server";
import { getHomeStats, getRecentSyncRuns } from "@/lib/queries";
import { runSync } from "@/lib/sync";

export async function GET() {
  const stats = getHomeStats();
  const recentRuns = getRecentSyncRuns(6);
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
  const secret = process.env.SYNC_SECRET?.trim();
  const authHeader = req.headers.get("authorization") || "";
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const counts = await runSync("live");
  return NextResponse.json({ ok: true, counts });
}
