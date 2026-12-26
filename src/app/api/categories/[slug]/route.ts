import { NextResponse } from "next/server";
import { getCategoryBySlug, queryApps } from "@/lib/db/queries";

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
        { success: false, error: "Invalid category slug." },
        { status: 400 }
      );
    }

    const category = await getCategoryBySlug(normalizedSlug);
    if (!category) {
      return NextResponse.json(
        { success: false, error: "Category not found." },
        { status: 404 }
      );
    }

    const appsResult = await queryApps({
      category: category.slug,
      limit: 100,
    });

    return NextResponse.json({
      success: true,
      data: {
        category: {
          ...category,
          appCount: appsResult.total,
        },
        apps: appsResult.items,
      },
    });
  } catch (error) {
    console.error("GET /api/categories/[slug] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load category." },
      { status: 500 }
    );
  }
}
