"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Sparkles } from "lucide-react";
import { AppCard } from "@/components/ui/AppCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { AppCardSkeleton } from "@/components/ui/Skeleton";
import { PLATFORM_META, SORT_OPTIONS } from "@/lib/constants";
import type {
  AppsQueryResponse,
  Category,
  Platform,
  SortOption,
} from "@/lib/types";

interface SearchClientProps {
  categories: Category[];
  initialData: AppsQueryResponse;
  initialQuery: string;
  initialCategory: string;
  initialPlatform: Platform | "";
  initialSort: SortOption;
}

const SUGGESTED_TERMS = ["QR", "PDF", "Racing", "Notes", "Code"];
const PLATFORMS: Platform[] = ["windows", "android", "web"];

export function SearchClient({
  categories,
  initialData,
  initialQuery,
  initialCategory,
  initialPlatform,
  initialSort,
}: SearchClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [platform, setPlatform] = useState<Platform | "">(initialPlatform);
  const [sort, setSort] = useState<SortOption>(initialSort);
  const [data, setData] = useState<AppsQueryResponse>(initialData);
  const [loading, setLoading] = useState(false);

  const isFirstRender = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback(
    async (
      nextQ: string,
      nextCat: string,
      nextPlat: Platform | "",
      nextSort: SortOption
    ) => {
      setLoading(true);
      const sp = new URLSearchParams();
      if (nextQ.trim()) sp.set("q", nextQ.trim());
      if (nextCat) sp.set("category", nextCat);
      if (nextPlat) sp.set("platform", nextPlat);
      if (nextSort !== "popular") sp.set("sort", nextSort);

      const urlStr = sp.toString();
      router.replace(urlStr ? `/search?${urlStr}` : "/search", { scroll: false });

      const apiSp = new URLSearchParams(sp);
      apiSp.set("limit", "24");

      try {
        const res = await fetch(`/api/apps?${apiSp.toString()}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (res.ok && json.success) {
          setData(json.data);
        }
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
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      runSearch(query, category, platform, sort);
    }, 200);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query, category, platform, sort, runSearch]);

  const applySuggestion = (term: string) => {
    setQuery(term);
  };

  return (
    <div className="space-y-6">
      {/* Big Search Input */}
      <div className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70 sm:p-7">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query, category, platform, sort);
          }}
          className="relative"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Cycafe Store — try QR, PDF, Racing, Notes, Code..."
            autoFocus
            aria-label="Search Cycafe Store"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-12 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/70 dark:text-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        {/* Suggested Terms */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-cyan-500" />
            Popular searches:
          </span>
          {SUGGESTED_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => applySuggestion(term)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-blue-300"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("")}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              !category
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(category === cat.slug ? "" : cat.slug)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                category === cat.slug
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Platform Pills + Sort */}
        <div className="flex flex-wrap items-center gap-2">
          {PLATFORMS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatform(platform === p ? "" : p)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                platform === p
                  ? "bg-violet-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
              }`}
            >
              {PLATFORM_META[p].label}
            </button>
          ))}

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            aria-label="Sort search results"
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-slate-600 dark:text-slate-400">
        {query.trim() ? (
          <>
            Found{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {data.total}
            </span>{" "}
            result{data.total === 1 ? "" : "s"} for{" "}
            <span className="font-semibold text-blue-600 dark:text-blue-400">
              “{query.trim()}”
            </span>
          </>
        ) : (
          <>
            Showing{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {data.total}
            </span>{" "}
            apps across Cycafe Store
          </>
        )}
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <AppCardSkeleton key={i} />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState
          title={`No apps found for "${query.trim() || "your filters"}"`}
          description="Try one of these popular Cycafe Store searches or clear your filters."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SUGGESTED_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setCategory("");
                    setPlatform("");
                    setQuery(term);
                  }}
                  className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-3.5 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-500/20 dark:text-blue-300"
                >
                  {term}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("");
                  setPlatform("");
                }}
                className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                Reset Search
              </button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.items.map((app) => (
            <AppCard key={app.id} app={app} />
          ))}
        </div>
      )}
    </div>
  );
}
