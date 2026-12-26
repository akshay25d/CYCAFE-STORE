"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AppCard } from "@/components/ui/AppCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { PLATFORM_META, SORT_OPTIONS } from "@/lib/constants";
import type { ApplicationSummary, Platform, SortOption } from "@/lib/types";

interface CategoryDetailClientProps {
  categoryName: string;
  apps: ApplicationSummary[];
}

const PLATFORM_OPTIONS: Array<"all" | Platform> = [
  "all",
  "windows",
  "android",
  "web",
];

export function CategoryDetailClient({
  categoryName,
  apps,
}: CategoryDetailClientProps) {
  const [platform, setPlatform] = useState<"all" | Platform>("all");
  const [sort, setSort] = useState<SortOption>("popular");

  const filteredApps = useMemo(() => {
    let list = [...apps];
    if (platform !== "all") {
      list = list.filter((a) => a.platforms.includes(platform));
    }

    switch (sort) {
      case "popular":
        list.sort((a, b) => b.download_count - a.download_count);
        break;
      case "top-rated":
        list.sort((a, b) => (b.rating_avg ?? 0) - (a.rating_avg ?? 0));
        break;
      case "alphabetical":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
      default:
        list.sort(
          (a, b) =>
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
        break;
    }

    return list;
  }, [apps, platform, sort]);

  return (
    <div>
      {/* Controls */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/60 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {PLATFORM_OPTIONS.map((opt) => {
            const active = platform === opt;
            const count =
              opt === "all"
                ? apps.length
                : apps.filter((a) => a.platforms.includes(opt)).length;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setPlatform(opt)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                }`}
              >
                {opt === "all" ? "All Platforms" : PLATFORM_META[opt].label}{" "}
                <span className="opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          aria-label="Sort category apps"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-200"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              Sort: {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Results */}
      {filteredApps.length === 0 ? (
        <EmptyState
          title={`No ${categoryName} apps for ${
            platform === "all" ? "this filter" : PLATFORM_META[platform].label
          }`}
          description="Try switching platform filter or explore all apps across Cycafe Store."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {platform !== "all" && (
                <button
                  type="button"
                  onClick={() => setPlatform("all")}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  Show all {categoryName}
                </button>
              )}
              <Link
                href="/apps"
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Explore All Apps
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredApps.map((app) => (
            <AppCard key={app.id} app={app} />
          ))}
        </div>
      )}
    </div>
  );
}
