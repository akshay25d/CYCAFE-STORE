"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, ExternalLink, Heart } from "lucide-react";
import type { ApplicationSummary } from "@/lib/types";
import { PRICE_META } from "@/lib/constants";
import { cn } from "@/lib/format";
import { useStoreClient } from "@/components/providers/StoreClientProvider";
import { PlatformBadge } from "./PlatformBadge";
import { StarRating } from "./StarRating";
import { StatusBadge } from "./StatusBadge";

export interface AppCardProps {
  app: ApplicationSummary;
  variant?: "grid" | "list";
  compact?: boolean;
  className?: string;
}

const DEFAULT_ICON = "/images/icons/cycafe-default.svg";

export function AppCard({
  app,
  variant = "grid",
  compact = false,
  className,
}: AppCardProps) {
  const { isWishlisted, toggleWishlist } = useStoreClient();
  const [imgSrc, setImgSrc] = useState(app.icon_url || DEFAULT_ICON);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setImgSrc(app.icon_url || DEFAULT_ICON);
  }, [app.icon_url]);

  const saved = mounted ? isWishlisted(app.slug) : false;
  const isWebOnly =
    app.platforms.length === 1 && app.platforms[0] === "web";
  const versionLabel = app.latest_release?.version
    ? `v${app.latest_release.version}`
    : null;
  const priceLabel =
    app.price_label && app.price_label.trim().length > 0
      ? app.price_label
      : PRICE_META[app.price_type].label;

  const actionHref = isWebOnly ? `/app/${app.slug}` : `/download/${app.slug}`;
  const actionText = isWebOnly ? "Open Web App" : "Install";

  if (variant === "list") {
    return (
      <article
        className={cn(
          "card-surface group relative flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center",
          className
        )}
      >
        <Link
          href={`/app/${app.slug}`}
          className="flex min-w-0 flex-1 items-start gap-4 rounded-xl focus-visible:outline-2 focus-visible:outline-blue-500 sm:items-center"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/10 transition-transform duration-200 group-hover:scale-105">
            <img
              src={imgSrc}
              alt={`${app.name} icon`}
              onError={() => setImgSrc(DEFAULT_ICON)}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate font-display text-base font-semibold text-[var(--text-primary)] group-hover:text-blue-400 transition-colors">
                {app.name}
              </h3>
              {app.is_sample && (
                <StatusBadge status="sample" label="Sample" className="px-2 py-0 text-[10px]" />
              )}
              <StatusBadge
                status={app.price_type}
                label={priceLabel}
                className="px-2 py-0 text-[10px]"
              />
            </div>

            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              <span>{app.category?.name ?? "App"}</span>
              {versionLabel && <span> • {versionLabel}</span>}
              <span> • {app.developer}</span>
            </p>

            {!compact && (
              <p className="mt-1.5 line-clamp-1 text-sm text-[var(--text-secondary)]">
                {app.short_description}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StarRating
                rating={app.rating_count > 0 ? app.rating_avg : null}
                count={app.rating_count}
                size="sm"
              />
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                |
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {app.platforms.map((platform) => (
                  <PlatformBadge key={platform} platform={platform} compact />
                ))}
              </div>
            </div>
          </div>
        </Link>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(app.slug, app.name)}
            aria-label={saved ? `Remove ${app.name} from saved apps` : `Save ${app.name}`}
            aria-pressed={saved}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-xl border transition",
              saved
                ? "border-rose-500/40 bg-rose-500/15 text-rose-500"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] hover:border-rose-500/40 hover:text-rose-400"
            )}
          >
            <Heart className={cn("h-4 w-4", saved && "fill-rose-500")} />
          </button>
          <Link
            href={actionHref}
            className="btn-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold whitespace-nowrap"
          >
            {isWebOnly ? (
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{actionText}</span>
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "card-surface group relative flex h-full flex-col rounded-2xl",
        compact ? "p-4" : "p-5",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/app/${app.slug}`}
          className="flex min-w-0 flex-1 items-start gap-3.5 rounded-xl focus-visible:outline-2 focus-visible:outline-blue-500"
        >
          <div
            className={cn(
              "relative shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/10 transition-transform duration-200 group-hover:scale-105",
              compact ? "h-12 w-12" : "h-14 w-14"
            )}
          >
            <img
              src={imgSrc}
              alt={`${app.name} icon`}
              onError={() => setImgSrc(DEFAULT_ICON)}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <h3
              className={cn(
                "truncate font-display font-semibold text-[var(--text-primary)] transition-colors group-hover:text-blue-400",
                compact ? "text-sm" : "text-base"
              )}
            >
              {app.name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
              <span>{app.category?.name ?? "App"}</span>
              {versionLabel && <span> • {versionLabel}</span>}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <StatusBadge
                status={app.price_type}
                label={priceLabel}
                className="px-2 py-0 text-[10px]"
              />
              {app.is_sample && (
                <StatusBadge
                  status="sample"
                  label="Sample"
                  className="px-2 py-0 text-[10px]"
                />
              )}
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(app.slug, app.name)}
          aria-label={saved ? `Remove ${app.name} from saved apps` : `Save ${app.name}`}
          aria-pressed={saved}
          className={cn(
            "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition",
            saved
              ? "border-rose-500/40 bg-rose-500/15 text-rose-500"
              : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] hover:border-rose-500/40 hover:text-rose-400"
          )}
        >
          <Heart className={cn("h-3.5 w-3.5", saved && "fill-rose-500")} />
        </button>
      </div>

      {/* Description */}
      {!compact && (
        <Link href={`/app/${app.slug}`} className="mt-3.5 block">
          <p className="line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {app.short_description}
          </p>
        </Link>
      )}

      {/* Platforms */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        {app.platforms.map((platform) => (
          <PlatformBadge key={platform} platform={platform} compact />
        ))}
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5 mt-4">
        <StarRating
          rating={app.rating_count > 0 ? app.rating_avg : null}
          count={app.rating_count}
          size="sm"
        />

        <Link
          href={actionHref}
          className="btn-primary inline-flex h-8.5 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap"
        >
          {isWebOnly ? (
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{actionText}</span>
        </Link>
      </div>
    </article>
  );
}
