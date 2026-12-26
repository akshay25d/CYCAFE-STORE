import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DownloadClient } from "@/components/store/DownloadClient";
import { getAppBySlug } from "@/lib/db/queries";
import type { Platform } from "@/lib/types";

export const dynamic = "force-dynamic";

interface DownloadPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? "";
  return val ?? "";
}

export async function generateMetadata({
  params,
}: DownloadPageProps): Promise<Metadata> {
  const { slug } = await params;
  const app = await getAppBySlug(slug, false);
  if (!app) return { title: "Download Not Found" };
  return {
    title: `Download ${app.name}`,
    description: `Download ${app.name} safely with SHA-256 verification and installation steps.`,
  };
}

export default async function DownloadPage({
  params,
  searchParams,
}: DownloadPageProps) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const app = await getAppBySlug(slug, false);
  if (!app) {
    notFound();
  }

  const rawPlat = getParam(sp.platform) as Platform;
  const initialPlatform: Platform | undefined =
    rawPlat === "windows" || rawPlat === "android" || rawPlat === "web"
      ? rawPlat
      : undefined;
  const initialReleaseId = getParam(sp.releaseId) || undefined;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <DownloadClient
        app={app}
        initialPlatform={initialPlatform}
        initialReleaseId={initialReleaseId}
      />
    </div>
  );
}
