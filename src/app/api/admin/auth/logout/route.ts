import crypto from "crypto";
import { NextResponse } from "next/server";
import { clearAdminSessionCookie, getAdminSession } from "@/lib/auth";
import { mutateDb } from "@/lib/db/store";
import { getClientIp } from "@/lib/security";
import type { StoreDatabase } from "@/lib/types";

const MAX_AUDIT_LOGS = 500;

export async function POST(request: Request) {
  const session = await getAdminSession();

  if (session) {
    const ip = getClientIp(request);
    try {
      await mutateDb((db: StoreDatabase) => {
        db.auditLogs.unshift({
          id: `audit_${crypto.randomUUID()}`,
          actor: session.email,
          action: "auth.logout",
          target_type: "auth",
          target_id: ip,
          summary: `Admin signed out from ${ip}`,
          created_at: new Date().toISOString(),
        });
        if (db.auditLogs.length > MAX_AUDIT_LOGS) {
          db.auditLogs.length = MAX_AUDIT_LOGS;
        }
      });
    } catch (err) {
      console.warn("[auth/logout] Failed to write audit log:", err);
    }
  }

  const response = NextResponse.json(
    {
      success: true,
      data: { loggedOut: true },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );

  clearAdminSessionCookie(response, request);
  return response;
}
