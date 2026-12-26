import Link from "next/link";
import { Compass, Home, Search, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[76vh] w-full items-center justify-center overflow-hidden px-4 py-20 sm:px-6">
      {/* Ambient gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-600/20 via-indigo-500/20 to-violet-600/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 h-[240px] w-[360px] rounded-full bg-cyan-500/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-2xl rounded-3xl border border-slate-800/80 bg-[#0b1224]/90 p-8 text-center shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-12">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-blue-300">
          <Sparkles className="h-3.5 w-3.5" />
          Error 404 • Route Not Found
        </div>

        <p className="bg-gradient-to-br from-white via-blue-100 to-violet-400 bg-clip-text text-7xl font-black tracking-tight text-transparent sm:text-8xl">
          404
        </p>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          This page drifted out of the store
        </h1>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
          The app, category, or page you&apos;re looking for may have been moved,
          unpublished, or never existed on Cycafe Store.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500 sm:w-auto"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/apps"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-800/80 sm:w-auto"
          >
            <Compass className="h-4 w-4" />
            Browse All Apps
          </Link>
        </div>

        <div className="mt-8 border-t border-slate-800/80 pt-6">
          <Link
            href="/search"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition hover:text-blue-300"
          >
            <Search className="h-3.5 w-3.5" />
            Try searching the catalog instead
          </Link>
        </div>
      </div>
    </div>
  );
}
