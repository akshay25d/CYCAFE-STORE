import { NextResponse } from "next/server";
import { getCategoriesWithCounts } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await getCategoriesWithCounts(false);
    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load categories." },
      { status: 500 }
    );
  }
}
