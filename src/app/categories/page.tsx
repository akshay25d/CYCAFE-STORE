import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { getCategoriesWithCounts } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse every application category on Cycafe Store: Games, Tools, Productivity, Utilities, Graphics, Entertainment, and Education.",
};

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCounts(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Categories
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-muted)]">
          Discover apps grouped by purpose — from everyday utilities and developer tools
          to creative suites and games.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="group relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-2xl hover:shadow-blue-950/25"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-20 blur-2xl transition group-hover:opacity-35"
              style={{
                backgroundImage: `linear-gradient(135deg, ${cat.accentFrom}, ${cat.accentTo})`,
              }}
            />

            <div className="relative flex items-start justify-between gap-4">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${cat.accentFrom}, ${cat.accentTo})`,
                }}
              >
                <CategoryIcon icon={cat.icon} className="h-7 w-7" />
              </div>
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                {cat.count} {cat.count === 1 ? "app" : "apps"}
              </span>
            </div>

            <div className="relative mt-5">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {cat.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                {cat.description}
              </p>
            </div>

            <div className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 transition group-hover:gap-2.5 group-hover:text-blue-300">
              Explore {cat.name}
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
