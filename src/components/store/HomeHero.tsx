"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  Globe,
  Monitor,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  CheckCircle2,
  Layers,
  Zap,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { ApplicationSummary, StoreStats } from "@/lib/types";

interface HomeHeroProps {
  stats: StoreStats;
  featuredApps: ApplicationSummary[];
}

const WALKTHROUGH_HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Curated Multi-Platform Catalog",
    description:
      "Browse Windows installers, Android APKs, and instant Web Apps in one unified storefront built for cycafe.in.",
    accent: "from-blue-500 to-cyan-400",
  },
  {
    icon: ShieldCheck,
    title: "Verified Checksums & Safe Downloads",
    description:
      "Every native release includes a SHA-256 checksum and clear verification commands for Windows and Linux.",
    accent: "from-emerald-500 to-teal-400",
  },
  {
    icon: Zap,
    title: "Honest & Transparent Distribution",
    description:
      "No forced bundling, no deceptive installers, and clear labeling for Cycafe builds, third-party sources, and sample demos.",
    accent: "from-violet-500 to-fuchsia-400",
  },
];

export function HomeHero({ stats, featuredApps }: HomeHeroProps) {
  const [videoOpen, setVideoOpen] = useState(false);

  const floatingApps = featuredApps.slice(0, 3);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#070d1f] text-white shadow-2xl shadow-blue-950/30">
      {/* Radial glow orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-600/30 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-8 h-96 w-96 rounded-full bg-violet-600/30 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-cyan-500/15 blur-[100px]"
      />
      {/* Subtle dot/grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(148, 163, 184, 0.5) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />

      <div className="relative grid gap-10 px-6 py-12 sm:px-10 sm:py-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-14 lg:py-16">
        {/* Left Content */}
        <div className="lg:col-span-7">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span>cycafe.in Official App Marketplace</span>
            {stats.has_sample_data && (
              <span className="ml-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-200">
                Sample Catalog Demo
              </span>
            )}
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Welcome to{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              Cycafe Store
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Discover, Download and Install Amazing Applications for Free! Fast,
            curated releases across Windows, Android, and instant Web Apps.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/apps"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:scale-[1.02] hover:shadow-blue-500/40 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-[#070d1f]"
            >
              <span>Explore Apps</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-semibold text-slate-100 backdrop-blur-sm transition hover:border-white/30 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-[#070d1f]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                <Play className="h-3 w-3 fill-current text-cyan-300" />
              </span>
              <span>Watch Video</span>
            </button>
          </div>

          {/* Platform quick pills */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Monitor className="h-4 w-4 text-sky-400" />
              Windows 10/11
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-4 w-4 text-emerald-400" />
              Android APKs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-violet-400" />
              Instant Web Apps
            </span>
          </div>
        </div>

        {/* Right Glowing Cycafe "C" Emblem & Floating Cards */}
        <div className="relative flex min-h-[280px] items-center justify-center lg:col-span-5 lg:min-h-[340px]">
          {/* Outer orbital ring */}
          <div
            aria-hidden="true"
            className="absolute h-64 w-64 rounded-full border border-blue-400/20 sm:h-72 sm:w-72"
          />
          <div
            aria-hidden="true"
            className="absolute h-48 w-48 rounded-full border border-violet-400/25 sm:h-56 sm:w-56"
          />

          {/* Glowing Cycafe "C" emblem */}
          <div className="relative flex h-36 w-36 items-center justify-center rounded-3xl border border-white/20 bg-gradient-to-br from-blue-600/30 via-indigo-600/20 to-violet-600/40 shadow-[0_0_80px_-10px_rgba(59,130,246,0.65)] backdrop-blur-md sm:h-44 sm:w-44">
            <svg
              viewBox="0 0 120 120"
              className="h-24 w-24 sm:h-28 sm:w-28"
              role="img"
              aria-label="Cycafe Store emblem"
            >
              <defs>
                <linearGradient id="cycafeHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="50%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#c084fc" />
                </linearGradient>
                <filter id="cycafeGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path
                d="M84 32 A36 36 0 1 0 84 88"
                fill="none"
                stroke="url(#cycafeHeroGrad)"
                strokeWidth="15"
                strokeLinecap="round"
                filter="url(#cycafeGlow)"
              />
              <circle cx="84" cy="60" r="8" fill="#38bdf8" filter="url(#cycafeGlow)" />
            </svg>
          </div>

          {/* Floating mini preview cards */}
          <div className="pointer-events-none absolute -top-2 left-0 hidden rounded-2xl border border-white/15 bg-slate-900/80 px-3.5 py-2.5 shadow-xl backdrop-blur-md sm:flex sm:items-center sm:gap-2.5 animate-pulse [animation-duration:5s]">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
              <Download className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-white">Direct Installer</p>
              <p className="text-[10px] text-slate-400">SHA-256 Verified</p>
            </div>
          </div>

          <div className="pointer-events-none absolute -bottom-1 right-0 hidden rounded-2xl border border-white/15 bg-slate-900/80 px-3.5 py-2.5 shadow-xl backdrop-blur-md sm:flex sm:items-center sm:gap-2.5 animate-pulse [animation-duration:6s]">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-white">Clean Builds</p>
              <p className="text-[10px] text-slate-400">Transparent Source</p>
            </div>
          </div>

          {floatingApps[0] && (
            <Link
              href={`/app/${floatingApps[0].slug}`}
              className="absolute right-2 top-10 hidden items-center gap-2 rounded-2xl border border-white/15 bg-slate-900/85 px-3 py-2 text-left shadow-xl backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-slate-800/90 md:flex"
            >
              <img
                src={floatingApps[0].icon_url}
                alt={floatingApps[0].name}
                className="h-8 w-8 rounded-lg bg-slate-800 object-cover"
              />
              <div className="max-w-[110px]">
                <p className="truncate text-[11px] font-semibold text-white">
                  {floatingApps[0].name}
                </p>
                <p className="text-[10px] text-cyan-300">Featured</p>
              </div>
            </Link>
          )}
        </div>
      </div>

      {/* Interactive Walkthrough Modal */}
      <Modal
        open={videoOpen}
        onClose={() => setVideoOpen(false)}
        title="Inside Cycafe Store"
      >
        <div className="space-y-5">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0b132b] via-[#131f45] to-[#1e1240] p-6 text-white">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Store Walkthrough
            </div>
            <h3 className="mt-2 text-xl font-bold">
              Fast, honest software discovery on cycafe.in
            </h3>
            <p className="mt-1.5 text-sm text-slate-300">
              Explore how Cycafe Store delivers clean downloads for Windows,
              Android, and instant Web Apps with zero clutter.
            </p>

            <div className="mt-5 grid gap-3">
              {WALKTHROUGH_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${item.accent} text-white shadow`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              No account required to browse or download.
            </span>
            <Link
              href="/apps"
              onClick={() => setVideoOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              Browse All Apps
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </Modal>
    </section>
  );
}
