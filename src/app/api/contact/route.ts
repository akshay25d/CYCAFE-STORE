import { NextResponse } from "next/server";
import { generateId, mutateDb } from "@/lib/db/store";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { contactSchema } from "@/lib/validators";
import type { ContactSubmission } from "@/lib/types";

export const dynamic = "force-dynamic";

const CONTACT_RATE_LIMIT_MAX = 8;
const CONTACT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rateLimit = checkRateLimit(
      `contact:${ip}`,
      CONTACT_RATE_LIMIT_MAX,
      CONTACT_RATE_LIMIT_WINDOW_MS
    );

    if (!rateLimit.allowed) {
      const retryAfterSeconds = Math.ceil(rateLimit.retryAfterMs / 1000);
      return NextResponse.json(
        {
          success: false,
          error: "Too many messages sent. Please wait before submitting again.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfterSeconds),
          },
        }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = contactSchema.safeParse(body);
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

    const submission = await mutateDb((db) => {
      const entry: ContactSubmission = {
        id: generateId("msg"),
        name: input.name,
        email: input.email,
        topic: input.topic,
        app_slug: input.app_slug || undefined,
        message: input.message,
        created_at: new Date().toISOString(),
        status: "open",
      };

      db.contactSubmissions.push(entry);
      return entry;
    });

    return NextResponse.json(
      {
        success: true,
        data: submission,
        message: "Your message has been received. Our team will review it shortly.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit contact message." },
      { status: 500 }
    );
  }
}
