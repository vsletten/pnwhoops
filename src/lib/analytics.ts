import crypto from "node:crypto";
import { getDb, plain } from "./db";

export interface SponsorRow {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  cta_label: string;
  logo_url: string | null;
  target_url: string;
  regions: string;
  slot: string; // 'hub_banner' | 'venue_strip' | 'global_footer'
  accent_color: string;
  active: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export interface AudienceSummary {
  views7d: number;
  uniques7d: number;
  views30d: number;
  uniques30d: number;
  topRegions: Array<{ region: string; views: number }>;
  topEntities: Array<{ entity_slug: string; views: number }>;
}

const DAILY_SALT = process.env.ANALYTICS_SALT || "pnwhoops-daily-privacy-salt-v1";

export function pacificToday(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value || "2026";
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const d = parts.find((p) => p.type === "day")?.value || "01";
  return `${y}-${m}-${d}`;
}

function daysAgoStr(days: number): string {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export function classifyPath(pathname: string): { pathGroup: string; entitySlug: string } {
  const clean = pathname.split("?")[0].replace(/\/+$/, "") || "/";
  if (clean === "/") return { pathGroup: "tournaments", entitySlug: "" };
  if (clean.startsWith("/tournaments/")) {
    return { pathGroup: "tournament", entitySlug: clean.slice("/tournaments/".length).split("/")[0] || "" };
  }
  if (clean.startsWith("/venues/")) {
    return { pathGroup: "venue", entitySlug: clean.slice("/venues/".length).split("/")[0] || "" };
  }
  if (clean === "/venues") return { pathGroup: "venues", entitySlug: "" };
  if (clean.startsWith("/this-weekend")) return { pathGroup: "this-weekend", entitySlug: "" };
  if (clean.startsWith("/season")) return { pathGroup: "season", entitySlug: "" };
  if (clean.startsWith("/camps")) return { pathGroup: "camps", entitySlug: "" };
  if (clean.startsWith("/guide")) return { pathGroup: "guide", entitySlug: "" };
  if (clean.startsWith("/tryouts")) return { pathGroup: "tryouts", entitySlug: "" };
  if (clean.startsWith("/regions/")) {
    return { pathGroup: "region", entitySlug: clean.slice("/regions/".length).split("/")[0] || "" };
  }
  if (clean === "/regions") return { pathGroup: "regions", entitySlug: "" };
  if (clean.startsWith("/programs/")) {
    return { pathGroup: "program", entitySlug: clean.slice("/programs/".length).split("/")[0] || "" };
  }
  if (clean.startsWith("/programs")) return { pathGroup: "programs", entitySlug: "" };
  if (clean.startsWith("/leagues")) return { pathGroup: "leagues", entitySlug: "" };
  if (clean.startsWith("/my-family")) return { pathGroup: "my-family", entitySlug: "" };
  if (clean.startsWith("/status")) return { pathGroup: "status", entitySlug: "" };
  return { pathGroup: "other", entitySlug: "" };
}

export function recordPageView(opts: { pathname: string; ip: string; userAgent: string }) {
  const db = getDb();
  const day = pacificToday();
  const { pathGroup, entitySlug } = classifyPath(opts.pathname);

  let region = "";
  if (pathGroup === "venue" && entitySlug) {
    const row = db.prepare("SELECT region FROM venues WHERE slug = ?").get(entitySlug) as { region?: string } | undefined;
    if (row?.region) region = row.region;
  } else if (pathGroup === "tournament" && entitySlug) {
    const row = db.prepare("SELECT region FROM tournaments WHERE slug = ?").get(entitySlug) as { region?: string } | undefined;
    if (row?.region) region = row.region;
  } else if (pathGroup === "program" && entitySlug) {
    const row = db.prepare("SELECT region FROM programs WHERE slug = ?").get(entitySlug) as { region?: string } | undefined;
    if (row?.region) region = row.region;
  } else if (pathGroup === "region" && entitySlug) {
    region = entitySlug;
  }

  db.prepare(
    `INSERT INTO page_views_daily (day, path_group, region, entity_slug, views)
     VALUES (?, ?, ?, ?, 1)
     ON CONFLICT(day, path_group, region, entity_slug) DO UPDATE SET views = views + 1`
  ).run(day, pathGroup, region, entitySlug);

  const visitorHash = crypto
    .createHash("sha256")
    .update(`${day}|${DAILY_SALT}|${opts.ip}|${opts.userAgent.slice(0, 80)}`)
    .digest("hex")
    .slice(0, 24);

  db.prepare("INSERT OR IGNORE INTO daily_visitors (day, visitor_hash) VALUES (?, ?)").run(day, visitorHash);

  if (Math.random() < 0.02) {
    db.prepare("DELETE FROM daily_visitors WHERE day < ?").run(daysAgoStr(35));
  }
}

export function getActiveSponsorForSlot(slot: string, region?: string | null): SponsorRow | null {
  const db = getDb();
  const today = pacificToday();
  const rows = db
    .prepare(
      `SELECT * FROM sponsors
       WHERE active = 1 AND slot = ?
         AND (starts_at IS NULL OR starts_at <= ?)
         AND (ends_at IS NULL OR ends_at >= ?)
       ORDER BY id ASC`
    )
    .all(slot, today, today)
    .map((r) => plain<SponsorRow>(r));

  if (rows.length === 0) return null;

  const targetRegion = (region || "").trim().toLowerCase();
  const regionalMatches = targetRegion
    ? rows.filter((s) =>
        s.regions
          .split(",")
          .map((x) => x.trim().toLowerCase())
          .includes(targetRegion)
      )
    : [];

  const pool =
    regionalMatches.length > 0
      ? regionalMatches
      : rows.filter((s) => s.regions.trim() === "*" || s.regions.toLowerCase().includes("all"));

  if (pool.length === 0) return null;
  return pool[Math.floor(Date.now() / (1000 * 60 * 5)) % pool.length];
}

export function recordSponsorImpression(sponsorId: number) {
  const db = getDb();
  const day = pacificToday();
  db.prepare(
    `INSERT INTO sponsor_events_daily (day, sponsor_id, impressions, clicks)
     VALUES (?, ?, 1, 0)
     ON CONFLICT(day, sponsor_id) DO UPDATE SET impressions = impressions + 1`
  ).run(day, sponsorId);
}

export function recordSponsorClickBySlug(slug: string): string | null {
  const db = getDb();
  const row = db.prepare("SELECT id, target_url FROM sponsors WHERE slug = ? AND active = 1").get(slug) as
    | { id: number; target_url: string }
    | undefined;
  if (!row) return null;

  const day = pacificToday();
  db.prepare(
    `INSERT INTO sponsor_events_daily (day, sponsor_id, impressions, clicks)
     VALUES (?, ?, 0, 1)
     ON CONFLICT(day, sponsor_id) DO UPDATE SET clicks = clicks + 1`
  ).run(day, row.id);

  return row.target_url;
}

export function getAudienceSummary(): AudienceSummary {
  const db = getDb();
  const since7 = daysAgoStr(6);
  const since30 = daysAgoStr(29);

  const v7 = db.prepare("SELECT COALESCE(SUM(views), 0) AS n FROM page_views_daily WHERE day >= ?").get(since7) as { n: number };
  const u7 = db.prepare("SELECT COUNT(*) AS n FROM daily_visitors WHERE day >= ?").get(since7) as { n: number };
  const v30 = db.prepare("SELECT COALESCE(SUM(views), 0) AS n FROM page_views_daily WHERE day >= ?").get(since30) as { n: number };
  const u30 = db.prepare("SELECT COUNT(*) AS n FROM daily_visitors WHERE day >= ?").get(since30) as { n: number };

  const topRegions = db
    .prepare(
      `SELECT region, SUM(views) AS views
       FROM page_views_daily
       WHERE day >= ? AND region != ''
       GROUP BY region
       ORDER BY views DESC
       LIMIT 6`
    )
    .all(since30)
    .map((r) => plain<{ region: string; views: number }>(r));

  const topEntities = db
    .prepare(
      `SELECT entity_slug, SUM(views) AS views
       FROM page_views_daily
       WHERE day >= ? AND entity_slug != ''
       GROUP BY entity_slug
       ORDER BY views DESC
       LIMIT 6`
    )
    .all(since30)
    .map((r) => plain<{ entity_slug: string; views: number }>(r));

  return {
    views7d: Number(v7?.n || 0),
    uniques7d: Number(u7?.n || 0),
    views30d: Number(v30?.n || 0),
    uniques30d: Number(u30?.n || 0),
    topRegions,
    topEntities,
  };
}
