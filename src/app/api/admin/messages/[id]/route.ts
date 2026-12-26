import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog } from "@/lib/db/queries";
import { mutateDb } from "@/lib/db/store";

export const dynamic = "force-dynamic";

const patchMessageSchema = z.object({
  status: z.enum(["open", "reviewed"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = patchMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid status value." },
        { status: 400 }
      );
    }

    const outcome = await mutateDb((db) => {
      const msg = db.contactSubmissions.find((m) => m.id === id);
      if (!msg) return { error: "not_found" as const };
      msg.status = parsed.data.status;
      appendAuditLog(db, {
        actor: auth.session.email,
        action: "message.update",
        target_type: "auth",
        target_id: msg.id,
        summary: `Marked message from "${msg.name}" as ${msg.status}.`,
      });
      return { message: msg };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: "Message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: outcome.message });
  } catch (error) {
    console.error("PATCH /api/admin/messages/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update message." },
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
      const idx = db.contactSubmissions.findIndex((m) => m.id === id);
      if (idx === -1) return { error: "not_found" as const };
      const [removed] = db.contactSubmissions.splice(idx, 1);
      appendAuditLog(db, {
        actor: auth.session.email,
        action: "message.delete",
        target_type: "auth",
        target_id: removed.id,
        summary: `Deleted contact message from "${removed.name}".`,
      });
      return { id: removed.id };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: "Message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: outcome });
  } catch (error) {
    console.error("DELETE /api/admin/messages/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete message." },
      { status: 500 }
    );
  }
}
