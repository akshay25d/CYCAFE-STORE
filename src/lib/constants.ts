import type { Platform, PriceType, SortOption } from "./types";

export const BRAND = {
  name: "Cycafe Store",
  shortName: "Cycafe",
  domain: "cycafe.in",
  tagline: "Discover • Download • Install",
  footerTagline: "Cycafe Store — Build • Share • Grow",
  supportEmail: "support@cycafe.in",
} as const;

export const PLATFORM_META: Record<
  Platform,
  { label: string; shortLabel: string; installerHint: string; extension: string }
> = {
  windows: {
    label: "Windows",
    shortLabel: "Win",
    installerHint: "Download the installer (.exe/.msi) and run it on Windows 10/11.",
    extension: ".exe / .msi",
  },
  android: {
    label: "Android",
    shortLabel: "Android",
    installerHint: "Download the APK file and allow installation from your browser in Settings.",
    extension: ".apk",
  },
  web: {
    label: "Web Apps",
    shortLabel: "Web",
    installerHint: "Runs directly in your browser — no download or installation required.",
    extension: "Browser",
  },
};

export const PRICE_META: Record<PriceType, { label: string }> = {
  free: { label: "Free" },
  freemium: { label: "Freemium" },
  paid: { label: "Paid" },
};

export const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most Popular" },
  { value: "top-rated", label: "Top Rated" },
  { value: "alphabetical", label: "A–Z" },
];

export const ALLOWED_UPLOAD_EXTENSIONS = [
  ".exe",
  ".msi",
  ".apk",
  ".zip",
  ".msix",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".svg",
] as const;

export const ALLOWED_INSTALLER_EXTENSIONS = [
  ".exe",
  ".msi",
  ".apk",
  ".zip",
  ".msix",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_INSTALLER_SIZE_BYTES = 250 * 1024 * 1024; // 250 MB

export const SESSION_COOKIE_NAME = "cycafe_admin_session";
