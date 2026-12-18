import type { MetadataRoute } from "next";
import { getAllPrograms, getAllTournaments, getAllVenues } from "@/lib/queries";
import { REGION_HUBS } from "@/lib/regions";

export const dynamic = "force-dynamic";

function parseRealDate(raw?: string | null): Date | undefined {
  if (!raw) return undefined;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://pnwhoops.ai";
  const venues = getAllVenues();
  const tournaments = getAllTournaments();
  const programs = getAllPrograms();

  const latestVerifiedMs = [
    ...tournaments.map((t) => parseRealDate(t.last_verified_at)?.getTime() ?? 0),
    ...programs.map((p) => parseRealDate(p.last_verified_at)?.getTime() ?? 0),
  ].reduce((max, ms) => (ms > max ? ms : max), 0);
  const latestVerified = latestVerifiedMs > 0 ? new Date(latestVerifiedMs) : undefined;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, ...(latestVerified ? { lastModified: latestVerified } : {}), changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/this-weekend`, ...(latestVerified ? { lastModified: latestVerified } : {}), changeFrequency: "daily", priority: 0.95 },
    { url: `${base}/season`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/guide`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/regions`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/camps`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/venues`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/leagues`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/programs`, ...(latestVerified ? { lastModified: latestVerified } : {}), changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/tryouts`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/sponsors`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/status`, ...(latestVerified ? { lastModified: latestVerified } : {}), changeFrequency: "daily", priority: 0.4 },
  ];

  const regionRoutes: MetadataRoute.Sitemap = REGION_HUBS.map((r) => ({
    url: `${base}/regions/${r.slug}`,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const venueRoutes: MetadataRoute.Sitemap = venues.map((v) => ({
    url: `${base}/venues/${v.slug}`,
    changeFrequency: "weekly",
    priority: v.is_featured ? 0.9 : 0.8,
  }));

  const tournamentRoutes: MetadataRoute.Sitemap = tournaments.map((t) => {
    const lm = parseRealDate(t.last_verified_at);
    return {
      url: `${base}/tournaments/${t.slug}`,
      ...(lm ? { lastModified: lm } : {}),
      changeFrequency: "weekly",
      priority: t.is_state_qualifier === 1 ? 0.85 : 0.75,
    };
  });

  const programRoutes: MetadataRoute.Sitemap = programs.map((p) => {
    const lm = parseRealDate(p.last_verified_at);
    return {
      url: `${base}/programs/${p.slug}`,
      ...(lm ? { lastModified: lm } : {}),
      changeFrequency: "monthly",
      priority: p.status === "active" ? 0.8 : 0.5,
    };
  });

  return [...staticRoutes, ...regionRoutes, ...venueRoutes, ...tournamentRoutes, ...programRoutes];
}
