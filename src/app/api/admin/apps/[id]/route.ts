import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog, getAppById } from "@/lib/db/queries";
import { mutateDb } from "@/lib/db/store";
import { updateAppSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const app = await getAppById(id);
    if (!app) {
      return NextResponse.json(
        { success: false, error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: app });
  } catch (error) {
    console.error("GET /api/admin/apps/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load application." },
      { status: 500 }
    );
  }
}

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

    const parsed = updateAppSchema.safeParse(body);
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
      const idx = db.applications.findIndex((a) => a.id === id);
      if (idx === -1) {
        return { error: "not_found" as const };
      }

      const current = db.applications[idx];

      if (updates.slug && updates.slug.toLowerCase() !== current.slug.toLowerCase()) {
        const conflict = db.applications.some(
          (a) => a.id !== id && a.slug.toLowerCase() === updates.slug!.toLowerCase()
        );
        if (conflict) {
          return { error: "conflict" as const };
        }
      }

      let resolvedCategoryId = current.category_id;
      if (updates.category_id !== undefined) {
        const cat = db.categories.find(
          (c) => c.id === updates.category_id || c.slug === updates.category_id
        );
        if (!cat) {
          return { error: "missing_category" as const };
        }
        resolvedCategoryId = cat.id;
      }

      const updated = {
        ...current,
        ...updates,
        category_id: resolvedCategoryId,
        platforms: updates.platforms
          ? Array.from(new Set(updates.platforms))
          : current.platforms,
        updated_at: new Date().toISOString(),
      };

      db.applications[idx] = updated;

      appendAuditLog(db, {
        actor: auth.session.email,
        action: "app.update",
        target_type: "application",
        target_id: updated.id,
        summary: `Updated application "${updated.name}" (${updated.status}).`,
      });

      return { app: updated };
    });

    if ("error" in outcome) {
      if (outcome.error === "not_found") {
        return NextResponse.json(
          { success: false, error: "Application not found." },
          { status: 404 }
        );
      }
      if (outcome.error === "conflict") {
        return NextResponse.json(
          { success: false, error: "Another application already uses that slug." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { success: false, error: "Selected category does not exist." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data: outcome.app });
  } catch (error) {
    console.error("PATCH /api/admin/apps/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update application." },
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
      const idx = db.applications.findIndex((a) => a.id === id);
      if (idx === -1) {
        return { error: "not_found" as const };
      }

      const [removed] = db.applications.splice(idx, 1);
      const removedReleases = db.releases.filter((r) => r.application_id === id).length;
      const removedReviews = db.reviews.filter((r) => r.application_id === id).length;

      db.releases = db.releases.filter((r) => r.application_id !== id);
      db.reviews = db.reviews.filter((r) => r.application_id !== id);

      appendAuditLog(db, {
        actor: auth.session.email,
        action: "app.delete",
        target_type: "application",
        target_id: removed.id,
        summary: `Deleted application "${removed.name}" along with ${removedReleases} release(s) and ${removedReviews} review(s).`,
      });

      return { removed, removedReleases, removedReviews };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: outcome.removed.id,
        name: outcome.removed.name,
        removedReleases: outcome.removedReleases,
        removedReviews: outcome.removedReviews,
      },
    });
  } catch (error) {
    console.error("DELETE /api/admin/apps/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete application." },
      { status: 500 }
    );
  }
}
