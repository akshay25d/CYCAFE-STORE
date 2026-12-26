import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAdminOverview } from "@/lib/db/queries";
import { readDb } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const [overview, db] = await Promise.all([getAdminOverview(), readDb()]);

    const appNameById = new Map(db.applications.map((a) => [a.id, a.name]));
    const appSlugById = new Map(db.applications.map((a) => [a.id, a.slug]));

    const reviews = [...db.reviews]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .map((review) => ({
        ...review,
        app_name: appNameById.get(review.application_id) ?? "Unknown App",
        app_slug: appSlugById.get(review.application_id) ?? "",
      }));

    const contactSubmissions = [...db.contactSubmissions].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return NextResponse.json({
      success: true,
      data: {
        ...overview,
        reviews,
        contactSubmissions,
        admin: auth.session,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load admin overview." },
      { status: 500 }
    );
  }
}
