import type { Metadata } from "next";
import { Suspense } from "react";
import { AppsCatalogClient } from "@/components/store/AppsCatalogClient";
import { AppCardSkeleton } from "@/components/ui/Skeleton";
import { queryApps } from "@/lib/db/queries";
import type { Platform, PriceType, SortOption } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Apps",
  description:
    "Search, filter, and download curated Windows, Android, and Web applications on Cycafe Store.",
};

const VALID_PLATFORMS: Platform[] = ["windows", "android", "web"];
const VALID_PRICES: PriceType[] = ["free", "freemium", "paid"];
const VALID_SORTS: SortOption[] = ["newest", "popular", "top-rated", "alphabetical"];

interface AppsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? "";
  return val ?? "";
}

export default async function AppsPage({ searchParams }: AppsPageProps) {
  const sp = await searchParams;

  const q = getParam(sp.q).trim();
  const category = getParam(sp.category).trim();
  const rawPlatform = getParam(sp.platform);
  const platforms = rawPlatform
    .split(",")
    .map((p) => p.trim() as Platform)
    .filter((p) => VALID_PLATFORMS.includes(p));
  const rawPrice = getParam(sp.price) as PriceType;
  const price: PriceType | "" = VALID_PRICES.includes(rawPrice) ? rawPrice : "";
  const rawSort = getParam(sp.sort) as SortOption;
  const sort: SortOption = VALID_SORTS.includes(rawSort) ? rawSort : "popular";
  const featured = getParam(sp.featured) === "true";
  const recent = getParam(sp.updated) === "true" || getParam(sp.recent) === "true";
  const page = Math.max(1, parseInt(getParam(sp.page) || "1", 10) || 1);

  const initialData = await queryApps({
    q: q || undefined,
    category: category || undefined,
    platforms: platforms.length > 0 ? platforms : undefined,
    price: price || undefined,
    featured: featured || undefined,
    updated: recent || undefined,
    sort,
    page,
    limit: 12,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          All Applications
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Explore our complete curated catalog across Windows, Android, and Web Apps.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <AppCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <AppsCatalogClient
          initialData={initialData}
          initialQuery={{
            q,
            category,
            platforms,
            price,
            sort,
            featured,
            recent,
            page,
          }}
        />
      </Suspense>
    </div>
  );
}
