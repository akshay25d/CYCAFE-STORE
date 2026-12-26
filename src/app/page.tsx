import Link from "next/link";
import { ArrowRight, Globe, Monitor, ShieldCheck, Smartphone, Sparkles } from "lucide-react";
import { HomeHero } from "@/components/store/HomeHero";
import { AppCard } from "@/components/ui/AppCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { getCategoriesWithCounts, getStoreStats, queryApps } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [stats, categories, featuredRes, popularRes, newestRes, topRatedRes] =
    await Promise.all([
      getStoreStats(),
      getCategoriesWithCounts(false),
      queryApps({ featured: true, sort: "popular", limit: 6 }),
      queryApps({ sort: "popular", limit: 6 }),
      queryApps({ sort: "newest", limit: 4 }),
      queryApps({ sort: "top-rated", limit: 4 }),
    ]);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <HomeHero stats={stats} featuredApps={featuredRes.items} />

      {/* Category Shortcuts */}
      <section aria-labelledby="categories-heading">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2
              id="categories-heading"
              className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
            >
              Browse by Category
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Explore curated software organized across {categories.length} collections.
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
          >
            All Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group flex flex-col items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-center transition hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-950/20"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-md transition group-hover:scale-105"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${cat.accentFrom}, ${cat.accentTo})`,
                }}
              >
                <CategoryIcon icon={cat.icon} className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {cat.name}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {cat.count} {cat.count === 1 ? "app" : "apps"}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Apps */}
      {featuredRes.items.length > 0 && (
        <section aria-labelledby="featured-heading">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h2
                  id="featured-heading"
                  className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
                >
                  Featured Apps
                </h2>
                <p className="text-xs text-[var(--text-muted)] sm:text-sm">
                  Hand-picked highlights from the Cycafe Store catalog.
                </p>
              </div>
            </div>
            <Link
              href="/apps?featured=true"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredRes.items.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Apps */}
      <section aria-labelledby="popular-heading">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2
              id="popular-heading"
              className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
            >
              Popular Apps
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Most downloaded titles across Windows, Android, and Web.
            </p>
          </div>
          <Link
            href="/apps?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
          >
            Explore All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {popularRes.items.map((app) => (
            <AppCard key={app.id} app={app} />
          ))}
        </div>
      </section>

      {/* Multi-Platform Showcase Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-[#0b1736] via-[#0e1938] to-[#1a1142] p-6 text-white shadow-xl sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl"
        />
        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              One Store • Every Platform
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Built for Windows, Android, and Instant Web Apps
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Download native installers with transparent SHA-256 checksums and rollback
              history, or launch Web Apps instantly right inside your browser.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/apps"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/40 transition hover:brightness-110"
              >
                Browse Full Catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Trust & Safety Policy
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-6">
            {[
              {
                icon: Monitor,
                title: "Windows",
                sub: ".exe / .msi installers",
                href: "/apps?platform=windows",
                tint: "from-blue-500/25 to-cyan-500/15",
              },
              {
                icon: Smartphone,
                title: "Android",
                sub: "Direct .apk packages",
                href: "/apps?platform=android",
                tint: "from-emerald-500/25 to-teal-500/15",
              },
              {
                icon: Globe,
                title: "Web Apps",
                sub: "Instant browser launch",
                href: "/apps?platform=web",
                tint: "from-violet-500/25 to-fuchsia-500/15",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className={`flex flex-col gap-3 rounded-2xl border border-white/10 bg-gradient-to-br ${item.tint} p-5 transition hover:-translate-y-0.5 hover:border-white/25`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-white">{item.title}</div>
                    <div className="mt-0.5 text-xs text-slate-300">{item.sub}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* New Releases & Top Rated */}
      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="newest-heading">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2
              id="newest-heading"
              className="text-xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              New Releases
            </h2>
            <Link
              href="/apps?sort=newest"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-400 hover:text-blue-300"
            >
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {newestRes.items.map((app) => (
              <AppCard key={app.id} app={app} variant="list" compact />
            ))}
          </div>
        </section>

        <section aria-labelledby="top-rated-heading">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2
              id="top-rated-heading"
              className="text-xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              Top Rated
            </h2>
            <Link
              href="/apps?sort=top-rated"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-400 hover:text-blue-300"
            >
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {topRatedRes.items.map((app) => (
              <AppCard key={app.id} app={app} variant="list" compact />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
