import type { Metadata } from "next";
import { SearchClient } from "@/components/store/SearchClient";
import { getCategoriesWithCounts, queryApps } from "@/lib/db/queries";
import type { Platform, SortOption } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search Apps",
  description:
    "Search applications by name, description, tag, or category across Windows, Android, and Web on Cycafe Store.",
};

const VALID_PLATFORMS: Platform[] = ["windows", "android", "web"];
const VALID_SORTS: SortOption[] = ["newest", "popular", "top-rated", "alphabetical"];

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? "";
  return val ?? "";
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const sp = await searchParams;
  const q = getParam(sp.q).trim();
  const category = getParam(sp.category).trim();
  const rawPlatform = getParam(sp.platform) as Platform;
  const platform: Platform | "" = VALID_PLATFORMS.includes(rawPlatform) ? rawPlatform : "";
  const rawSort = getParam(sp.sort) as SortOption;
  const sort: SortOption = VALID_SORTS.includes(rawSort) ? rawSort : "popular";

  const [categories, initialData] = await Promise.all([
    getCategoriesWithCounts(false),
    queryApps({
      q: q || undefined,
      category: category || undefined,
      platform: platform || undefined,
      sort,
      limit: 24,
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Search Cycafe Store
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Find apps by name, feature, tag, or category.
        </p>
      </div>

      <SearchClient
        categories={categories}
        initialData={initialData}
        initialQuery={q}
        initialCategory={category}
        initialPlatform={platform}
        initialSort={sort}
      />
    </div>
  );
}
