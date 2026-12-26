"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  History,
  Info,
  Monitor,
  ShieldCheck,
  Smartphone,
  Terminal,
} from "lucide-react";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useStoreClient } from "@/components/providers/StoreClientProvider";
import { PLATFORM_META } from "@/lib/constants";
import { formatBytes, formatDate } from "@/lib/format";
import type { ApplicationDetail, Platform, Release } from "@/lib/types";

interface DownloadClientProps {
  app: ApplicationDetail;
  initialPlatform?: Platform;
  initialReleaseId?: string;
}

const INSTALL_STEPS: Record<Platform, string[]> = {
  windows: [
    "Click 'Download Installer' above to save the file (.exe / .msi / .zip) to your browser's Downloads folder.",
    "Optional but recommended: Verify the SHA-256 checksum above using Windows PowerShell or CMD.",
    "Double-click the downloaded installer and follow the standard Windows setup wizard.",
    "Launch the application from the Start Menu once installation completes.",
  ],
  android: [
    "Open the downloaded .apk file from your browser notifications or Files app.",
    "If prompted, allow your browser to install unknown apps in Android Settings.",
    "Review the app permissions carefully and tap Install.",
    "Once done, open the app from your home screen or app drawer.",
  ],
  web: [
    "Click 'Open Web App' to launch the application directly in your browser.",
    "No installer or local permissions are required.",
    "Optional: Bookmark the page or use 'Install app / Add to Home Screen' in your browser menu.",
  ],
};

export function DownloadClient({
  app,
  initialPlatform,
  initialReleaseId,
}: DownloadClientProps) {
  const { recordLocalDownload, pushToast } = useStoreClient();

  const resolvedRelease: Release | null = useMemo(() => {
    if (initialReleaseId) {
      const exact = app.releases.find((r) => r.id === initialReleaseId);
      if (exact) return exact;
    }
    const preferredPlatform = initialPlatform ?? app.platforms[0];
    if (preferredPlatform) {
      const matching = app.releases
        .filter((r) => r.platform === preferredPlatform)
        .sort(
          (a, b) =>
            new Date(b.published_at).getTime() -
            new Date(a.published_at).getTime()
        );
      if (matching.length > 0) return matching[0];
    }
    return app.latest_release ?? app.releases[0] ?? null;
  }, [app, initialPlatform, initialReleaseId]);

  const activePlatform: Platform =
    resolvedRelease?.platform ?? initialPlatform ?? app.platforms[0] ?? "windows";

  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"preparing" | "ready" | "started">("preparing");
  const [copiedChecksum, setCopiedChecksum] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const downloadHref = resolvedRelease
    ? `/api/download/${encodeURIComponent(app.slug)}?releaseId=${encodeURIComponent(
        resolvedRelease.id
      )}&platform=${encodeURIComponent(activePlatform)}`
    : `/api/download/${encodeURIComponent(app.slug)}?platform=${encodeURIComponent(
        activePlatform
      )}`;

  // Smooth progress animation on mount
  useEffect(() => {
    setProgress(12);
    setStatus("preparing");

    const t1 = setTimeout(() => setProgress(48), 350);
    const t2 = setTimeout(() => setProgress(82), 850);
    const t3 = setTimeout(() => {
      setProgress(100);
      setStatus("ready");
    }, 900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [resolvedRelease?.id, activePlatform]);

  const handleManualDownload = () => {
    recordLocalDownload({
      slug: app.slug,
      name: app.name,
      icon_url: app.icon_url,
      platform: activePlatform,
      version: resolvedRelease?.version ?? "latest",
      releaseId: resolvedRelease?.id,
    });
    setStatus("started");
    setProgress(100);
    pushToast({
      title: "Download started",
      description: `${app.name} (${PLATFORM_META[activePlatform].label}) has been recorded.`,
      variant: "success",
    });
  };

  const copyText = async (text: string, label: string, key?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (key) {
        setCopiedCmd(key);
        setTimeout(() => setCopiedCmd(null), 1800);
      } else {
        setCopiedChecksum(true);
        setTimeout(() => setCopiedChecksum(false), 1800);
      }
      pushToast({ title: `${label} copied`, variant: "success" });
    } catch {
      pushToast({ title: "Copy failed", variant: "error" });
    }
  };

  const fileName = resolvedRelease?.file_name || `${app.slug}-installer`;
  const checksum = resolvedRelease?.checksum_sha256 || "";
  const winCmd = `certutil -hashfile "${fileName}" SHA256`;
  const linuxCmd = `sha256sum "${fileName}"`;

  const otherReleases = app.releases
    .filter((r) => r.id !== resolvedRelease?.id)
    .sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );

  const PlatformIcon =
    activePlatform === "windows"
      ? Monitor
      : activePlatform === "android"
      ? Smartphone
      : Globe;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href={`/app/${app.slug}`}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-white/10"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {app.name}
      </Link>

      {/* App Header Card */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0d152b] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img
            src={app.icon_url}
            alt={app.name}
            className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 bg-slate-100 object-cover dark:border-white/10 dark:bg-slate-800"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                {app.name}
              </h1>
              {resolvedRelease && (
                <StatusBadge status={resolvedRelease.scan_status} />
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {app.developer}
              {resolvedRelease && (
                <>
                  {" "}
                  • <span className="font-mono">v{resolvedRelease.version}</span> •{" "}
                  {formatBytes(resolvedRelease.file_size_bytes)}
                </>
              )}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <PlatformBadge platform={activePlatform} />
            </div>
          </div>
        </div>
      </div>

      {/* Centered Download Status Panel */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-500/25 bg-gradient-to-br from-[#081026] via-[#0e1a3a] to-[#171238] p-8 text-center text-white shadow-xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 rounded-full bg-blue-500/20 blur-[90px]"
        />

        <div className="relative mx-auto flex max-w-lg flex-col items-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-lg backdrop-blur-sm">
            {status === "started" ? (
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            ) : (
              <Download className="h-8 w-8 animate-bounce text-cyan-300" />
            )}
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {activePlatform === "web"
              ? "Ready to Launch Web App"
              : status === "started"
              ? "Download Started!"
              : status === "ready"
              ? "Ready to Download"
              : "Preparing Package…"}
          </h2>

          <p className="mt-2 text-sm text-slate-300">
            {activePlatform === "web"
              ? `${app.name} runs directly in your browser without requiring any installation.`
              : status === "started"
              ? `Your browser is downloading ${fileName}. Click again if you need to restart it.`
              : status === "ready"
              ? `Your ${PLATFORM_META[activePlatform].label} package (${fileName}) is ready. Click below to start downloading.`
              : `Checking release metadata for ${fileName}.`}
          </p>

          {/* Animated Progress Bar */}
          {activePlatform !== "web" && (
            <div className="mt-6 w-full">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  {status === "started"
                    ? "Download requested"
                    : status === "ready"
                    ? "Package ready"
                    : "Checking metadata…"}
                </span>
                <span className="font-mono">{progress}%</span>
              </div>
            </div>
          )}

          {/* Primary Action Button */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {activePlatform === "web" ? (
              <a
                href={app.web_url || "#"}
                target={app.web_url ? "_blank" : undefined}
                rel={app.web_url ? "noopener noreferrer" : undefined}
                onClick={handleManualDownload}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-110"
              >
                <ExternalLink className="h-4 w-4" />
                Open Web App
              </a>
            ) : (
              <a
                href={downloadHref}
                onClick={handleManualDownload}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-110"
              >
                <Download className="h-4 w-4" />
                {status === "started" ? "Download Again" : "Download Installer"}
              </a>
            )}
          </div>

          {/* Honest Browser Note (Native platforms only) */}
          {activePlatform !== "web" && (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left text-xs text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
              <p className="leading-relaxed">
                A website cannot silently install native software. Your browser
                downloads the installer so you can complete installation on your
                device.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* SHA-256 Checksum & Verification Card (Native platforms only) */}
      {checksum && activePlatform !== "web" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              SHA-256 Checksum Verification
            </h3>
            <button
              type="button"
              onClick={() => copyText(checksum, "SHA-256 checksum")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {copiedChecksum ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedChecksum ? "Copied" : "Copy Checksum"}
            </button>
          </div>

          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-3.5 font-mono text-xs text-cyan-300 dark:border-white/10">
            {checksum}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-slate-950/60">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Terminal className="h-3.5 w-3.5" />
                  Windows (CMD)
                </span>
                <button
                  type="button"
                  onClick={() => copyText(winCmd, "Windows command", "win")}
                  className="text-blue-600 hover:underline dark:text-blue-400"
                >
                  {copiedCmd === "win" ? "Copied!" : "Copy"}
                </button>
              </div>
              <code className="block overflow-x-auto font-mono text-[11px] text-slate-800 dark:text-slate-200">
                {winCmd}
              </code>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-slate-950/60">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Terminal className="h-3.5 w-3.5" />
                  Linux / macOS
                </span>
                <button
                  type="button"
                  onClick={() => copyText(linuxCmd, "Linux command", "linux")}
                  className="text-blue-600 hover:underline dark:text-blue-400"
                >
                  {copiedCmd === "linux" ? "Copied!" : "Copy"}
                </button>
              </div>
              <code className="block overflow-x-auto font-mono text-[11px] text-slate-800 dark:text-slate-200">
                {linuxCmd}
              </code>
            </div>
          </div>
        </section>
      )}

      {/* Installation Steps */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <PlatformIcon className="h-5 w-5 text-blue-500" />
          How to Install on {PLATFORM_META[activePlatform].label}
        </h3>
        <ol className="mt-4 space-y-3">
          {INSTALL_STEPS[activePlatform].map((step, idx) => (
            <li
              key={step}
              className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700 dark:bg-white/5 dark:text-slate-200"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Previous Versions / Rollback */}
      {otherReleases.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <History className="h-5 w-5 text-violet-500" />
            Other Versions & Platforms
          </h3>
          <div className="mt-4 space-y-2.5">
            {otherReleases.map((rel) => (
              <div
                key={rel.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-white/10 dark:bg-slate-950/50"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    v{rel.version}
                  </span>
                  <PlatformBadge platform={rel.platform} />
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatBytes(rel.file_size_bytes)} •{" "}
                    {formatDate(rel.published_at)}
                  </span>
                </div>
                <Link
                  href={`/download/${app.slug}?platform=${rel.platform}&releaseId=${encodeURIComponent(rel.id)}`}
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Download className="h-3.5 w-3.5" />
                  Select Version
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
