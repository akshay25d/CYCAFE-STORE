import { NextResponse } from "next/server";
import { getAppBySlug } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const normalizedSlug = slug.trim().toLowerCase();

    if (!normalizedSlug) {
      return NextResponse.json(
        { success: false, error: "Invalid application slug." },
        { status: 400 }
      );
    }

    const app = await getAppBySlug(normalizedSlug, false);
    if (!app || app.status !== "published") {
      return NextResponse.json(
        { success: false, error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: app });
  } catch (error) {
    console.error("GET /api/apps/[slug] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load application details." },
      { status: 500 }
    );
  }
}
