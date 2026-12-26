import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CategoryDetailClient } from "@/components/store/CategoryDetailClient";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { getCategoryBySlug, queryApps } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: "Category Not Found" };
  }
  return {
    title: `${category.name} Apps`,
    description: category.description,
  };
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const appsRes = await queryApps({ category: category.slug, limit: 100 });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        All Categories
      </Link>

      {/* Vibrant Category Banner */}
      <section
        className="relative overflow-hidden rounded-3xl border border-white/10 p-7 text-white shadow-2xl sm:p-10"
        style={{
          backgroundImage: `linear-gradient(125deg, ${category.accentFrom}, ${category.accentTo})`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-black/20 blur-2xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              {appsRes.total} {appsRes.total === 1 ? "Application" : "Applications"}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {category.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/90 sm:text-base">
              {category.description}
            </p>
          </div>
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/20 shadow-xl backdrop-blur-md sm:h-24 sm:w-24">
            <CategoryIcon icon={category.icon} className="h-10 w-10 text-white sm:h-12 sm:w-12" />
          </div>
        </div>
      </section>

      <CategoryDetailClient categoryName={category.name} apps={appsRes.items} />
    </div>
  );
}
