import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json(
      {
        success: true,
        data: { authenticated: false },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      success: true,
      data: {
        authenticated: true,
        email: session.email,
        role: "admin" as const,
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
