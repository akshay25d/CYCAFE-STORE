import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog } from "@/lib/db/queries";
import { generateId, mutateDb } from "@/lib/db/store";
import { createReleaseSchema, scanStatusSchema } from "@/lib/validators";
import type { Release } from "@/lib/types";

export const dynamic = "force-dynamic";

const patchReleaseSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["active", "archived", "draft"]).optional(),
  scan_status: scanStatusSchema.optional(),
  release_notes: z.string().trim().min(4).max(3000).optional(),
});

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

    const parsed = createReleaseSchema.safeParse(body);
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
      const app = db.applications.find((a) => a.id === input.application_id);
      if (!app) {
        return { error: "app_not_found" as const };
      }

      const now = new Date().toISOString();
      let archivedCount = 0;

      // Preserve rollback history: archive prior active release(s) for same app + platform
      if (input.status === "active") {
        for (const existing of db.releases) {
          if (
            existing.application_id === app.id &&
            existing.platform === input.platform &&
            existing.status === "active"
          ) {
            existing.status = "archived";
            archivedCount += 1;
          }
        }
      }

      const newRelease: Release = {
        id: generateId("rel"),
        application_id: app.id,
        version: input.version,
        platform: input.platform,
        file_key: input.file_key,
        file_url: input.file_url,
        file_name: input.file_name,
        file_size_bytes: input.file_size_bytes,
        checksum_sha256: input.checksum_sha256.toLowerCase(),
        minimum_os: input.minimum_os,
        release_notes: input.release_notes,
        scan_status: input.scan_status,
        published_at: now,
        status: input.status,
      };

      db.releases.push(newRelease);

      if (!app.platforms.includes(input.platform)) {
        app.platforms.push(input.platform);
      }
      app.updated_at = now;

      appendAuditLog(db, {
        actor: auth.session.email,
        action: "release.create",
        target_type: "release",
        target_id: newRelease.id,
        summary: `Published ${app.name} v${newRelease.version} (${newRelease.platform}, ${newRelease.status})${
          archivedCount > 0 ? `; archived ${archivedCount} previous active release(s).` : "."
        }`,
      });

      return { release: newRelease, archivedCount };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: "Target application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, data: outcome.release },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/releases error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create release." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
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

    const parsed = patchReleaseSchema.safeParse(body);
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

    const { id, status, scan_status, release_notes } = parsed.data;
    if (status === undefined && scan_status === undefined && release_notes === undefined) {
      return NextResponse.json(
        { success: false, error: "No update fields provided." },
        { status: 400 }
      );
    }

    const outcome = await mutateDb((db) => {
      const target = db.releases.find((r) => r.id === id);
      if (!target) {
        return { error: "not_found" as const };
      }

      const app = db.applications.find((a) => a.id === target.application_id);
      const changes: string[] = [];

      if (status !== undefined && status !== target.status) {
        // When activating (e.g. rollback), archive other active releases for same app + platform
        if (status === "active") {
          for (const existing of db.releases) {
            if (
              existing.id !== target.id &&
              existing.application_id === target.application_id &&
              existing.platform === target.platform &&
              existing.status === "active"
            ) {
              existing.status = "archived";
            }
          }
        }
        changes.push(`status: ${target.status} -> ${status}`);
        target.status = status;
      }

      if (scan_status !== undefined && scan_status !== target.scan_status) {
        changes.push(`scan_status: ${target.scan_status} -> ${scan_status}`);
        target.scan_status = scan_status;
      }

      if (release_notes !== undefined) {
        target.release_notes = release_notes;
        changes.push("updated release notes");
      }

      if (app) {
        app.updated_at = new Date().toISOString();
      }

      appendAuditLog(db, {
        actor: auth.session.email,
        action: status === "active" ? "release.rollback_or_activate" : "release.update",
        target_type: "release",
        target_id: target.id,
        summary: `Updated release ${app?.name ?? target.application_id} v${target.version} (${target.platform}): ${
          changes.join(", ") || "no change"
        }.`,
      });

      return { release: target };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: "Release not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: outcome.release });
  } catch (error) {
    console.error("PATCH /api/admin/releases error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update release." },
      { status: 500 }
    );
  }
}
