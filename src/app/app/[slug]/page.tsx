import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppDetailClient } from "@/components/store/AppDetailClient";
import { getAppBySlug } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

interface AppPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: AppPageProps): Promise<Metadata> {
  const { slug } = await params;
  const app = await getAppBySlug(slug, false);
  if (!app) {
    return { title: "App Not Found" };
  }
  return {
    title: `${app.name} — Download`,
    description: app.short_description,
    openGraph: {
      title: `${app.name} | Cycafe Store`,
      description: app.short_description,
      images: app.icon_url ? [app.icon_url] : undefined,
    },
  };
}

export default async function AppDetailPage({ params }: AppPageProps) {
  const { slug } = await params;
  const app = await getAppBySlug(slug, false);
  if (!app) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <AppDetailClient app={app} />
    </div>
  );
}
