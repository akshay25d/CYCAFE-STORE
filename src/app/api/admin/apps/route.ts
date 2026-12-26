import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog, queryApps } from "@/lib/db/queries";
import { generateId, mutateDb } from "@/lib/db/store";
import { createAppSchema } from "@/lib/validators";
import type { Application } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const result = await queryApps({
      includeAllStatuses: true,
      limit: 200,
    });

    return NextResponse.json({ success: true, data: result.items });
  } catch (error) {
    console.error("GET /api/admin/apps error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load applications." },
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

    const parsed = createAppSchema.safeParse(body);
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
      const slugTaken = db.applications.some(
        (a) => a.slug.toLowerCase() === input.slug.toLowerCase()
      );
      if (slugTaken) {
        return { error: "conflict" as const };
      }

      const categoryExists = db.categories.some(
        (c) => c.id === input.category_id || c.slug === input.category_id
      );
      if (!categoryExists) {
        return { error: "missing_category" as const };
      }

      const resolvedCategory = db.categories.find(
        (c) => c.id === input.category_id || c.slug === input.category_id
      )!;

      const now = new Date().toISOString();
      const newApp: Application = {
        id: generateId("app"),
        name: input.name,
        slug: input.slug,
        short_description: input.short_description,
        full_description: input.full_description,
        developer: input.developer,
        category_id: resolvedCategory.id,
        platforms: Array.from(new Set(input.platforms)),
        price_type: input.price_type,
        price_label: input.price_label || undefined,
        icon_url: input.icon_url,
        screenshots: input.screenshots,
        features: input.features,
        tags: input.tags,
        web_url: input.web_url || undefined,
        is_third_party: input.is_third_party ?? false,
        official_source_url: input.official_source_url || undefined,
        license: input.license || "Proprietary (Freeware)",
        status: input.status,
        featured: input.featured,
        is_sample: input.is_sample,
        created_at: now,
        updated_at: now,
      };

      db.applications.push(newApp);
      appendAuditLog(db, {
        actor: auth.session.email,
        action: "app.create",
        target_type: "application",
        target_id: newApp.id,
        summary: `Created application "${newApp.name}" (${newApp.status}).`,
      });

      return { app: newApp };
    });

    if ("error" in outcome) {
      if (outcome.error === "conflict") {
        return NextResponse.json(
          { success: false, error: "An application with that slug already exists." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { success: false, error: "Selected category does not exist." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: true, data: outcome.app },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/apps error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create application." },
      { status: 500 }
    );
  }
}
