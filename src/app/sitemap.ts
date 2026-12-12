import type { MetadataRoute } from "next";
import { getAllTournaments, getAllVenues } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://pnwhoops.ai";
  const now = new Date();
  const venues = getAllVenues();
  const tournaments = getAllTournaments();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/this-weekend`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${base}/season`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/guide`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/camps`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/venues`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/leagues`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/programs`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/tryouts`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/sponsors`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/status`, lastModified: now, changeFrequency: "daily", priority: 0.4 },
  ];

  const venueRoutes: MetadataRoute.Sitemap = venues.map((v) => ({
    url: `${base}/venues/${v.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: v.is_featured ? 0.9 : 0.8,
  }));

  const tournamentRoutes: MetadataRoute.Sitemap = tournaments.map((t) => ({
    url: `${base}/tournaments/${t.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: t.is_state_qualifier === 1 ? 0.85 : 0.75,
  }));

  return [...staticRoutes, ...venueRoutes, ...tournamentRoutes];
}
