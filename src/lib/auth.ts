import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "./constants";

export interface AdminSession {
  email: string;
  role: "admin";
  iat: number;
  exp: number;
}

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 hours
const DEV_DEFAULT_ADMIN_EMAIL = "admin@cycafe.in";
const DEV_DEFAULT_ADMIN_PASSWORD = "CycafeAdmin!2026";
const CLOCK_SKEW_TOLERANCE_SECONDS = 60;

const globalForAuth = globalThis as typeof globalThis & {
  __cycafeDevSessionSecret?: string;
  __cycafeSecretWarned?: boolean;
};

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

function getSessionSecret(): string | null {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret) {
    return envSecret;
  }

  if (isProduction()) {
    if (!globalForAuth.__cycafeSecretWarned) {
      globalForAuth.__cycafeSecretWarned = true;
      console.error(
        "[auth] ADMIN_SESSION_SECRET is not set in production. Admin sessions are disabled."
      );
    }
    return null;
  }

  // Development-only fallback: generate a CSPRNG secret once per process (persisted on
  // globalThis across Next.js HMR reloads) so no static secret is ever hardcoded.
  if (!globalForAuth.__cycafeDevSessionSecret) {
    globalForAuth.__cycafeDevSessionSecret = crypto.randomBytes(32).toString("hex");
    if (!globalForAuth.__cycafeSecretWarned) {
      globalForAuth.__cycafeSecretWarned = true;
      console.warn(
        "[auth] ADMIN_SESSION_SECRET is unset; using an ephemeral random dev secret. Sessions will reset on server restart."
      );
    }
  }

  return globalForAuth.__cycafeDevSessionSecret;
}

function getExpectedCredentials(): { email: string; password: string } | null {
  const envEmail = process.env.ADMIN_EMAIL?.trim();
  const envPassword = process.env.ADMIN_PASSWORD;

  if (isProduction()) {
    if (!envEmail || !envPassword) {
      return null;
    }
    return { email: envEmail.toLowerCase(), password: envPassword };
  }

  // Local development convenience defaults ONLY when NODE_ENV !== "production".
  return {
    email: (envEmail || DEV_DEFAULT_ADMIN_EMAIL).toLowerCase(),
    password: envPassword || DEV_DEFAULT_ADMIN_PASSWORD,
  };
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const digestA = sha256Digest(a);
  const digestB = sha256Digest(b);
  return crypto.timingSafeEqual(digestA, digestB);
}

export function createSessionToken(email: string): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET must be configured in production.");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSession = {
    email: normalizedEmail,
    role: "admin",
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(payloadB64, secret);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): AdminSession | null {
  if (!token || typeof token !== "string") {
    return null;
  }

  const secret = getSessionSecret();
  if (!secret) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) {
    return null;
  }

  const expectedSig = signPayload(payloadB64, secret);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (providedBuf.length !== expectedBuf.length) {
    return null;
  }

  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (!decoded || typeof decoded !== "object") {
      return null;
    }

    const { email, role, iat, exp } = decoded as Partial<AdminSession>;
    if (
      typeof email !== "string" ||
      email.length === 0 ||
      email.length > 254 ||
      role !== "admin" ||
      typeof iat !== "number" ||
      typeof exp !== "number" ||
      !Number.isFinite(iat) ||
      !Number.isFinite(exp)
    ) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (exp <= now || iat > now + CLOCK_SKEW_TOLERANCE_SECONDS || exp <= iat) {
      return null;
    }

    return { email, role: "admin", iat, exp };
  } catch {
    return null;
  }
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const expected = getExpectedCredentials();
  if (!expected) {
    return false;
  }

  const normalizedInputEmail = email.trim().toLowerCase();

  // Compare fixed-length SHA-256 digests so input lengths never leak through timing,
  // and evaluate both checks unconditionally to avoid short-circuit timing leaks.
  const emailMatches = timingSafeStringEqual(normalizedInputEmail, expected.email);
  const passwordMatches = timingSafeStringEqual(password, expected.password);

  return emailMatches && passwordMatches;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdmin(): Promise<
  { session: AdminSession } | { errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      ),
    };
  }
  return { session };
}

function shouldUseSecureCookie(request?: Request): boolean {
  if (!isProduction()) {
    return false;
  }
  if (!request) {
    return true;
  }
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwardedProto) {
    return forwardedProto === "https";
  }
  try {
    const parsed = new URL(request.url);
    if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
      return false;
    }
    return parsed.protocol === "https:";
  } catch {
    return true;
  }
}

export function setAdminSessionCookie(res: NextResponse, token: string, request?: Request): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: shouldUseSecureCookie(request),
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearAdminSessionCookie(res: NextResponse, request?: Request): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: shouldUseSecureCookie(request),
    maxAge: 0,
  });
}
