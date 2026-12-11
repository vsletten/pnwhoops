import { getDb } from "@/lib/db";
import { seedAllCatalogData } from "@/lib/queries";

const USER_AGENT = "PNWHoopsSync/1.0 (+https://pnwhoops.ai)";

function recordSyncRun(sourceSlug: string, status: string, recordsSynced: number, message: string) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO sync_runs (source_slug, started_at, finished_at, status, records_synced, message)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(sourceSlug, now, now, status, recordsSynced, message);
}

async function verifyLiveTourneyMachineLinks(): Promise<{ checked: number; verified: number }> {
  const db = getDb();
  const rows = db
    .prepare("SELECT id, slug, schedule_url FROM tournaments WHERE schedule_url LIKE '%tourneymachine.com%'")
    .all() as Array<{ id: number; slug: string; schedule_url: string }>;

  let verified = 0;
  const today = new Date().toISOString().slice(0, 10);

  for (const row of rows) {
    try {
      const res = await fetch(row.schedule_url, {
        headers: { "User-Agent": USER_AGENT },
        redirect: "follow",
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        db.prepare("UPDATE tournaments SET last_verified_at = ? WHERE id = ?").run(today, row.id);
        verified += 1;
      }
    } catch {
      // non-fatal network blip
    }
  }
  return { checked: rows.length, verified };
}

async function verifyPublicOperators(): Promise<{ checked: number; verified: number; details: string[] }> {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const targets = [
    { slug: "hoopsource", url: "https://hoopsourcebasketball.com/all-events/", platform: "hoopsource" },
    { slug: "premier-hoops", url: "https://www.premierhoops.net/", operatorSlug: "premier-basketball" },
    { slug: "etl", url: "https://www.eastsidetravelleague.org/schedule", leagueSlug: "eastside-travel-league" },
    { slug: "90ten", url: "https://www.90ten.net/tournaments", operatorSlug: "90ten-training" },
  ];

  let verified = 0;
  const details: string[] = [];

  for (const t of targets) {
    try {
      const res = await fetch(t.url, {
        headers: { "User-Agent": USER_AGENT },
        redirect: "follow",
        signal: AbortSignal.timeout(9000),
      });
      if (res.ok) {
        verified += 1;
        details.push(`${t.slug}=200`);
        if (t.platform) {
          db.prepare("UPDATE tournaments SET last_verified_at = ? WHERE platform = ?").run(today, t.platform);
        }
        if (t.operatorSlug) {
          db.prepare("UPDATE tournaments SET last_verified_at = ? WHERE operator_slug = ?").run(today, t.operatorSlug);
        }
        if (t.leagueSlug) {
          db.prepare("UPDATE leagues SET last_verified_at = ? WHERE slug = ?").run(today, t.leagueSlug);
        }
      } else {
        details.push(`${t.slug}=${res.status}`);
      }
    } catch {
      details.push(`${t.slug}=err`);
    }
  }

  return { checked: targets.length, verified, details };
}

export async function runSync(mode: "seed" | "live" = "seed") {
  const counts = seedAllCatalogData();
  recordSyncRun(
    "verified-catalog",
    "ok",
    counts.tournaments + counts.venues + counts.programs + counts.leagues + counts.camps,
    `Synced ${counts.tournaments} tournaments, ${counts.venues} venues, ${counts.programs} programs, ${counts.leagues} winter leagues, and ${counts.camps} camps & clinics.`
  );

  if (mode === "live") {
    const tm = await verifyLiveTourneyMachineLinks();
    recordSyncRun(
      "tourney-machine-verify",
      tm.verified > 0 ? "ok" : "partial",
      tm.verified,
      `Verified ${tm.verified}/${tm.checked} public Tourney Machine tournament pages.`
    );

    const ops = await verifyPublicOperators();
    recordSyncRun(
      "public-operators-verify",
      ops.verified >= 3 ? "ok" : "partial",
      ops.verified,
      `Checked ${ops.verified}/${ops.checked} public WA operator feeds (${ops.details.join(", ")}).`
    );
  }

  return counts;
}
