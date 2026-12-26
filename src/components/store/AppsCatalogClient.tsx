"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Filter,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Star,
  Download,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { AppCard } from "@/components/ui/AppCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { AppCardSkeleton } from "@/components/ui/Skeleton";
import { PLATFORM_META, PRICE_META, SORT_OPTIONS } from "@/lib/constants";
import { formatBytes, formatCompactNumber } from "@/lib/format";
import type {
  AppsQueryResponse,
  Platform,
  PriceType,
  SortOption,
} from "@/lib/types";

interface AppsCatalogClientProps {
  initialData: AppsQueryResponse;
  initialQuery: {
    q: string;
    category: string;
    platforms: Platform[];
    price: PriceType | "";
    sort: SortOption;
    featured: boolean;
    recent: boolean;
    page: number;
  };
}

const PLATFORMS: Platform[] = ["windows", "android", "web"];
const PRICES: PriceType[] = ["free", "freemium", "paid"];

export function AppsCatalogClient({
  initialData,
  initialQuery,
}: AppsCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState<AppsQueryResponse>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState(initialQuery.q);
  const [category, setCategory] = useState(initialQuery.category);
  const [platforms, setPlatforms] = useState<Platform[]>(initialQuery.platforms);
  const [price, setPrice] = useState<PriceType | "">(initialQuery.price);
  const [sort, setSort] = useState<SortOption>(initialQuery.sort);
  const [featured, setFeatured] = useState(initialQuery.featured);
  const [recent, setRecent] = useState(initialQuery.recent);
  const [page, setPage] = useState(initialQuery.page);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isFirstRender = useRef(true);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeFilterCount =
    (category ? 1 : 0) +
    platforms.length +
    (price ? 1 : 0) +
    (featured ? 1 : 0) +
    (recent ? 1 : 0) +
    (q.trim() ? 1 : 0);

  const fetchApps = useCallback(
    async (params: {
      q: string;
      category: string;
      platforms: Platform[];
      price: PriceType | "";
      sort: SortOption;
      featured: boolean;
      recent: boolean;
      page: number;
    }) => {
      setLoading(true);
      setError(null);

      const sp = new URLSearchParams();
      if (params.q.trim()) sp.set("q", params.q.trim());
      if (params.category) sp.set("category", params.category);
      if (params.platforms.length > 0) sp.set("platform", params.platforms.join(","));
      if (params.price) sp.set("price", params.price);
      if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);
      if (params.featured) sp.set("featured", "true");
      if (params.recent) sp.set("updated", "true");
      if (params.page > 1) sp.set("page", String(params.page));

      const queryString = sp.toString();
      router.replace(queryString ? `/apps?${queryString}` : "/apps", {
        scroll: false,
      });

      const apiParams = new URLSearchParams(sp);
      apiParams.set("limit", "12");

      try {
        const res = await fetch(`/api/apps?${apiParams.toString()}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load applications.");
        }
        setData(json.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load apps right now."
        );
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchApps({ q, category, platforms, price, sort, featured, recent, page });
    }, 180);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [q, category, platforms, price, sort, featured, recent, page, fetchApps]);

  const togglePlatform = (p: Platform) => {
    setPage(1);
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const clearFilters = () => {
    setQ("");
    setCategory("");
    setPlatforms([]);
    setPrice("");
    setSort("newest");
    setFeatured(false);
    setRecent(false);
    setPage(1);
  };

  const renderSidebarContent = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Categories
          </h3>
          {category && (
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setPage(1);
              }}
              className="text-xs font-medium text-blue-500 hover:underline"
            >
              Reset
            </button>
          )}
        </div>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setPage(1);
              setDrawerOpen(false);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
              !category
                ? "bg-blue-600/15 font-semibold text-blue-600 dark:text-blue-300"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
            }`}
          >
            <span>All Categories</span>
            <span className="rounded-md bg-slate-200/70 px-1.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
              {data.facets.categories.reduce((acc, c) => acc + c.count, 0)}
            </span>
          </button>

          {data.facets.categories.map((cat) => {
            const active = category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(active ? "" : cat.slug);
                  setPage(1);
                  setDrawerOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                  active
                    ? "bg-blue-600/15 font-semibold text-blue-600 dark:text-blue-300"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <CategoryIcon icon={cat.icon} className="h-4 w-4 shrink-0" />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="rounded-md bg-slate-200/70 px-1.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Platforms */}
      <div className="border-t border-slate-200 pt-5 dark:border-white/10">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Platform
        </h3>
        <div className="space-y-2">
          {PLATFORMS.map((p) => {
            const checked = platforms.includes(p);
            return (
              <label
                key={p}
                className="flex cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 transition hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <span className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePlatform(p)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-white/20 dark:bg-slate-900"
                  />
                  <span>{PLATFORM_META[p].label}</span>
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {data.facets.platforms[p] ?? 0}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price */}
      <div className="border-t border-slate-200 pt-5 dark:border-white/10">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Price
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setPrice("");
              setPage(1);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              !price
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
            }`}
          >
            All
          </button>
          {PRICES.map((pr) => (
            <button
              key={pr}
              type="button"
              onClick={() => {
                setPrice(price === pr ? "" : pr);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                price === pr
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
              }`}
            >
              {PRICE_META[pr].label} ({data.facets.priceTypes[pr] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {/* Highlights / Update Status */}
      <div className="border-t border-slate-200 pt-5 dark:border-white/10">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Update Status
        </h3>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => {
                setFeatured(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-white/20 dark:bg-slate-900"
            />
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Featured Picks
            </span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5">
            <input
              type="checkbox"
              checked={recent}
              onChange={(e) => {
                setRecent(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-white/20 dark:bg-slate-900"
            />
            <span>Recently Updated</span>
          </label>
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={() => {
            clearFilters();
            setDrawerOpen(false);
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
        >
          <X className="h-3.5 w-3.5" />
          Clear All Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:col-span-3 lg:block">
        <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <SlidersHorizontal className="h-4 w-4 text-blue-500" />
            Filters
          </div>
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Mobile Slide-Over Filter Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter applications"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-white p-5 shadow-2xl dark:bg-[#0b1224]">
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Filter className="h-4 w-4 text-blue-500" />
                Filters
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Catalog Area */}
      <div className="lg:col-span-9">
        {/* Top Controls Bar */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search apps, developers, or tags..."
              aria-label="Search applications"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as SortOption);
                setPage(1);
              }}
              aria-label="Sort applications"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-200"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>

            <div
              className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-slate-950/60"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                className={`rounded-lg p-1.5 transition ${
                  viewMode === "grid"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                className={`rounded-lg p-1.5 transition ${
                  viewMode === "list"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Summary & Active Filter Pills */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-slate-600 dark:text-slate-300">
            Showing{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {data.items.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {data.total}
            </span>{" "}
            applications
          </p>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-600 transition hover:bg-blue-500/20 dark:text-blue-300"
            >
              <X className="h-3 w-3" />
              Clear Filters
            </button>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-600 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <AppCardSkeleton key={idx} />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState
            title="No matching applications"
            description="Try removing a filter or searching with different keywords."
            action={
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Reset all filters
              </button>
            }
          />
        ) : viewMode === "grid" ? (
          <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {data.items.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {data.items.map((app) => (
              <AppCard key={app.id} app={app} variant="list" />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data.totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            {Array.from({ length: data.totalPages }).map((_, idx) => {
              const pNum = idx + 1;
              const isCurrent = pNum === page;
              return (
                <button
                  key={pNum}
                  type="button"
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => setPage(pNum)}
                  className={`h-9 min-w-[36px] rounded-xl px-2.5 text-xs font-semibold transition ${
                    isCurrent
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-white/10"
                  }`}
                >
                  {pNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page >= data.totalPages || loading}
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
