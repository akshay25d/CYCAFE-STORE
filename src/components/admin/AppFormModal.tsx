"use client";

import React, { useEffect, useState } from "react";
import { Upload, X, Plus, Loader2, Package, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useStoreClient } from "@/components/providers/StoreClientProvider";
import { slugify } from "@/lib/format";
import type {
  AppStatus,
  ApplicationSummary,
  Category,
  Platform,
  PriceType,
} from "@/lib/types";

interface AppFormModalProps {
  open: boolean;
  onClose: () => void;
  app: ApplicationSummary | null;
  categories: Category[];
  onSaved: () => void;
}

const ALL_PLATFORMS: Platform[] = ["windows", "android", "web"];

export function AppFormModal({
  open,
  onClose,
  app,
  categories,
  onSaved,
}: AppFormModalProps) {
  const { toast } = useStoreClient();
  const isEdit = Boolean(app);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [shortDesc, setShortDesc] = useState("");
  const [fullDesc, setFullDesc] = useState("");
  const [developer, setDeveloper] = useState("Cycafe Labs");
  const [categoryId, setCategoryId] = useState("");
  const [platforms, setPlatforms] = useState<Platform[]>(["windows"]);
  const [priceType, setPriceType] = useState<PriceType>("free");
  const [priceLabel, setPriceLabel] = useState("");
  const [iconUrl, setIconUrl] = useState("/images/icons/cycafe-default.svg");
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [newShot, setNewShot] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [webUrl, setWebUrl] = useState("");
  const [isThirdParty, setIsThirdParty] = useState(false);
  const [officialSourceUrl, setOfficialSourceUrl] = useState("");
  const [license, setLicense] = useState("Proprietary (Freeware)");
  const [status, setStatus] = useState<AppStatus>("draft");
  const [featured, setFeatured] = useState(false);
  const [isSample, setIsSample] = useState(false);

  const [saving, setSaving] = useState(false);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [uploadingShot, setUploadingShot] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Integrated initial/new App Package (Installer) Upload state
  const [pkgUploading, setPkgUploading] = useState(false);
  const [pkgFileName, setPkgFileName] = useState("");
  const [pkgFileKey, setPkgFileKey] = useState("");
  const [pkgFileUrl, setPkgFileUrl] = useState("");
  const [pkgFileSize, setPkgFileSize] = useState(0);
  const [pkgChecksum, setPkgChecksum] = useState("");
  const [pkgVersion, setPkgVersion] = useState("1.0.0");
  const [pkgPlatform, setPkgPlatform] = useState<Platform>("windows");
  const [pkgMinOs, setPkgMinOs] = useState("Windows 10/11 (64-bit)");
  const [pkgNotes, setPkgNotes] = useState("Initial release on Cycafe Store.");
  const [pkgScanStatus, setPkgScanStatus] = useState<"pending" | "clean" | "sample">("pending");

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (app) {
      setName(app.name);
      setSlug(app.slug);
      setSlugTouched(true);
      setShortDesc(app.short_description);
      setFullDesc(app.full_description);
      setDeveloper(app.developer);
      setCategoryId(app.category_id);
      setPlatforms(app.platforms);
      setPriceType(app.price_type);
      setPriceLabel(app.price_label ?? "");
      setIconUrl(app.icon_url);
      setScreenshots(app.screenshots ?? []);
      setFeaturesText((app.features ?? []).join("\n"));
      setTagsText((app.tags ?? []).join(", "));
      setWebUrl(app.web_url ?? "");
      setIsThirdParty(Boolean(app.is_third_party));
      setOfficialSourceUrl(app.official_source_url ?? "");
      setLicense(app.license ?? "Proprietary (Freeware)");
      setStatus(app.status);
      setFeatured(app.featured);
      setIsSample(app.is_sample);
    } else {
      setName("");
      setSlug("");
      setSlugTouched(false);
      setShortDesc("");
      setFullDesc("");
      setDeveloper("Cycafe Labs");
      setCategoryId(categories[0]?.id ?? "");
      setPlatforms(["windows"]);
      setPriceType("free");
      setPriceLabel("");
      setIconUrl("/images/icons/cycafe-default.svg");
      setScreenshots([]);
      setNewShot("");
      setFeaturesText("");
      setTagsText("");
      setWebUrl("");
      setIsThirdParty(false);
      setOfficialSourceUrl("");
      setLicense("Proprietary (Freeware)");
      setStatus("draft");
      setFeatured(false);
      setIsSample(false);
    }
    setPkgFileName("");
    setPkgFileKey("");
    setPkgFileUrl("");
    setPkgFileSize(0);
    setPkgChecksum("");
    setPkgVersion(app?.latest_release?.version ? "" : "1.0.0");
    const firstPlat = app?.platforms?.[0] ?? "windows";
    setPkgPlatform(firstPlat);
    setPkgMinOs(
      firstPlat === "android"
        ? "Android 9.0+"
        : firstPlat === "web"
        ? "Modern Web Browser"
        : "Windows 10/11 (64-bit)"
    );
    setPkgNotes(app ? "Updated package release." : "Initial release on Cycafe Store.");
    setPkgScanStatus("pending");
  }, [open, app, categories]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const togglePlatform = (p: Platform) => {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const uploadImageFile = async (
    file: File,
    target: "icon" | "screenshot"
  ) => {
    if (target === "icon") setUploadingIcon(true);
    else setUploadingShot(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Image upload failed.");
      }
      const url = json.data?.url as string;
      if (!url) throw new Error("Upload succeeded without an image URL.");
      if (target === "icon") {
        setIconUrl(url);
        toast("App icon uploaded", "success");
      } else {
        setScreenshots((prev) => [...prev, url]);
        toast("Screenshot uploaded", "success");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      if (target === "icon") setUploadingIcon(false);
      else setUploadingShot(false);
    }
  };

  const uploadPackageFile = async (file: File) => {
    setPkgUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "App package upload failed.");
      }
      const d = json.data;
      setPkgFileName(d.file_name ?? file.name);
      setPkgFileKey(d.file_key ?? "");
      setPkgFileSize(Number(d.file_size_bytes) || file.size);
      setPkgChecksum(d.checksum_sha256 ?? "");
      setPkgScanStatus("pending");
      if (file.name.toLowerCase().endsWith(".apk")) {
        setPkgPlatform("android");
        setPkgMinOs("Android 9.0+");
        setPlatforms((prev) => (prev.includes("android") ? prev : [...prev, "android"]));
      } else if (/\.(exe|msi|msix)$/i.test(file.name)) {
        setPkgPlatform("windows");
        setPkgMinOs("Windows 10/11 (64-bit)");
        setPlatforms((prev) => (prev.includes("windows") ? prev : [...prev, "windows"]));
      }
      if (!pkgVersion.trim()) setPkgVersion("1.0.0");
      toast(`Package "${d.file_name ?? file.name}" uploaded & SHA-256 verified`, "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Package upload failed.");
    } finally {
      setPkgUploading(false);
    }
  };

  const addScreenshotUrl = () => {
    const trimmed = newShot.trim();
    if (!trimmed) return;
    setScreenshots((prev) => [...prev, trimmed]);
    setNewShot("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (platforms.length === 0) {
      setError("Select at least one supported platform.");
      return;
    }

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      short_description: shortDesc.trim(),
      full_description: fullDesc.trim(),
      developer: developer.trim() || "Cycafe Labs",
      category_id: categoryId,
      platforms,
      price_type: priceType,
      price_label: priceLabel.trim() || undefined,
      icon_url: iconUrl.trim() || "/images/icons/cycafe-default.svg",
      screenshots,
      features: featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      web_url: webUrl.trim() || undefined,
      is_third_party: isThirdParty,
      official_source_url: officialSourceUrl.trim() || undefined,
      license: license.trim() || "Proprietary (Freeware)",
      status,
      featured,
      is_sample: isSample,
    };

    setSaving(true);
    try {
      const endpoint = isEdit ? `/api/admin/apps/${app!.id}` : "/api/admin/apps";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save application.");
      }

      const savedAppId: string = isEdit ? app!.id : json.data?.id;
      const hasUploadedPackage = Boolean(pkgFileName.trim() && pkgChecksum.trim().length === 64);
      const hasExternalUrl = Boolean(pkgFileUrl.trim());

      if (savedAppId && (hasUploadedPackage || hasExternalUrl)) {
        const versionToUse = pkgVersion.trim() || "1.0.0";
        const fallbackHash = "0".repeat(64);
        const relRes = await fetch("/api/admin/releases", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            application_id: savedAppId,
            version: versionToUse,
            platform: platforms.includes(pkgPlatform) ? pkgPlatform : platforms[0],
            file_key: pkgFileKey.trim(),
            file_url: pkgFileUrl.trim(),
            file_name: pkgFileName.trim() || `${payload.slug}-${versionToUse}`,
            file_size_bytes: Number(pkgFileSize) || 0,
            checksum_sha256: hasUploadedPackage
              ? pkgChecksum.trim().toLowerCase()
              : fallbackHash,
            minimum_os: pkgMinOs.trim() || "Windows 10/11 (64-bit)",
            release_notes: pkgNotes.trim() || "Initial release on Cycafe Store.",
            scan_status: pkgScanStatus,
            status: "active",
          }),
        });
        const relJson = await relRes.json();
        if (!relRes.ok || !relJson.success) {
          toast(
            `${payload.name} saved, but package release failed: ${relJson.error || "check fields"}`,
            "error"
          );
          onSaved();
          onClose();
          return;
        }
        toast(
          isEdit
            ? `Updated ${payload.name} & published v${versionToUse}`
            : `Created ${payload.name} with v${versionToUse} package!`,
          "success"
        );
      } else {
        toast(
          isEdit ? `Updated ${payload.name}` : `Created ${payload.name}`,
          "success"
        );
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save app.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit App — ${app?.name}` : "Create New Application"}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              App Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Cycafe QR Manager"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="cycafe-qr-manager"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Category *
            </label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Developer
            </label>
            <input
              type="text"
              value={developer}
              onChange={(e) => setDeveloper(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as AppStatus)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="unpublished">Unpublished</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Short Description * (10–220 chars)
          </label>
          <input
            type="text"
            required
            minLength={10}
            maxLength={220}
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            placeholder="Fast, lightweight QR code creator and scanner."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Full Description * (min 20 chars)
          </label>
          <textarea
            required
            minLength={20}
            rows={3}
            value={fullDesc}
            onChange={(e) => setFullDesc(e.target.value)}
            placeholder="Detailed description of what this app does and why users love it."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Platforms *
            </span>
            <div className="flex flex-wrap gap-2">
              {ALL_PLATFORMS.map((p) => (
                <label
                  key={p}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold capitalize transition ${
                    platforms.includes(p)
                      ? "border-blue-500 bg-blue-500/15 text-blue-300"
                      : "border-[var(--border-subtle)] text-[var(--text-muted)]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={platforms.includes(p)}
                    onChange={() => togglePlatform(p)}
                    className="sr-only"
                  />
                  {p}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Price Type
            </label>
            <select
              value={priceType}
              onChange={(e) => setPriceType(e.target.value as PriceType)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            >
              <option value="free">Free</option>
              <option value="freemium">Freemium</option>
              <option value="paid">Paid</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Price Label (Optional)
            </label>
            <input
              type="text"
              value={priceLabel}
              onChange={(e) => setPriceLabel(e.target.value)}
              placeholder="$4.99"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* App Package / Installer File Upload (Right inside Create/Edit modal!) */}
        <div className="space-y-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <Package className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  App File / Installer Upload (.exe, .msi, .apk, .zip, .msix)
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Upload the downloadable app file directly here (max 250 MB local) — SHA-256 checksum is calculated automatically.
                </p>
              </div>
            </div>
            <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow transition hover:brightness-110">
              {pkgUploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {pkgUploading ? "Uploading..." : pkgFileName ? "Replace App File" : "Upload App File"}
              <input
                type="file"
                accept=".exe,.msi,.apk,.zip,.msix"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadPackageFile(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          {pkgFileName && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-[var(--bg-canvas)]/80 px-3.5 py-2.5 text-xs">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="font-semibold text-[var(--text-primary)]">
                  {pkgFileName}{" "}
                  <span className="font-normal text-[var(--text-muted)]">
                    ({(pkgFileSize / (1024 * 1024)).toFixed(2)} MB)
                  </span>
                </div>
                <div className="truncate font-mono text-[10px] text-emerald-400">
                  SHA-256: {pkgChecksum}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPkgFileName("");
                  setPkgFileKey("");
                  setPkgFileSize(0);
                  setPkgChecksum("");
                }}
                aria-label="Remove attached package"
                className="text-[var(--text-muted)] hover:text-rose-400"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                Release Version
              </label>
              <input
                type="text"
                value={pkgVersion}
                onChange={(e) => setPkgVersion(e.target.value)}
                placeholder="1.0.0"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                Package Platform
              </label>
              <select
                value={pkgPlatform}
                onChange={(e) => {
                  const p = e.target.value as Platform;
                  setPkgPlatform(p);
                  setPkgMinOs(
                    p === "android"
                      ? "Android 9.0+"
                      : p === "web"
                      ? "Modern Web Browser"
                      : "Windows 10/11 (64-bit)"
                  );
                }}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-emerald-500 focus:outline-none"
              >
                <option value="windows">Windows (.exe/.msi)</option>
                <option value="android">Android (.apk)</option>
                <option value="web">Web App</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                Scan Status
              </label>
              <select
                value={pkgScanStatus}
                onChange={(e) =>
                  setPkgScanStatus(e.target.value as "pending" | "clean" | "sample")
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-emerald-500 focus:outline-none"
              >
                <option value="pending">Pending Scan</option>
                <option value="clean">Verified Clean</option>
                <option value="sample">Sample Demo</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                OR External Download URL (Cloudflare R2 / GitHub Release)
              </label>
              <input
                type="text"
                value={pkgFileUrl}
                onChange={(e) => setPkgFileUrl(e.target.value)}
                placeholder="https://cdn.cycafe.in/MyApp-1.0.0.exe"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                Minimum OS Requirement
              </label>
              <input
                type="text"
                value={pkgMinOs}
                onChange={(e) => setPkgMinOs(e.target.value)}
                placeholder="Windows 10/11 (64-bit)"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {(pkgFileName || pkgFileUrl) && (
            <input
              type="text"
              value={pkgNotes}
              onChange={(e) => setPkgNotes(e.target.value)}
              placeholder="Release notes (e.g. Initial public release)"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-emerald-500 focus:outline-none"
            />
          )}
        </div>

        {/* Icon URL + Upload */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <img
              src={iconUrl || "/images/icons/cycafe-default.svg"}
              alt="Icon preview"
              className="h-14 w-14 shrink-0 rounded-2xl border border-white/10 object-cover"
            />
            <div className="flex-1 space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                App Icon URL or Upload
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={iconUrl}
                  onChange={(e) => setIconUrl(e.target.value)}
                  className="min-w-[200px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-300 hover:bg-blue-500/20">
                  {uploadingIcon ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Upload Icon
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadImageFile(file, "icon");
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Screenshots */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Screenshots ({screenshots.length})
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300">
              {uploadingShot ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Upload Screenshot
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadImageFile(file, "screenshot");
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newShot}
              onChange={(e) => setNewShot(e.target.value)}
              placeholder="/images/screenshots/my-app-1.svg or https://..."
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={addScreenshotUrl}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-blue-500/40"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
          {screenshots.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {screenshots.map((shot, idx) => (
                <div
                  key={`${shot}-${idx}`}
                  className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                >
                  <span className="max-w-[180px] truncate text-[var(--text-secondary)]">
                    {shot}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setScreenshots((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-[var(--text-muted)] hover:text-rose-400"
                    aria-label="Remove screenshot"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Features (one per line)
            </label>
            <textarea
              rows={3}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder={"Fast offline mode\nCustom branding"}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="qr, utility, offline"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                License
              </label>
              <input
                type="text"
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Web App URL (Optional)
            </label>
            <input
              type="text"
              value={webUrl}
              onChange={(e) => setWebUrl(e.target.value)}
              placeholder="https://app.cycafe.in"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Official Source URL (Third-party)
            </label>
            <input
              type="text"
              value={officialSourceUrl}
              onChange={(e) => setOfficialSourceUrl(e.target.value)}
              placeholder="https://official-site.example"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-1 text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="rounded border-white/20"
            />
            Featured on Home
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={isThirdParty}
              onChange={(e) => setIsThirdParty(e.target.checked)}
              className="rounded border-white/20"
            />
            Third-party App
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={isSample}
              onChange={(e) => setIsSample(e.target.checked)}
              className="rounded border-white/20"
            />
            Mark as Sample Data
          </label>
        </div>

        <div className="flex justify-end gap-3 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "Save Changes" : "Create App"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
