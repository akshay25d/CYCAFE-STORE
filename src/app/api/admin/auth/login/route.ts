import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  createSessionToken,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/auth";
import { mutateDb } from "@/lib/db/store";
import { checkRateLimit, getClientIp } from "@/lib/security";
import type { StoreDatabase } from "@/lib/types";
import { loginSchema } from "@/lib/validators";

const LOGIN_MAX_ATTEMPTS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_AUDIT_LOGS = 500;

async function recordAuthAudit(
  actor: string,
  action: string,
  ip: string,
  summary: string
): Promise<void> {
  try {
    await mutateDb((db: StoreDatabase) => {
      db.auditLogs.unshift({
        id: `audit_${crypto.randomUUID()}`,
        actor,
        action,
        target_type: "auth",
        target_id: ip,
        summary,
        created_at: new Date().toISOString(),
      });
      if (db.auditLogs.length > MAX_AUDIT_LOGS) {
        db.auditLogs.length = MAX_AUDIT_LOGS;
      }
    });
  } catch (err) {
    console.warn("[auth/login] Failed to write audit log:", err);
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(
    `auth:login:${ip}`,
    LOGIN_MAX_ATTEMPTS,
    LOGIN_WINDOW_MS
  );

  if (!rateLimit.allowed) {
    const retryAfterSeconds = Math.ceil(rateLimit.retryAfterMs / 1000);
    return NextResponse.json(
      {
        success: false,
        error: "Too many login attempts. Please try again later.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please enter a valid email address and password.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const isValid = verifyAdminCredentials(normalizedEmail, parsed.data.password);

  if (!isValid) {
    await recordAuthAudit(
      normalizedEmail,
      "auth.login_failed",
      ip,
      `Failed admin login attempt from ${ip}`
    );
    return NextResponse.json(
      { success: false, error: "Invalid email or password." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let token: string;
  try {
    token = createSessionToken(normalizedEmail);
  } catch (err) {
    console.error("[auth/login] Session creation failed:", err);
    return NextResponse.json(
      { success: false, error: "Authentication service is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  await recordAuthAudit(
    normalizedEmail,
    "auth.login_success",
    ip,
    `Admin signed in from ${ip}`
  );

  const response = NextResponse.json(
    {
      success: true,
      data: {
        email: normalizedEmail,
        role: "admin" as const,
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );

  setAdminSessionCookie(response, token, request);
  return response;
}
