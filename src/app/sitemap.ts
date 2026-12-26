import type { MetadataRoute } from "next";
import { getCategoriesWithCounts, queryApps } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://cycafe.in").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/apps`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/categories`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/search`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  let appRoutes: MetadataRoute.Sitemap = [];
  try {
    const appsRes = await queryApps({
      includeAllStatuses: false,
      limit: 500,
      page: 1,
    });
    appRoutes = appsRes.items
      .filter((app) => app.status === "published")
      .map((app) => ({
        url: `${BASE_URL}/app/${app.slug}`,
        lastModified: app.updated_at ? new Date(app.updated_at) : now,
        changeFrequency: "weekly" as const,
        priority: app.featured ? 0.85 : 0.75,
      }));
  } catch {
    appRoutes = [];
  }

  let categoryRoutes: MetadataRoute.Sitemap = [];
  try {
    const categories = await getCategoriesWithCounts();
    categoryRoutes = categories.map((cat) => ({
      url: `${BASE_URL}/category/${cat.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch {
    categoryRoutes = [];
  }

  return [...staticRoutes, ...appRoutes, ...categoryRoutes];
}
