"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Clock,
  Download,
  Heart,
  LayoutDashboard,
  Moon,
  Settings,
  Sun,
  Trash2,
  User,
  Info,
  ArrowRight,
} from "lucide-react";
import { AppCard } from "@/components/ui/AppCard";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useStoreClient } from "@/components/providers/StoreClientProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { formatDate } from "@/lib/format";
import type { ApplicationSummary } from "@/lib/types";

interface AccountClientProps {
  allApps: ApplicationSummary[];
}

type AccountSection = "dashboard" | "downloads" | "wishlist" | "settings";

export function AccountClient({ allApps }: AccountClientProps) {
  const {
    profileName,
    setProfileName,
    wishlist,
    toggleWishlist,
    downloads,
    clearLocalHistory,
    lastVisit,
    pushToast,
  } = useStoreClient();
  const { theme, toggleTheme } = useTheme();

  const [section, setSection] = useState<AccountSection>("dashboard");
  const [nameInput, setNameInput] = useState(profileName);

  const wishlistApps = useMemo(
    () => allApps.filter((a) => wishlist.includes(a.slug)),
    [allApps, wishlist]
  );

  const savedItemsCount = wishlist.length + downloads.length;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || "Cycafe Guest";
    setProfileName(cleaned);
    pushToast({
      title: "Profile updated",
      description: `Local display name saved as "${cleaned}".`,
      variant: "success",
    });
  };

  const handleClearHistory = () => {
    clearLocalHistory();
    pushToast({
      title: "Local history cleared",
      description: "Your local download log and wishlist have been reset.",
      variant: "info",
    });
  };

  const navItems: Array<{
    id: AccountSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      id: "downloads",
      label: "My Downloads",
      icon: Download,
      badge: downloads.length,
    },
    {
      id: "wishlist",
      label: "Wishlist",
      icon: Heart,
      badge: wishlistApps.length,
    },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="space-y-6">
      {/* MVP Mode Notice */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-blue-500/25 bg-blue-500/10 px-4 py-3 text-xs text-blue-800 dark:text-blue-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
        <p className="leading-relaxed">
          <strong>Local MVP Account Mode:</strong> No sign-in is required to
          browse or download apps on Cycafe Store. Your profile name, wishlist,
          and download history are stored locally in your browser and are ready
          for optional <strong>Supabase Auth sync in Phase 2</strong>.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Dashboard Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/60">
            <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-white/10">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow">
                <User className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {profileName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Local Browser Profile
                </p>
              </div>
            </div>

            <nav className="space-y-1" aria-label="Account sections">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {typeof item.badge === "number" && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="space-y-6 lg:col-span-9">
          {/* KPI Cards (shown on Dashboard & Downloads overview) */}
          {section === "dashboard" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900/60">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Total Downloads</span>
                    <Download className="h-4 w-4 text-blue-500" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {downloads.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900/60">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Wishlist Apps</span>
                    <Heart className="h-4 w-4 text-rose-500" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {wishlistApps.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900/60">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Saved Items</span>
                    <Bookmark className="h-4 w-4 text-violet-500" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {savedItemsCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900/60">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Last Visit</span>
                    <Clock className="h-4 w-4 text-emerald-500" />
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                    {lastVisit ? formatDate(lastVisit) : "Today"}
                  </p>
                </div>
              </div>

              {/* Recent Downloads */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Recent Downloads
                  </h2>
                  {downloads.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSection("downloads")}
                      className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      View all
                    </button>
                  )}
                </div>

                {downloads.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No downloads recorded in this browser yet.{" "}
                    <Link
                      href="/apps"
                      className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Explore apps →
                    </Link>
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {downloads.slice(0, 5).map((item, idx) => (
                      <div
                        key={`${item.slug}-${item.downloaded_at}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-slate-950/50"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={item.icon_url}
                            alt={item.name}
                            className="h-10 w-10 rounded-xl bg-slate-200 object-cover dark:bg-slate-800"
                          />
                          <div>
                            <Link
                              href={`/app/${item.slug}`}
                              className="text-sm font-semibold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                            >
                              {item.name}
                            </Link>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <PlatformBadge platform={item.platform} />
                              <span>v{item.version}</span>
                              <span>• {formatDate(item.downloaded_at)}</span>
                            </div>
                          </div>
                        </div>

                        <Link
                          href={`/download/${item.slug}?platform=${item.platform}${
                            item.releaseId
                              ? `&releaseId=${encodeURIComponent(item.releaseId)}`
                              : ""
                          }`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600/10 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white dark:text-blue-300"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download Again
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Wishlist Preview */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Wishlist Preview
                  </h2>
                  {wishlistApps.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSection("wishlist")}
                      className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Manage wishlist
                    </button>
                  )}
                </div>

                {wishlistApps.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Tap the heart icon on any app page to save it here.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {wishlistApps.slice(0, 2).map((app) => (
                      <AppCard key={app.id} app={app} />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* MY DOWNLOADS SECTION */}
          {section === "downloads" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  My Downloads ({downloads.length})
                </h2>
                {downloads.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear Local History
                  </button>
                )}
              </div>

              {downloads.length === 0 ? (
                <EmptyState
                  title="No download history yet"
                  description="Apps you download from Cycafe Store will appear here for quick re-downloading."
                  action={
                    <Link
                      href="/apps"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                    >
                      Explore Apps
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {downloads.map((item, idx) => (
                    <div
                      key={`${item.slug}-${item.downloaded_at}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-950/50"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.icon_url}
                          alt={item.name}
                          className="h-12 w-12 rounded-xl bg-slate-200 object-cover dark:bg-slate-800"
                        />
                        <div>
                          <Link
                            href={`/app/${item.slug}`}
                            className="text-sm font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                          >
                            {item.name}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <PlatformBadge platform={item.platform} />
                            <span>v{item.version}</span>
                            <span>• Downloaded {formatDate(item.downloaded_at)}</span>
                          </div>
                        </div>
                      </div>

                      <Link
                        href={`/download/${item.slug}?platform=${item.platform}${
                          item.releaseId
                            ? `&releaseId=${encodeURIComponent(item.releaseId)}`
                            : ""
                        }`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Again
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* WISHLIST SECTION */}
          {section === "wishlist" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
              <h2 className="mb-5 text-lg font-bold text-slate-900 dark:text-white">
                Wishlist ({wishlistApps.length})
              </h2>

              {wishlistApps.length === 0 ? (
                <EmptyState
                  title="Your wishlist is empty"
                  description="Save apps you want to install later by clicking the heart icon on any app page."
                  action={
                    <Link
                      href="/apps"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                    >
                      Browse Store
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  }
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  {wishlistApps.map((app) => (
                    <div key={app.id} className="space-y-2">
                      <AppCard app={app} />
                      <button
                        type="button"
                        onClick={() => toggleWishlist(app.slug)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove from Wishlist
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SETTINGS SECTION */}
          {section === "settings" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Profile Settings
                </h2>
                <form onSubmit={handleSaveName} className="mt-4 max-w-md space-y-3">
                  <div>
                    <label
                      htmlFor="profile-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Display Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      maxLength={50}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
                  >
                    Save Name
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Appearance
                </h2>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Theme Preference
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Currently using{" "}
                      <span className="font-semibold capitalize">{theme}</span>{" "}
                      mode.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                  >
                    {theme === "dark" ? (
                      <>
                        <Sun className="h-4 w-4 text-amber-400" />
                        Switch to Light Mode
                      </>
                    ) : (
                      <>
                        <Moon className="h-4 w-4 text-blue-600" />
                        Switch to Dark Mode
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-6">
                <h2 className="text-lg font-bold text-rose-700 dark:text-rose-300">
                  Local Data Management
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Remove your local download log and wishlist stored in this
                  browser. This does not affect published apps or server records.
                </p>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear Local History
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
