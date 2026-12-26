"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import type { Platform } from "@/lib/types";
import { cn } from "@/lib/format";

export interface LocalDownloadEntry {
  slug: string;
  name: string;
  version: string;
  platform: Platform;
  icon_url: string;
  releaseId?: string;
  downloadedAt: string;
  downloaded_at: string;
}

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastType;
}

export interface LocalProfile {
  displayName: string;
  email: string;
  avatarInitials: string;
}

type ToastType = "success" | "info" | "error";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface StoreClientContextValue {
  wishlist: string[];
  isWishlisted: (slug: string) => boolean;
  toggleWishlist: (slug: string, appName?: string) => void;
  downloads: LocalDownloadEntry[];
  recordLocalDownload: (
    entry: Omit<LocalDownloadEntry, "downloadedAt" | "downloaded_at"> & {
      downloadedAt?: string;
      downloaded_at?: string;
    }
  ) => void;
  clearLocalDownloads: () => void;
  clearLocalHistory: () => void;
  profile: LocalProfile;
  profileName: string;
  setProfileName: (name: string) => void;
  updateProfile: (patch: Partial<LocalProfile>) => void;
  lastVisit: string;
  toast: (message: string, type?: ToastType) => void;
  pushToast: (input: ToastInput) => void;
}

const WISHLIST_KEY = "cycafe-wishlist";
const DOWNLOADS_KEY = "cycafe-downloads";
const PROFILE_KEY = "cycafe-profile";

const DEFAULT_PROFILE: LocalProfile = {
  displayName: "Cycafe Guest",
  email: "",
  avatarInitials: "CG",
};

const StoreClientContext = createContext<StoreClientContextValue | undefined>(undefined);

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function StoreClientProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [downloads, setDownloads] = useState<LocalDownloadEntry[]>([]);
  const [profile, setProfile] = useState<LocalProfile>(DEFAULT_PROFILE);
  const [lastVisit, setLastVisit] = useState<string>("Today");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const hydratedRef = useRef(false);

  useEffect(() => {
    try {
      const savedVisit = window.localStorage.getItem("cycafe-last-visit");
      if (savedVisit) {
        setLastVisit(savedVisit);
      }
      window.localStorage.setItem("cycafe-last-visit", "Today");
      const savedWishlist = window.localStorage.getItem(WISHLIST_KEY);
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist);
        if (Array.isArray(parsed)) setWishlist(parsed.filter((item) => typeof item === "string"));
      }
      const savedDownloads = window.localStorage.getItem(DOWNLOADS_KEY);
      if (savedDownloads) {
        const parsed = JSON.parse(savedDownloads);
        if (Array.isArray(parsed)) setDownloads(parsed);
      }
      const savedProfile = window.localStorage.getItem(PROFILE_KEY);
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);
        if (parsed && typeof parsed === "object") {
          setProfile({
            displayName: typeof parsed.displayName === "string" ? parsed.displayName : DEFAULT_PROFILE.displayName,
            email: typeof parsed.email === "string" ? parsed.email : DEFAULT_PROFILE.email,
            avatarInitials:
              typeof parsed.avatarInitials === "string"
                ? parsed.avatarInitials
                : computeInitials(parsed.displayName || DEFAULT_PROFILE.displayName),
          });
        }
      }
    } catch {
      // Ignore malformed storage
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(downloads));
    } catch {
      // Ignore
    }
  }, [downloads]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore
    }
  }, [profile]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const isWishlisted = useCallback(
    (slug: string) => wishlist.includes(slug),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (slug: string, appName?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(slug);
        const next = exists ? prev.filter((s) => s !== slug) : [slug, ...prev];
        if (exists) {
          toast(appName ? `Removed ${appName} from saved apps` : "Removed from saved apps", "info");
        } else {
          toast(appName ? `Saved ${appName} to your wishlist` : "Saved to your wishlist", "success");
        }
        return next;
      });
    },
    [toast]
  );

  const recordLocalDownload = useCallback(
    (
      entry: Omit<LocalDownloadEntry, "downloadedAt" | "downloaded_at"> & {
        downloadedAt?: string;
        downloaded_at?: string;
      }
    ) => {
      const timestamp = entry.downloadedAt || entry.downloaded_at || new Date().toISOString();
      const item: LocalDownloadEntry = {
        ...entry,
        downloadedAt: timestamp,
        downloaded_at: timestamp,
      };
      setDownloads((prev) => [
        item,
        ...prev.filter(
          (d) => !(d.slug === item.slug && d.platform === item.platform && d.version === item.version)
        ),
      ].slice(0, 50));
    },
    []
  );

  const clearLocalDownloads = useCallback(() => {
    setDownloads([]);
    toast("Cleared local download history", "info");
  }, [toast]);

  const clearLocalHistory = useCallback(() => {
    setDownloads([]);
    setWishlist([]);
  }, []);

  const pushToast = useCallback(
    (input: ToastInput) => {
      const message = input.description ? `${input.title}: ${input.description}` : input.title;
      toast(message, input.variant ?? "info");
    },
    [toast]
  );

  const updateProfile = useCallback(
    (patch: Partial<LocalProfile>) => {
      setProfile((prev) => {
        const displayName = patch.displayName !== undefined ? patch.displayName : prev.displayName;
        return {
          displayName,
          email: patch.email !== undefined ? patch.email : prev.email,
          avatarInitials:
            patch.avatarInitials !== undefined ? patch.avatarInitials : computeInitials(displayName),
        };
      });
      toast("Profile preferences updated", "success");
    },
    [toast]
  );

  const setProfileName = useCallback((name: string) => {
    setProfile((prev) => ({
      ...prev,
      displayName: name,
      avatarInitials: computeInitials(name),
    }));
  }, []);

  return (
    <StoreClientContext.Provider
      value={{
        wishlist,
        isWishlisted,
        toggleWishlist,
        downloads,
        recordLocalDownload,
        clearLocalDownloads,
        clearLocalHistory,
        profile,
        profileName: profile.displayName,
        setProfileName,
        updateProfile,
        lastVisit,
        toast,
        pushToast,
      }}
    >
      {children}

      {/* Floating Toast Container */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 bottom-20 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 md:bottom-6 md:right-6"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              "toast-animate pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl",
              item.type === "success" &&
                "border-emerald-500/35 bg-[var(--bg-surface-elevated)]/95 text-[var(--text-primary)]",
              item.type === "error" &&
                "border-rose-500/35 bg-[var(--bg-surface-elevated)]/95 text-[var(--text-primary)]",
              item.type === "info" &&
                "border-blue-500/35 bg-[var(--bg-surface-elevated)]/95 text-[var(--text-primary)]"
            )}
          >
            {item.type === "success" && (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            )}
            {item.type === "error" && (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            )}
            {item.type === "info" && (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
            )}
            <p className="flex-1 leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-[var(--text-muted)] transition hover:bg-white/10 hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </StoreClientContext.Provider>
  );
}

export function useStoreClient(): StoreClientContextValue {
  const ctx = useContext(StoreClientContext);
  if (!ctx) {
    throw new Error("useStoreClient must be used within a StoreClientProvider");
  }
  return ctx;
}
