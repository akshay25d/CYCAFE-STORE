import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog } from "@/lib/db/queries";
import { mutateDb } from "@/lib/db/store";
import {
  computeSha256,
  sanitizeFilename,
  validateUploadedFile,
} from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid multipart/form-data request." },
        { status: 400 }
      );
    }

    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { success: false, error: 'Missing file field in form data ("file").' },
        { status: 400 }
      );
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const isSvg = fileEntry.name.trim().toLowerCase().endsWith(".svg");
    const headerBytes = isSvg
      ? new Uint8Array(buffer)
      : new Uint8Array(buffer.subarray(0, 512));

    const validation = validateUploadedFile(
      fileEntry.name,
      fileEntry.type,
      buffer.length,
      headerBytes
    );

    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error || "Uploaded file failed validation.",
        },
        { status: 400 }
      );
    }

    const checksum_sha256 = computeSha256(buffer);
    const sanitizedOriginal = sanitizeFilename(fileEntry.name);
    const uniquePrefix = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    const storedName = `${uniquePrefix}-${sanitizedOriginal}`;

    const isImage = validation.kind === "image";
    const targetDir = isImage
      ? path.resolve(process.cwd(), "public", "uploads", "images")
      : path.resolve(process.cwd(), "uploads", "installers");

    await fs.mkdir(targetDir, { recursive: true });

    const targetPath = path.resolve(targetDir, storedName);
    if (!targetPath.startsWith(targetDir + path.sep)) {
      return NextResponse.json(
        { success: false, error: "Invalid storage path." },
        { status: 400 }
      );
    }

    await fs.writeFile(targetPath, buffer);

    const file_key = isImage
      ? `public/uploads/images/${storedName}`
      : `uploads/installers/${storedName}`;
    const publicUrl = isImage ? `/uploads/images/${storedName}` : undefined;
    const note = isImage
      ? "Image verified by magic bytes and stored under public/uploads/images/."
      : "Installer verified by magic bytes and quarantined outside public/ under uploads/installers/. Malware scan status is pending.";

    await mutateDb((db) => {
      appendAuditLog(db, {
        actor: auth.session.email,
        action: "upload.create",
        target_type: "upload",
        target_id: storedName,
        summary: `Uploaded ${validation.kind} "${sanitizedOriginal}" (${buffer.length} bytes, SHA-256: ${checksum_sha256.slice(0, 12)}...).`,
      });
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          file_name: sanitizedOriginal,
          file_key: storedName,
          storage_path: file_key,
          file_size_bytes: buffer.length,
          checksum_sha256,
          kind: validation.kind,
          ...(publicUrl ? { url: publicUrl } : {}),
          scan_status: "pending" as const,
          note,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/upload error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process file upload." },
      { status: 500 }
    );
  }
}
