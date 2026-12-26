import crypto from "crypto";
import path from "path";
import {
  ALLOWED_INSTALLER_EXTENSIONS,
  ALLOWED_UPLOAD_EXTENSIONS,
  MAX_IMAGE_SIZE_BYTES,
  MAX_INSTALLER_SIZE_BYTES,
} from "./constants";

interface RateLimitBucket {
  timestamps: number[];
  windowMs: number;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __cycafeRateLimitStore?: Map<string, RateLimitBucket>;
  __cycafeRateLimitLastSweep?: number;
};

const RATE_LIMIT_SWEEP_INTERVAL_MS = 60 * 1000;
const RATE_LIMIT_MAX_KEYS_BEFORE_SWEEP = 500;

function getRateLimitStore(): Map<string, RateLimitBucket> {
  if (!globalForRateLimit.__cycafeRateLimitStore) {
    globalForRateLimit.__cycafeRateLimitStore = new Map();
  }
  return globalForRateLimit.__cycafeRateLimitStore;
}

function sweepExpiredBuckets(store: Map<string, RateLimitBucket>, now: number): void {
  for (const [key, bucket] of store.entries()) {
    const cutoff = now - bucket.windowMs;
    const active = bucket.timestamps.filter((ts) => ts > cutoff);
    if (active.length === 0) {
      store.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
  globalForRateLimit.__cycafeRateLimitLastSweep = now;
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterMs: number } {
  const store = getRateLimitStore();
  const now = Date.now();
  const lastSweep = globalForRateLimit.__cycafeRateLimitLastSweep ?? 0;

  if (
    now - lastSweep > RATE_LIMIT_SWEEP_INTERVAL_MS ||
    store.size > RATE_LIMIT_MAX_KEYS_BEFORE_SWEEP
  ) {
    sweepExpiredBuckets(store, now);
  }

  const existing = store.get(key);
  const cutoff = now - windowMs;
  const activeTimestamps = existing
    ? existing.timestamps.filter((ts) => ts > cutoff)
    : [];

  if (activeTimestamps.length >= maxRequests) {
    const oldest = activeTimestamps[0] ?? now;
    const retryAfterMs = Math.max(1, oldest + windowMs - now);
    store.set(key, { timestamps: activeTimestamps, windowMs });
    return { allowed: false, retryAfterMs };
  }

  activeTimestamps.push(now);
  store.set(key, { timestamps: activeTimestamps, windowMs });
  return { allowed: true, retryAfterMs: 0 };
}

export function computeSha256(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

export function sanitizeFilename(name: string): string {
  // Strip null bytes and normalize separators before extracting basename to block traversal.
  const withoutNulls = name.replace(/\0/g, "");
  const normalized = withoutNulls.replace(/\\/g, "/");
  const base = path.posix.basename(normalized).trim();

  if (!base || base === "." || base === "..") {
    return "file";
  }

  const extRaw = path.posix.extname(base).toLowerCase().replace(/[^a-z0-9.]/g, "");
  const stemRaw = extRaw ? base.slice(0, base.length - extRaw.length) : base;

  const cleanedStem = stemRaw
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/-{2,}/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "");

  const safeStem = cleanedStem || "file";
  const maxStemLength = Math.max(1, 120 - extRaw.length);
  return `${safeStem.slice(0, maxStemLength)}${extRaw}`;
}

export function isSafeExternalUrl(url: string): boolean {
  if (typeof url !== "string") {
    return false;
  }

  const trimmed = url.trim();
  if (!trimmed || /[\x00-\x1F\x7F]/.test(trimmed)) {
    return false;
  }

  // Allow relative paths starting with a single "/", rejecting protocol-relative "//" or "/\".
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.startsWith("/\\");
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function startsWithBytes(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) {
    return false;
  }
  for (let i = 0; i < signature.length; i += 1) {
    if (bytes[i] !== signature[i]) {
      return false;
    }
  }
  return true;
}

function matchesHeaderMagic(
  ext: string,
  headerBytes: Uint8Array
): { valid: boolean; error?: string } {
  switch (ext) {
    case ".png":
      if (startsWithBytes(headerBytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
        return { valid: true };
      }
      return { valid: false, error: "File content does not match PNG signature." };

    case ".jpg":
    case ".jpeg":
      if (startsWithBytes(headerBytes, [0xff, 0xd8, 0xff])) {
        return { valid: true };
      }
      return { valid: false, error: "File content does not match JPEG signature." };

    case ".webp": {
      const isRiff = startsWithBytes(headerBytes, [0x52, 0x49, 0x46, 0x46]); // RIFF
      const isWebp =
        headerBytes.length >= 12 &&
        headerBytes[8] === 0x57 && // W
        headerBytes[9] === 0x45 && // E
        headerBytes[10] === 0x42 && // B
        headerBytes[11] === 0x50; // P
      if (isRiff && isWebp) {
        return { valid: true };
      }
      return { valid: false, error: "File content does not match WEBP signature." };
    }

    case ".gif": {
      const isGif87 = startsWithBytes(headerBytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]);
      const isGif89 = startsWithBytes(headerBytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
      if (isGif87 || isGif89) {
        return { valid: true };
      }
      return { valid: false, error: "File content does not match GIF signature." };
    }

    case ".svg": {
      const text = Buffer.from(headerBytes)
        .toString("utf8")
        .replace(/^\uFEFF/, "")
        .trimStart();
      const lower = text.toLowerCase();

      if (!lower.startsWith("<svg") && !lower.startsWith("<?xml")) {
        return { valid: false, error: "Invalid SVG header." };
      }
      if (
        /<script\b/i.test(text) ||
        /\bon[a-z]+\s*=/i.test(text) ||
        /javascript\s*:/i.test(text) ||
        /data\s*:\s*text\/html/i.test(text) ||
        /<foreignobject\b/i.test(text)
      ) {
        return { valid: false, error: "SVG contains disallowed executable content." };
      }
      return { valid: true };
    }

    case ".exe":
      if (startsWithBytes(headerBytes, [0x4d, 0x5a])) {
        return { valid: true };
      }
      return { valid: false, error: "File content does not match Windows executable (MZ) signature." };

    case ".msi": {
      const isMz = startsWithBytes(headerBytes, [0x4d, 0x5a]);
      const isOleCfbf = startsWithBytes(headerBytes, [
        0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1,
      ]);
      if (isMz || isOleCfbf) {
        return { valid: true };
      }
      return { valid: false, error: "File content does not match MSI installer signature." };
    }

    case ".apk":
    case ".zip":
    case ".msix": {
      const isPkLocal = startsWithBytes(headerBytes, [0x50, 0x4b, 0x03, 0x04]);
      const isPkEmpty = startsWithBytes(headerBytes, [0x50, 0x4b, 0x05, 0x06]);
      const isPkSpanned = startsWithBytes(headerBytes, [0x50, 0x4b, 0x07, 0x08]);
      if (isPkLocal || isPkEmpty || isPkSpanned) {
        return { valid: true };
      }
      return { valid: false, error: "File content does not match ZIP/APK/MSIX (PK) signature." };
    }

    default:
      return { valid: false, error: "Unsupported file extension." };
  }
}

const DISALLOWED_IMAGE_MIME_TYPES = new Set([
  "text/html",
  "application/xhtml+xml",
  "text/javascript",
  "application/javascript",
  "application/x-javascript",
]);

export function validateUploadedFile(
  fileName: string,
  mimeType: string,
  sizeBytes: number,
  headerBytes?: Uint8Array
): { valid: boolean; kind: "image" | "installer"; error?: string } {
  if (!fileName || typeof fileName !== "string" || fileName.includes("\0")) {
    return { valid: false, kind: "installer", error: "Invalid file name." };
  }

  const sanitized = sanitizeFilename(fileName);
  const ext = path.posix.extname(sanitized).toLowerCase();

  const allowedAll = ALLOWED_UPLOAD_EXTENSIONS as readonly string[];
  const allowedInstallers = ALLOWED_INSTALLER_EXTENSIONS as readonly string[];

  const isAllowed = allowedAll.includes(ext);
  const kind: "image" | "installer" = allowedInstallers.includes(ext)
    ? "installer"
    : "image";

  if (!isAllowed) {
    return {
      valid: false,
      kind,
      error: `File extension "${ext || "unknown"}" is not allowed.`,
    };
  }

  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { valid: false, kind, error: "File must not be empty." };
  }

  const maxSize = kind === "image" ? MAX_IMAGE_SIZE_BYTES : MAX_INSTALLER_SIZE_BYTES;
  if (sizeBytes > maxSize) {
    const limitMb = Math.round(maxSize / (1024 * 1024));
    return {
      valid: false,
      kind,
      error: `File exceeds the maximum allowed size of ${limitMb} MB.`,
    };
  }

  const normalizedMime = (mimeType || "").trim().toLowerCase().split(";")[0];
  if (kind === "image" && DISALLOWED_IMAGE_MIME_TYPES.has(normalizedMime)) {
    return {
      valid: false,
      kind,
      error: `MIME type "${normalizedMime}" is not permitted for image uploads.`,
    };
  }

  if (headerBytes && headerBytes.length > 0) {
    const magicCheck = matchesHeaderMagic(ext, headerBytes);
    if (!magicCheck.valid) {
      return { valid: false, kind, error: magicCheck.error };
    }
  }

  return { valid: true, kind };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first && /^[a-fA-F0-9:.]{2,64}$/.test(first)) {
      return first;
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && /^[a-fA-F0-9:.]{2,64}$/.test(realIp)) {
    return realIp;
  }

  return "local";
}
