import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog } from "@/lib/db/queries";
import { mutateDb } from "@/lib/db/store";
import { moderateReviewSchema } from "@/lib/validators";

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

    const parsed = moderateReviewSchema.safeParse(body);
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

    const { moderation_status } = parsed.data;

    const outcome = await mutateDb((db) => {
      const review = db.reviews.find((r) => r.id === id);
      if (!review) {
        return { error: "not_found" as const };
      }

      const previousStatus = review.moderation_status;
      review.moderation_status = moderation_status;

      appendAuditLog(db, {
        actor: auth.session.email,
        action: "review.moderate",
        target_type: "review",
        target_id: review.id,
        summary: `Moderated review by "${review.author_name}": ${previousStatus} -> ${moderation_status}.`,
      });

      return { review };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: "Review not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: outcome.review });
  } catch (error) {
    console.error("PATCH /api/admin/reviews/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to moderate review." },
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
      const idx = db.reviews.findIndex((r) => r.id === id);
      if (idx === -1) {
        return { error: "not_found" as const };
      }

      const [removed] = db.reviews.splice(idx, 1);

      appendAuditLog(db, {
        actor: auth.session.email,
        action: "review.delete",
        target_type: "review",
        target_id: removed.id,
        summary: `Deleted review by "${removed.author_name}".`,
      });

      return { removed };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: "Review not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { id: outcome.removed.id },
    });
  } catch (error) {
    console.error("DELETE /api/admin/reviews/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete review." },
      { status: 500 }
    );
  }
}
