import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog } from "@/lib/db/queries";
import { mutateDb } from "@/lib/db/store";
import { updateCategorySchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const { id } = await context.params;
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = updateCategorySchema.safeParse(body);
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

    const updates = parsed.data;

    const outcome = await mutateDb((db) => {
      const idx = db.categories.findIndex((c) => c.id === id);
      if (idx === -1) {
        return { error: "not_found" as const };
      }

      const current = db.categories[idx];
      if (updates.slug && updates.slug.toLowerCase() !== current.slug.toLowerCase()) {
        const conflict = db.categories.some(
          (c) => c.id !== id && c.slug.toLowerCase() === updates.slug!.toLowerCase()
        );
        if (conflict) {
          return { error: "conflict" as const };
        }
      }

      const updated = { ...current, ...updates };
      db.categories[idx] = updated;

      appendAuditLog(db, {
        actor: auth.session.email,
        action: "category.update",
        target_type: "category",
        target_id: updated.id,
        summary: `Updated category "${updated.name}" (${updated.slug}).`,
      });

      return { category: updated };
    });

    if ("error" in outcome) {
      if (outcome.error === "not_found") {
        return NextResponse.json(
          { success: false, error: "Category not found." },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { success: false, error: "Another category already uses that slug." },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true, data: outcome.category });
  } catch (error) {
    console.error("PATCH /api/admin/categories/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update category." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const { id } = await context.params;

    const outcome = await mutateDb((db) => {
      const idx = db.categories.findIndex((c) => c.id === id);
      if (idx === -1) {
        return { error: "not_found" as const };
      }

      const category = db.categories[idx];
      const referencingCount = db.applications.filter(
        (a) => a.category_id === id || a.category_id === category.slug
      ).length;

      if (referencingCount > 0) {
        return { error: "in_use" as const, referencingCount };
      }

      db.categories.splice(idx, 1);

      appendAuditLog(db, {
        actor: auth.session.email,
        action: "category.delete",
        target_type: "category",
        target_id: category.id,
        summary: `Deleted category "${category.name}" (${category.slug}).`,
      });

      return { deleted: category };
    });

    if ("error" in outcome) {
      if (outcome.error === "not_found") {
        return NextResponse.json(
          { success: false, error: "Category not found." },
          { status: 404 }
        );
      }
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete category while ${outcome.referencingCount} application(s) reference it.`,
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { id: outcome.deleted.id, name: outcome.deleted.name },
    });
  } catch (error) {
    console.error("DELETE /api/admin/categories/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete category." },
      { status: 500 }
    );
  }
}
