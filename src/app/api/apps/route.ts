import { NextResponse } from "next/server";
import { queryApps } from "@/lib/db/queries";
import type { Platform, PriceType, SortOption } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_PLATFORMS = new Set<Platform>(["windows", "android", "web"]);
const VALID_PRICES = new Set<PriceType>(["free", "paid", "freemium"]);
const VALID_SORTS = new Set<SortOption>([
  "newest",
  "popular",
  "top-rated",
  "alphabetical",
]);

function parsePositiveInt(value: string | null, fallback: number, max: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const q = searchParams.get("q")?.trim() || undefined;
    const category = searchParams.get("category")?.trim().toLowerCase() || undefined;

    const rawPlatform = searchParams.get("platform")?.trim().toLowerCase() || "";
    const parsedPlatforms = rawPlatform
      .split(",")
      .map((p) => p.trim() as Platform)
      .filter((p) => VALID_PLATFORMS.has(p));
    const platform = parsedPlatforms.length === 1 ? parsedPlatforms[0] : undefined;
    const platforms = parsedPlatforms.length > 0 ? parsedPlatforms : undefined;

    const rawPrice = searchParams.get("price")?.trim().toLowerCase() as
      | PriceType
      | undefined;
    const price = rawPrice && VALID_PRICES.has(rawPrice) ? rawPrice : undefined;

    const featuredParam = searchParams.get("featured")?.trim().toLowerCase();
    const featured = featuredParam === "true" || featuredParam === "1" ? true : undefined;

    const updatedParam =
      searchParams.get("updated")?.trim().toLowerCase() ||
      searchParams.get("recent")?.trim().toLowerCase();
    const updated = updatedParam === "true" || updatedParam === "1" ? true : undefined;

    const rawSort = searchParams.get("sort")?.trim().toLowerCase() as
      | SortOption
      | undefined;
    const sort = rawSort && VALID_SORTS.has(rawSort) ? rawSort : "newest";

    const page = parsePositiveInt(searchParams.get("page"), 1, 500);
    const limit = parsePositiveInt(searchParams.get("limit"), 12, 50);

    const data = await queryApps({
      q,
      category,
      platform,
      platforms,
      price,
      featured,
      updated,
      sort,
      page,
      limit,
      includeAllStatuses: false,
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("GET /api/apps error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to query applications." },
      { status: 500 }
    );
  }
}
