"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Globe,
  HardDrive,
  Heart,
  Info,
  MessageSquare,
  Monitor,
  Scale,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Star,
  User,
  X,
} from "lucide-react";
import { AppCard } from "@/components/ui/AppCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StarRating } from "@/components/ui/StarRating";
import { useStoreClient } from "@/components/providers/StoreClientProvider";
import { PLATFORM_META, PRICE_META } from "@/lib/constants";
import { formatBytes, formatCompactNumber, formatDate, truncateChecksum } from "@/lib/format";
import type { ApplicationDetail, Platform, Release, Review } from "@/lib/types";

interface AppDetailClientProps {
  app: ApplicationDetail;
}

type DetailTab = "overview" | "screenshots" | "reviews" | "related";

const PLATFORM_ICONS: Record<Platform, React.ComponentType<{ className?: string }>> = {
  windows: Monitor,
  android: Smartphone,
  web: Globe,
};

export function AppDetailClient({ app }: AppDetailClientProps) {
  const { isWishlisted, toggleWishlist, pushToast, recordLocalDownload } =
    useStoreClient();

  const [selectedPlatform, setSelectedPlatform] = useState<Platform>(
    app.platforms[0] ?? "windows"
  );
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const [mainShotIdx, setMainShotIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedChecksum, setCopiedChecksum] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Review form state
  const [reviews, setReviews] = useState<Review[]>(app.reviews);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const wishlisted = isWishlisted(app.slug);

  const activeReleases = useMemo(() => {
    const byPlatform = app.releases
      .filter((r) => r.platform === selectedPlatform)
      .sort(
        (a, b) =>
          new Date(b.published_at).getTime() -
          new Date(a.published_at).getTime()
      );
    return byPlatform;
  }, [app.releases, selectedPlatform]);

  const currentRelease: Release | null =
    activeReleases.find((r) => r.status === "active") ??
    activeReleases[0] ??
    app.latest_release ??
    null;

  const screenshots = app.screenshots.length > 0 ? app.screenshots : [];

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (!lightboxOpen || screenshots.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowRight") {
        setMainShotIdx((prev) => (prev + 1) % screenshots.length);
      } else if (e.key === "ArrowLeft") {
        setMainShotIdx(
          (prev) => (prev - 1 + screenshots.length) % screenshots.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, screenshots.length]);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.clipboard && url) {
        await navigator.clipboard.writeText(url);
      }
      setCopiedShare(true);
      pushToast({
        title: "Link copied!",
        description: `Share link for ${app.name} is on your clipboard.`,
        variant: "success",
      });
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      pushToast({
        title: "Could not copy link",
        description: "Please copy the URL from your browser address bar.",
        variant: "error",
      });
    }
  };

  const handleCopyChecksum = async () => {
    if (!currentRelease?.checksum_sha256) return;
    try {
      await navigator.clipboard.writeText(currentRelease.checksum_sha256);
      setCopiedChecksum(true);
      pushToast({
        title: "SHA-256 copied",
        description: "Checksum copied to clipboard.",
        variant: "success",
      });
      setTimeout(() => setCopiedChecksum(false), 2000);
    } catch {
      pushToast({
        title: "Copy failed",
        description: "Select and copy the checksum manually.",
        variant: "error",
      });
    }
  };

  const handleWebLaunch = () => {
    recordLocalDownload({
      slug: app.slug,
      name: app.name,
      icon_url: app.icon_url,
      platform: "web",
      version: currentRelease?.version ?? "Web",
    });
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewFeedback(null);
    setSubmittingReview(true);

    try {
      const res = await fetch(`/api/apps/${encodeURIComponent(app.slug)}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: authorName.trim(),
          rating,
          title: reviewTitle.trim() || undefined,
          comment: reviewComment.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Could not submit review.");
      }

      const created: Review | undefined = json.data;
      if (created && created.moderation_status === "approved") {
        setReviews((prev) => [created, ...prev]);
        setReviewFeedback({
          type: "success",
          text: "Thank you! Your review has been published.",
        });
      } else {
        setReviewFeedback({
          type: "success",
          text: "Thank you! Your review was submitted and is awaiting moderation.",
        });
      }

      setAuthorName("");
      setRating(5);
      setReviewTitle("");
      setReviewComment("");
    } catch (err) {
      setReviewFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Something went wrong while submitting your review.",
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  const priceDisplay = app.price_label || PRICE_META[app.price_type].label;

  return (
    <div className="space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/apps"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Apps
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(app.slug)}
            aria-pressed={wishlisted}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              wishlisted
                ? "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-300"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-white/10"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
            {wishlisted ? "Saved" : "Wishlist"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-white/10"
          >
            {copiedShare ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
            {copiedShare ? "Copied" : "Share"}
          </button>
        </div>
      </div>

      {/* Main Header Card */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0d152b] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-600/15 blur-[90px]"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <img
              src={app.icon_url}
              alt={`${app.name} icon`}
              className="h-24 w-24 shrink-0 rounded-3xl border border-slate-200 bg-slate-100 object-cover shadow-lg dark:border-white/10 dark:bg-slate-800 sm:h-28 sm:w-28"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {app.category && (
                  <Link
                    href={`/category/${app.category.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-500/20 dark:text-blue-300"
                  >
                    <CategoryIcon icon={app.category.icon} className="h-3.5 w-3.5" />
                    {app.category.name}
                  </Link>
                )}
                {currentRelease && currentRelease.scan_status !== "sample" && (
                  <StatusBadge status={currentRelease.scan_status} />
                )}
                {app.is_sample && (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                    Sample Listing
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                {app.name}
              </h1>

              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                by{" "}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {app.developer}
                </span>
                {currentRelease && (
                  <>
                    {" "}
                    • <span className="font-mono text-xs">v{currentRelease.version}</span>
                  </>
                )}{" "}
                •{" "}
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {priceDisplay}
                </span>
              </p>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {app.short_description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                <div className="inline-flex items-center gap-1.5">
                  <StarRating
                    rating={app.rating_avg ?? 0}
                    size="sm"
                    showValue={false}
                  />
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {app.rating_avg ? app.rating_avg.toFixed(1) : "No ratings yet"}
                  </span>
                  {app.rating_count > 0 && (
                    <span>({app.rating_count} review{app.rating_count === 1 ? "" : "s"})</span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1">
                  <Download className="h-3.5 w-3.5 text-blue-500" />
                  {formatCompactNumber(app.download_count)} recorded downloads
                </span>
              </div>
            </div>
          </div>

          {/* Platform Selector + CTA */}
          <div className="w-full shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-950/60 lg:w-80">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Select Platform
            </p>
            <div className="mb-4 flex flex-wrap gap-1.5">
              {app.platforms.map((p) => {
                const Icon = PLATFORM_ICONS[p];
                const active = selectedPlatform === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSelectedPlatform(p)}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {PLATFORM_META[p].shortLabel}
                  </button>
                );
              })}
            </div>

            {selectedPlatform === "web" ? (
              <a
                href={app.web_url || "#"}
                target={app.web_url ? "_blank" : undefined}
                rel={app.web_url ? "noopener noreferrer" : undefined}
                onClick={handleWebLaunch}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:brightness-110"
              >
                <ExternalLink className="h-4 w-4" />
                Open Web App
              </a>
            ) : (
              <Link
                href={`/download/${app.slug}?platform=${selectedPlatform}${
                  currentRelease && currentRelease.platform === selectedPlatform
                    ? `&releaseId=${encodeURIComponent(currentRelease.id)}`
                    : ""
                }`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110"
              >
                <Download className="h-4 w-4" />
                Download for {PLATFORM_META[selectedPlatform].label}
              </Link>
            )}

            <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {selectedPlatform === "web"
                ? PLATFORM_META.web.installerHint
                : currentRelease?.minimum_os
                ? `Requires: ${currentRelease.minimum_os}`
                : PLATFORM_META[selectedPlatform].installerHint}
            </p>
          </div>
        </div>

        {/* Third-Party Redistribution Notice */}
        {app.is_third_party && (
          <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <p className="leading-relaxed">
                <strong>Third-Party Software Notice:</strong> This application is
                developed by {app.developer}, not Cycafe. Cycafe Store indexes
                authorized or official links for convenient discovery.
              </p>
            </div>
            {app.official_source_url && (
              <a
                href={app.official_source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-semibold transition hover:bg-amber-500/25"
              >
                Official Source
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </section>

      {/* Main Content Grid + Sidebar */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Content Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Application details sections"
            className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white/80 p-1.5 dark:border-white/10 dark:bg-slate-900/60"
          >
            {(
              [
                { id: "overview", label: "Overview" },
                { id: "screenshots", label: `Screenshots (${screenshots.length})` },
                { id: "reviews", label: `Reviews (${reviews.length})` },
                { id: "related", label: `Related Apps (${app.related_apps.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Compact Screenshot Preview */}
              {screenshots.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900/60">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="group relative block w-full overflow-hidden rounded-xl bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <img
                      src={screenshots[mainShotIdx]}
                      alt={`${app.name} screenshot ${mainShotIdx + 1}`}
                      className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      Click to enlarge
                    </span>
                  </button>

                  {screenshots.length > 1 && (
                    <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                      {screenshots.map((shot, idx) => (
                        <button
                          key={shot + idx}
                          type="button"
                          onClick={() => setMainShotIdx(idx)}
                          className={`relative h-16 w-28 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                            idx === mainShotIdx
                              ? "border-blue-500 ring-2 ring-blue-500/25"
                              : "border-transparent opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={shot}
                            alt={`Thumbnail ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Full Description */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  About {app.name}
                </h2>
                <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {app.full_description}
                </div>

                {app.features.length > 0 && (
                  <div className="mt-6">
                    <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                      Key Features
                    </h3>
                    <ul className="grid gap-2.5 sm:grid-cols-2">
                      {app.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-200"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {app.tags.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {app.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/search?q=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-blue-400 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-blue-300"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Version History / Changelog */}
              {app.releases.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
                  <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
                    Version History & Changelog
                  </h2>
                  <div className="space-y-4">
                    {app.releases
                      .slice()
                      .sort(
                        (a, b) =>
                          new Date(b.published_at).getTime() -
                          new Date(a.published_at).getTime()
                      )
                      .map((rel) => (
                        <div
                          key={rel.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-950/50"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                                v{rel.version}
                              </span>
                              <PlatformBadge platform={rel.platform} />
                              <StatusBadge status={rel.scan_status} />
                              {rel.status === "active" && (
                                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-600 dark:text-emerald-300">
                                  Latest
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {formatDate(rel.published_at)}
                            </span>
                          </div>
                          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {rel.release_notes}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>
                              {rel.file_name} • {formatBytes(rel.file_size_bytes)}
                            </span>
                            {rel.platform !== "web" && (
                              <Link
                                href={`/download/${app.slug}?platform=${rel.platform}&releaseId=${encodeURIComponent(rel.id)}`}
                                className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline dark:text-blue-400"
                              >
                                <Download className="h-3.5 w-3.5" />
                                Download v{rel.version}
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SCREENSHOTS TAB */}
          {activeTab === "screenshots" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
              {screenshots.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No screenshots uploaded for this application yet.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {screenshots.map((shot, idx) => (
                    <button
                      key={shot + idx}
                      type="button"
                      onClick={() => {
                        setMainShotIdx(idx);
                        setLightboxOpen(true);
                      }}
                      className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-white/10"
                    >
                      <img
                        src={shot}
                        alt={`${app.name} preview ${idx + 1}`}
                        className="aspect-video w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === "reviews" && (
            <div className="space-y-6">
              {/* Submit Review Form */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                  <MessageSquare className="h-5 w-5 text-blue-500" />
                  Write a Review
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Share honest feedback to help other Cycafe Store users.
                </p>

                <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="review-author"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Your Name *
                      </label>
                      <input
                        id="review-author"
                        type="text"
                        required
                        minLength={2}
                        maxLength={60}
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="e.g. Rohan K."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
                      />
                    </div>

                    <div>
                      <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Rating *
                      </span>
                      <div className="flex items-center gap-1.5 pt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            aria-label={`Rate ${star} out of 5 stars`}
                            className="rounded-md p-1 transition hover:scale-110"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                star <= rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-300 dark:text-slate-600"
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {rating}/5
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-title"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Headline (Optional)
                    </label>
                    <input
                      id="review-title"
                      type="text"
                      maxLength={100}
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Short summary of your experience"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Review *
                    </label>
                    <textarea
                      id="review-comment"
                      required
                      minLength={6}
                      maxLength={1500}
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="What worked well? Any suggestions?"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
                    />
                  </div>

                  {reviewFeedback && (
                    <div
                      className={`rounded-xl px-4 py-3 text-xs font-medium ${
                        reviewFeedback.type === "success"
                          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {reviewFeedback.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                  >
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              </div>

              {/* Reviews List */}
              <div className="space-y-3">
                {reviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-8 text-center text-sm text-slate-500 dark:border-white/15 dark:bg-slate-900/40 dark:text-slate-400">
                    No approved reviews yet. Be the first to review {app.name}!
                  </div>
                ) : (
                  reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900/60"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-blue-500/15 text-xs font-bold text-blue-600 dark:text-blue-300">
                              <User className="h-3.5 w-3.5" />
                            </span>
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {rev.author_name}
                            </span>
                            {rev.is_sample && (
                              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-300">
                                Sample
                              </span>
                            )}
                          </div>
                          {rev.title && (
                            <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                              {rev.title}
                            </h3>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <StarRating rating={rev.rating} size="sm" />
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatDate(rev.created_at)}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {rev.comment}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {/* RELATED TAB */}
          {activeTab === "related" && (
            <div>
              {app.related_apps.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No related applications found yet.
                </p>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  {app.related_apps.map((rel) => (
                    <AppCard key={rel.id} app={rel} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar: App Info */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/60">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Info className="h-4 w-4 text-blue-500" />
              App Info
            </h2>

            <dl className="space-y-3 text-xs">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <User className="h-3.5 w-3.5" />
                  Developer
                </dt>
                <dd className="text-right font-semibold text-slate-900 dark:text-white">
                  {app.developer}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Version
                </dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                  {currentRelease ? `v${currentRelease.version}` : "Web"}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <HardDrive className="h-3.5 w-3.5" />
                  File Size
                </dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {currentRelease
                    ? formatBytes(currentRelease.file_size_bytes)
                    : "Web App"}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  Last Updated
                </dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {formatDate(currentRelease?.published_at ?? app.updated_at)}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Scale className="h-3.5 w-3.5" />
                  License
                </dt>
                <dd className="text-right font-semibold text-slate-900 dark:text-white">
                  {app.license || "Freeware"}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                <dt className="text-slate-500 dark:text-slate-400">Requirements</dt>
                <dd className="max-w-[180px] text-right font-medium text-slate-900 dark:text-white">
                  {currentRelease?.minimum_os || "Modern Browser"}
                </dd>
              </div>

              <div className="flex flex-col gap-1.5 border-b border-slate-100 pb-2.5 dark:border-white/5">
                <dt className="text-slate-500 dark:text-slate-400">Platforms</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {app.platforms.map((p) => (
                    <PlatformBadge key={p} platform={p} />
                  ))}
                </dd>
              </div>

              {currentRelease?.checksum_sha256 && (
                <div className="pt-1">
                  <dt className="mb-1.5 text-slate-500 dark:text-slate-400">
                    SHA-256 Checksum
                  </dt>
                  <dd className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-950/60">
                    <code className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      {truncateChecksum(currentRelease.checksum_sha256, 10, 10)}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyChecksum}
                      aria-label="Copy SHA-256 checksum"
                      className="shrink-0 rounded-md p-1 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      {copiedChecksum ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </dd>
                </div>
              )}

              {app.is_third_party && app.official_source_url && (
                <div className="pt-2">
                  <a
                    href={app.official_source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    Visit Official Source
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </dl>
          </div>
        </aside>
      </div>

      {/* Full-screen Lightbox Modal */}
      {lightboxOpen && screenshots.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Screenshot lightbox"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          {screenshots.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMainShotIdx(
                  (prev) => (prev - 1 + screenshots.length) % screenshots.length
                );
              }}
              aria-label="Previous screenshot"
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          <div
            className="max-h-[85vh] max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={screenshots[mainShotIdx]}
              alt={`${app.name} screenshot ${mainShotIdx + 1}`}
              className="max-h-[80vh] w-auto rounded-2xl border border-white/15 object-contain shadow-2xl"
            />
            <p className="mt-3 text-center text-xs text-slate-300">
              Screenshot {mainShotIdx + 1} of {screenshots.length} — Use ← / →
              keys to navigate, Esc to close
            </p>
          </div>

          {screenshots.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMainShotIdx((prev) => (prev + 1) % screenshots.length);
              }}
              aria-label="Next screenshot"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
