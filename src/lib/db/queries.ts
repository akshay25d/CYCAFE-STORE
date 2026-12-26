import type {
  AdminOverviewResponse,
  Application,
  ApplicationDetail,
  ApplicationSummary,
  AppStatus,
  AppsQueryResponse,
  AuditLogEntry,
  Category,
  Platform,
  PriceType,
  Release,
  SortOption,
  StoreDatabase,
  StoreStats,
} from "../types";
import { generateId, readDb } from "./store";

const RELEASE_STATUS_RANK: Record<Release["status"], number> = {
  active: 0,
  draft: 1,
  archived: 2,
};

function sortReleases(releases: Release[]): Release[] {
  return [...releases].sort((a, b) => {
    const rankDiff = RELEASE_STATUS_RANK[a.status] - RELEASE_STATUS_RANK[b.status];
    if (rankDiff !== 0) return rankDiff;
    return (
      new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );
  });
}

function getLatestActiveRelease(sortedReleases: Release[]): Release | null {
  return (
    sortedReleases.find((r) => r.status === "active") ??
    sortedReleases[0] ??
    null
  );
}

/**
 * Enriches an Application record with its category metadata, sorted releases,
 * latest active release, approved review rating metrics, and download count.
 */
export function enrichAppSummary(
  db: StoreDatabase,
  app: Application
): ApplicationSummary {
  const category = db.categories.find((c) => c.id === app.category_id);

  const releases = sortReleases(
    db.releases.filter((r) => r.application_id === app.id)
  );
  const latest_release = getLatestActiveRelease(releases);

  const approvedReviews = db.reviews.filter(
    (r) => r.application_id === app.id && r.moderation_status === "approved"
  );
  const rating_count = approvedReviews.length;
  const rating_avg =
    rating_count > 0
      ? Number(
          (
            approvedReviews.reduce((sum, r) => sum + r.rating, 0) / rating_count
          ).toFixed(1)
        )
      : null;

  const download_count = db.downloadEvents.filter(
    (e) => e.application_id === app.id
  ).length;

  return {
    ...app,
    category,
    latest_release,
    releases,
    rating_avg,
    rating_count,
    download_count,
  };
}

/**
 * Returns public storefront aggregate statistics (published apps only).
 */
export async function getStoreStats(): Promise<StoreStats> {
  const db = await readDb();
  const publishedApps = db.applications.filter((a) => a.status === "published");
  const publishedIds = new Set(publishedApps.map((a) => a.id));

  const total_downloads = db.downloadEvents.filter((e) =>
    publishedIds.has(e.application_id)
  ).length;

  const total_reviews = db.reviews.filter(
    (r) =>
      publishedIds.has(r.application_id) && r.moderation_status === "approved"
  ).length;

  const platformSet = new Set<Platform>();
  for (const app of publishedApps) {
    for (const p of app.platforms) {
      platformSet.add(p);
    }
  }
  const orderedPlatforms: Platform[] = (
    ["windows", "android", "web"] as Platform[]
  ).filter((p) => platformSet.has(p));

  return {
    total_apps: publishedApps.length,
    total_categories: db.categories.length,
    total_downloads,
    total_reviews,
    has_sample_data: publishedApps.some((a) => a.is_sample),
    platforms: orderedPlatforms.length > 0 ? orderedPlatforms : ["windows", "android", "web"],
  };
}

/**
 * Returns all categories annotated with app counts.
 */
export async function getCategoriesWithCounts(
  includeDrafts = false
): Promise<Array<Category & { count: number }>> {
  const db = await readDb();
  const counts = new Map<string, number>();

  for (const app of db.applications) {
    if (!includeDrafts && app.status !== "published") continue;
    counts.set(app.category_id, (counts.get(app.category_id) ?? 0) + 1);
  }

  return db.categories.map((cat) => {
    const count = counts.get(cat.id) ?? 0;
    return {
      ...cat,
      appCount: count,
      count,
    };
  });
}

/**
 * Looks up a single category by slug (case-insensitive).
 */
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;
  const db = await readDb();
  return db.categories.find((c) => c.slug.toLowerCase() === normalized) ?? null;
}

/**
 * Filters, facets, sorts, and paginates applications.
 */
export async function queryApps(params: {
  q?: string;
  category?: string;
  platform?: Platform;
  platforms?: Platform[];
  price?: PriceType;
  featured?: boolean;
  updated?: boolean;
  status?: AppStatus;
  sort?: SortOption;
  page?: number;
  limit?: number;
  includeAllStatuses?: boolean;
}): Promise<AppsQueryResponse> {
  const db = await readDb();
  const includeAll = params.includeAllStatuses === true;

  // Base pool used for facet counts (respects status visibility only)
  const visibleApps = db.applications.filter((app) => {
    if (params.status) {
      return app.status === params.status;
    }
    return includeAll ? true : app.status === "published";
  });

  // Compute facets across visible apps
  const categoryCountMap = new Map<string, number>();
  const platformCounts: Record<Platform, number> = {
    windows: 0,
    android: 0,
    web: 0,
  };
  const priceCounts: Record<PriceType, number> = {
    free: 0,
    paid: 0,
    freemium: 0,
  };

  for (const app of visibleApps) {
    categoryCountMap.set(
      app.category_id,
      (categoryCountMap.get(app.category_id) ?? 0) + 1
    );
    for (const p of app.platforms) {
      platformCounts[p] = (platformCounts[p] ?? 0) + 1;
    }
    priceCounts[app.price_type] = (priceCounts[app.price_type] ?? 0) + 1;
  }

  const categoryFacets = db.categories.map((cat) => {
    const count = categoryCountMap.get(cat.id) ?? 0;
    return { ...cat, appCount: count, count };
  });

  const categoryBySlug = new Map(
    db.categories.map((c) => [c.slug.toLowerCase(), c.id])
  );
  const categoryById = new Map(db.categories.map((c) => [c.id, c]));

  // Enrich visible apps first so sorting and filtering have full context
  let filtered = visibleApps.map((app) => enrichAppSummary(db, app));

  const queryTerm = params.q?.trim().toLowerCase();
  if (queryTerm) {
    const tokens = queryTerm.split(/\s+/).filter(Boolean);
    filtered = filtered.filter((app) => {
      const categoryName = categoryById.get(app.category_id)?.name ?? "";
      const haystack = [
        app.name,
        app.slug,
        app.short_description,
        app.full_description,
        app.developer,
        categoryName,
        ...app.tags,
        ...app.features,
        ...app.platforms,
      ]
        .join(" ")
        .toLowerCase();

      return tokens.every((token) => haystack.includes(token));
    });
  }

  if (params.category) {
    const normalizedCat = params.category.trim().toLowerCase();
    const matchedCatId = categoryBySlug.get(normalizedCat);
    filtered = filtered.filter(
      (app) =>
        app.category_id === matchedCatId || app.category_id === params.category
    );
  }

  if (params.platforms && params.platforms.length > 0) {
    const platSet = new Set(params.platforms);
    filtered = filtered.filter((app) =>
      app.platforms.some((p) => platSet.has(p))
    );
  } else if (params.platform) {
    filtered = filtered.filter((app) =>
      app.platforms.includes(params.platform!)
    );
  }

  if (params.price) {
    filtered = filtered.filter((app) => app.price_type === params.price);
  }

  if (params.featured === true) {
    filtered = filtered.filter((app) => app.featured);
  }

  if (params.updated === true) {
    // Filter to apps with a recent release or multiple version history entries
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    filtered = filtered.filter((app) => {
      const latestMs = app.latest_release
        ? new Date(app.latest_release.published_at).getTime()
        : 0;
      const updatedMs = new Date(app.updated_at).getTime();
      return (
        app.releases.length > 1 ||
        latestMs >= thirtyDaysAgo ||
        updatedMs >= thirtyDaysAgo
      );
    });
  }

  // Sort results
  const sort: SortOption = params.sort ?? (params.updated ? "newest" : "newest");
  filtered.sort((a, b) => {
    switch (sort) {
      case "popular": {
        if (b.download_count !== a.download_count) {
          return b.download_count - a.download_count;
        }
        return (
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
      }
      case "top-rated": {
        const aScore = a.rating_avg ?? -1;
        const bScore = b.rating_avg ?? -1;
        if (bScore !== aScore) return bScore - aScore;
        if (b.rating_count !== a.rating_count) {
          return b.rating_count - a.rating_count;
        }
        return b.download_count - a.download_count;
      }
      case "alphabetical":
        return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
      case "newest":
      default: {
        const aDate = new Date(
          a.latest_release?.published_at ?? a.updated_at
        ).getTime();
        const bDate = new Date(
          b.latest_release?.published_at ?? b.updated_at
        ).getTime();
        if (bDate !== aDate) return bDate - aDate;
        return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
      }
    }
  });

  const page = Math.max(1, Math.floor(params.page ?? 1));
  const limit = Math.max(1, Math.min(100, Math.floor(params.limit ?? 12)));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return {
    items,
    total,
    page: safePage,
    limit,
    totalPages,
    facets: {
      categories: categoryFacets,
      platforms: platformCounts,
      priceTypes: priceCounts,
    },
  };
}

/**
 * Fetches full application detail by slug, including reviews and up to 4 related apps.
 */
export async function getAppBySlug(
  slug: string,
  includeUnpublished = false
): Promise<ApplicationDetail | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;

  const db = await readDb();
  const app = db.applications.find(
    (a) =>
      a.slug.toLowerCase() === normalized &&
      (includeUnpublished || a.status === "published")
  );
  if (!app) return null;

  const summary = enrichAppSummary(db, app);

  const reviews = db.reviews
    .filter(
      (r) =>
        r.application_id === app.id &&
        (includeUnpublished || r.moderation_status === "approved")
    )
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  // Rank related published apps by same category first, then overlapping platforms, then popularity
  const candidateApps = db.applications
    .filter((a) => a.id !== app.id && a.status === "published")
    .map((candidate) => {
      const sameCategory = candidate.category_id === app.category_id ? 10 : 0;
      const sharedPlatforms = candidate.platforms.filter((p) =>
        app.platforms.includes(p)
      ).length;
      const enriched = enrichAppSummary(db, candidate);
      return {
        enriched,
        score: sameCategory + sharedPlatforms * 2,
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.enriched.download_count - a.enriched.download_count;
    })
    .slice(0, 4)
    .map((entry) => entry.enriched);

  return {
    ...summary,
    reviews,
    related_apps: candidateApps,
  };
}

/**
 * Looks up a raw Application record by ID.
 */
export async function getAppById(id: string): Promise<Application | null> {
  const db = await readDb();
  return db.applications.find((a) => a.id === id) ?? null;
}

/**
 * Aggregates dashboard counts and recent activity for the Admin overview panel.
 */
export async function getAdminOverview(): Promise<AdminOverviewResponse> {
  const db = await readDb();

  let publishedApps = 0;
  let draftApps = 0;
  let unpublishedApps = 0;

  for (const app of db.applications) {
    if (app.status === "published") publishedApps += 1;
    else if (app.status === "draft") draftApps += 1;
    else unpublishedApps += 1;
  }

  const pendingReviews = db.reviews.filter(
    (r) => r.moderation_status === "pending"
  ).length;
  const openMessages = db.contactSubmissions.filter(
    (m) => m.status === "open"
  ).length;

  const recentDownloads = [...db.downloadEvents]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 20);

  const recentAuditLogs = [...db.auditLogs]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 25);

  return {
    stats: {
      totalApps: db.applications.length,
      publishedApps,
      draftApps,
      unpublishedApps,
      totalCategories: db.categories.length,
      totalReleases: db.releases.length,
      totalDownloads: db.downloadEvents.length,
      pendingReviews,
      openMessages,
    },
    recentDownloads,
    recentAuditLogs,
  };
}

/**
 * Appends an immutable audit log entry onto the mutable database object
 * (intended for use inside `mutateDb(...)`).
 */
export function appendAuditLog(
  db: StoreDatabase,
  entry: Omit<AuditLogEntry, "id" | "created_at">
): void {
  db.auditLogs.push({
    ...entry,
    id: generateId("audit"),
    created_at: new Date().toISOString(),
  });
}
