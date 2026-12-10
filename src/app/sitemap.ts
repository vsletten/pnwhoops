import type { MetadataRoute } from "next";
import { getAllVenues } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://pnwhoops.ai";
  const now = new Date();
  const venues = getAllVenues();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/venues`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/leagues`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/programs`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/tryouts`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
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

  return [...staticRoutes, ...venueRoutes];
}
