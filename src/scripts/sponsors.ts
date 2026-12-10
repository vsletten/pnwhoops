import { getDb, slugify } from "../lib/db";
import { getAudienceSummary, type SponsorRow } from "../lib/analytics";

function parseFlags(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      out[key] = val;
    }
  }
  return out;
}

const [cmd, ...rest] = process.argv.slice(2);
const flags = parseFlags(rest);
const db = getDb();

if (cmd === "list") {
  const rows = db.prepare("SELECT * FROM sponsors ORDER BY active DESC, id ASC").all() as unknown as SponsorRow[];
  if (rows.length === 0) {
    console.log(
      "No sponsors configured yet. Add one with: npx tsx src/scripts/sponsors.ts add --name '...' --tagline '...' --url 'https://...' --regions 'Eastside' --slot hub_banner"
    );
  } else {
    for (const s of rows) {
      console.log(
        `#${s.id} [${s.active ? "ACTIVE" : "PAUSED"}] ${s.slug} | ${s.name} | slot=${s.slot} | regions=${s.regions} | -> ${s.target_url}`
      );
    }
  }
} else if (cmd === "add") {
  const name = flags.name;
  const tagline = flags.tagline;
  const url = flags.url;
  if (!name || !tagline || !url) {
    console.error(
      "Usage: sponsors add --name 'Eastside Sports PT' --tagline 'Same-week youth injury screens' --url 'https://...' [--regions 'Eastside'] [--slot hub_banner|venue_strip] [--cta 'Learn More'] [--logo 'https://...'] [--color '#f59e0b']"
    );
    process.exit(1);
  }
  if (!/^https?:\/\//i.test(url.trim())) {
    console.error("Invalid --url: must start with http:// or https://");
    process.exit(1);
  }
  const slug = flags.slug || slugify(name);
  const regions = flags.regions || "*";
  const slot = flags.slot || "hub_banner";
  const cta = flags.cta || "Learn More";
  const color = flags.color || "#f59e0b";
  const logo = flags.logo || null;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO sponsors (slug, name, tagline, cta_label, logo_url, target_url, regions, slot, accent_color, active, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
     ON CONFLICT(slug) DO UPDATE SET
       name = excluded.name, tagline = excluded.tagline, cta_label = excluded.cta_label,
       logo_url = excluded.logo_url, target_url = excluded.target_url,
       regions = excluded.regions, slot = excluded.slot, accent_color = excluded.accent_color, active = 1`
  ).run(slug, name, tagline, cta, logo, url, regions, slot, color, now);
  console.log(`Activated sponsor '${name}' (slug=${slug}, slot=${slot}, regions=${regions}) -> /go/${slug}`);
} else if (cmd === "pause" || cmd === "enable") {
  const slug = rest[0] || flags.slug;
  if (!slug) {
    console.error(`Usage: sponsors ${cmd} <slug>`);
    process.exit(1);
  }
  const active = cmd === "enable" ? 1 : 0;
  const r = db.prepare("UPDATE sponsors SET active = ? WHERE slug = ?").run(active, slug);
  console.log(`Updated ${r.changes} sponsor(s): ${slug} active=${active}`);
} else if (cmd === "report") {
  const summary = getAudienceSummary();
  console.log("=== PNW HOOPS TRAFFIC SUMMARY ===");
  console.log(`Last  7 days: ${summary.views7d.toLocaleString()} pageviews | ${summary.uniques7d.toLocaleString()} daily uniques`);
  console.log(`Last 30 days: ${summary.views30d.toLocaleString()} pageviews | ${summary.uniques30d.toLocaleString()} daily uniques`);
  if (summary.topRegions.length > 0) {
    console.log("Top regions (30d):", summary.topRegions.map((r) => `${r.region}=${r.views}`).join(", "));
  }
  if (summary.topEntities.length > 0) {
    console.log("Top gym hubs (30d):", summary.topEntities.map((c) => `${c.entity_slug}=${c.views}`).join(", "));
  }

  const sponsorStats = db
    .prepare(
      `SELECT s.slug, s.name, s.regions, s.slot, s.active,
        COALESCE(SUM(e.impressions), 0) AS impressions,
        COALESCE(SUM(e.clicks), 0) AS clicks
       FROM sponsors s
       LEFT JOIN sponsor_events_daily e ON e.sponsor_id = s.id AND e.day >= date('now', '-30 days')
       GROUP BY s.id
       ORDER BY impressions DESC`
    )
    .all() as Array<{
    slug: string;
    name: string;
    regions: string;
    slot: string;
    active: number;
    impressions: number;
    clicks: number;
  }>;

  console.log("\n=== SPONSOR PERFORMANCE (30D) ===");
  if (sponsorStats.length === 0) {
    console.log("(no sponsors configured yet)");
  } else {
    for (const s of sponsorStats) {
      const ctr = s.impressions > 0 ? ((s.clicks / s.impressions) * 100).toFixed(2) : "0.00";
      console.log(`  ${s.name} (${s.regions}/${s.slot}): ${s.impressions} views · ${s.clicks} clicks (${ctr}% CTR)`);
    }
  }
} else {
  console.log("Usage: npx tsx src/scripts/sponsors.ts <list|add|pause|enable|report>");
}
