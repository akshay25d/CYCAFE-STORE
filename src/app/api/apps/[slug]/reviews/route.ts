import { NextResponse } from "next/server";
import { generateId, mutateDb } from "@/lib/db/store";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { createReviewSchema } from "@/lib/validators";
import type { Review } from "@/lib/types";

export const dynamic = "force-dynamic";

const REVIEW_RATE_LIMIT_MAX = 5;
const REVIEW_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const ip = getClientIp(req);
    const rateLimit = checkRateLimit(
      `review:${ip}`,
      REVIEW_RATE_LIMIT_MAX,
      REVIEW_RATE_LIMIT_WINDOW_MS
    );

    if (!rateLimit.allowed) {
      const retryAfterSeconds = Math.ceil(rateLimit.retryAfterMs / 1000);
      return NextResponse.json(
        {
          success: false,
          error: "Too many review submissions. Please wait a bit and try again.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfterSeconds),
          },
        }
      );
    }

    const { slug } = await context.params;
    const normalizedSlug = slug.trim().toLowerCase();

    if (!normalizedSlug) {
      return NextResponse.json(
        { success: false, error: "Invalid application slug." },
        { status: 400 }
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

    const parsed = createReviewSchema.safeParse(body);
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
      const app = db.applications.find(
        (a) => a.slug.toLowerCase() === normalizedSlug && a.status === "published"
      );
      if (!app) {
        return { error: "not_found" as const };
      }

      const review: Review = {
        id: generateId("rev"),
        application_id: app.id,
        author_name: input.author_name,
        rating: input.rating,
        title: input.title || undefined,
        comment: input.comment,
        created_at: new Date().toISOString(),
        moderation_status: "pending",
        is_sample: false,
      };

      db.reviews.push(review);
      return { review };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { success: false, error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: outcome.review,
        message:
          "Thanks! Your review was submitted and is awaiting moderation in Admin.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/apps/[slug]/reviews error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit review." },
      { status: 500 }
    );
  }
}
