import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog, getCategoriesWithCounts } from "@/lib/db/queries";
import { generateId, mutateDb } from "@/lib/db/store";
import { createCategorySchema } from "@/lib/validators";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const categories = await getCategoriesWithCounts(true);
    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    console.error("GET /api/admin/categories error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load categories." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const outcome = await mutateDb((db) => {
      const exists = db.categories.some(
        (c) => c.slug.toLowerCase() === input.slug.toLowerCase()
      );
      if (exists) {
        return { error: "conflict" as const };
      }

      const category: Category = {
        id: generateId("cat"),
        name: input.name,
        slug: input.slug,
        description: input.description,
        icon: input.icon,
        accentFrom: input.accentFrom,
        accentTo: input.accentTo,
      };

      db.categories.push(category);

      appendAuditLog(db, {
        actor: auth.session.email,
        action: "category.create",
        target_type: "category",
        target_id: category.id,
        summary: `Created category "${category.name}" (${category.slug}).`,
      });

      return { category };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: "A category with that slug already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: true, data: outcome.category },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/categories error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create category." },
      { status: 500 }
    );
  }
}
