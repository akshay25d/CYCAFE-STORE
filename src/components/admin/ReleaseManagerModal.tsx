"use client";

import React, { useEffect, useState } from "react";
import { Loader2, RotateCcw, Upload, ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useStoreClient } from "@/components/providers/StoreClientProvider";
import { formatBytes, formatDate, truncateChecksum } from "@/lib/format";
import type { ApplicationSummary, Platform, Release, ScanStatus } from "@/lib/types";

interface ReleaseManagerModalProps {
  open: boolean;
  onClose: () => void;
  app: ApplicationSummary | null;
  onUpdated: () => void;
}

export function ReleaseManagerModal({
  open,
  onClose,
  app,
  onUpdated,
}: ReleaseManagerModalProps) {
  const { toast } = useStoreClient();

  const [version, setVersion] = useState("");
  const [platform, setPlatform] = useState<Platform>("windows");
  const [fileName, setFileName] = useState("");
  const [fileKey, setFileKey] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileSizeBytes, setFileSizeBytes] = useState(0);
  const [checksum, setChecksum] = useState("");
  const [minimumOs, setMinimumOs] = useState("Windows 10/11 (64-bit)");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [scanStatus, setScanStatus] = useState<ScanStatus>("pending");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rollingBackId, setRollingBackId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !app) return;
    setError(null);
    setVersion("");
    const firstPlat = app.platforms[0] ?? "windows";
    setPlatform(firstPlat);
    setMinimumOs(
      firstPlat === "android"
        ? "Android 9.0+"
        : firstPlat === "web"
        ? "Modern Web Browser"
        : "Windows 10/11 (64-bit)"
    );
    setFileName("");
    setFileKey("");
    setFileUrl("");
    setFileSizeBytes(0);
    setChecksum("");
    setReleaseNotes("");
    setScanStatus("pending");
  }, [open, app]);

  if (!app) return null;

  const handleInstallerUpload = async (file: File) => {
    setUploading(true);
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
        throw new Error(json.error || "Upload failed.");
      }
      const d = json.data;
      setFileName(d.file_name ?? file.name);
      setFileKey(d.file_key ?? "");
      setFileSizeBytes(d.file_size_bytes ?? file.size);
      setChecksum(d.checksum_sha256 ?? "");
      setScanStatus(d.scan_status ?? "pending");
      toast("Package uploaded and SHA-256 computed", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/releases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          application_id: app.id,
          version: version.trim(),
          platform,
          file_key: fileKey.trim(),
          file_url: fileUrl.trim(),
          file_name: fileName.trim(),
          file_size_bytes: Number(fileSizeBytes) || 0,
          checksum_sha256: checksum.trim().toLowerCase(),
          minimum_os: minimumOs.trim(),
          release_notes: releaseNotes.trim(),
          scan_status: scanStatus,
          status: "active",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to publish release.");
      }
      toast(`Published ${app.name} v${version}`, "success");
      setVersion("");
      setReleaseNotes("");
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create release.");
    } finally {
      setSaving(false);
    }
  };

  const handleRollback = async (release: Release) => {
    setRollingBackId(release.id);
    setError(null);
    try {
      const res = await fetch("/api/admin/releases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: release.id, status: "active" }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Rollback failed.");
      }
      toast(`Activated v${release.version} for ${release.platform}`, "success");
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rollback failed.");
    } finally {
      setRollingBackId(null);
    }
  };

  const sortedReleases = [...app.releases].sort(
    (a, b) =>
      new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Releases & Rollback — ${app.name}`}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6">
        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* Existing Versions */}
        <section>
          <h3 className="mb-3 text-sm font-bold text-[var(--text-primary)]">
            Version History ({sortedReleases.length})
          </h3>
          {sortedReleases.length === 0 ? (
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4 text-sm text-[var(--text-muted)]">
              No releases yet. Add the first version below.
            </p>
          ) : (
            <div className="space-y-2.5">
              {sortedReleases.map((rel) => (
                <div
                  key={rel.id}
                  className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[var(--text-primary)]">
                        v{rel.version}
                      </span>
                      <PlatformBadge platform={rel.platform} compact />
                      <StatusBadge status={rel.status} />
                      <StatusBadge
                        status={rel.scan_status}
                        label={`Scan: ${rel.scan_status}`}
                      />
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {rel.file_name} • {formatBytes(rel.file_size_bytes)} •{" "}
                      {formatDate(rel.published_at)}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--text-muted)]">
                      SHA-256: {truncateChecksum(rel.checksum_sha256, 12, 10)}
                    </div>
                  </div>
                  {rel.status !== "active" && (
                    <button
                      type="button"
                      disabled={rollingBackId === rel.id}
                      onClick={() => handleRollback(rel)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20 disabled:opacity-60"
                    >
                      {rollingBackId === rel.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3.5 w-3.5" />
                      )}
                      Rollback / Activate
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Add New Release */}
        <form
          onSubmit={handleCreateRelease}
          className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Publish New Release
            </h3>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-500/20">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Upload Package (.exe/.msi/.apk/.zip)
              <input
                type="file"
                accept=".exe,.msi,.apk,.zip,.msix"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleInstallerUpload(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="Version (e.g. 2.1.0)"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as Platform)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            >
              {app.platforms.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              value={scanStatus}
              onChange={(e) => setScanStatus(e.target.value as ScanStatus)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            >
              <option value="pending">Scan: Pending</option>
              <option value="clean">Scan: Clean</option>
              <option value="sample">Scan: Sample</option>
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="File name (e.g. CycafeApp-2.1.0.exe)"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={fileSizeBytes}
              onChange={(e) => setFileSizeBytes(Number(e.target.value))}
              placeholder="File size (bytes)"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
          </div>

          <input
            type="text"
            required
            value={checksum}
            onChange={(e) => setChecksum(e.target.value)}
            placeholder="64-char SHA-256 checksum (auto-filled on upload)"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={minimumOs}
              onChange={(e) => setMinimumOs(e.target.value)}
              placeholder="Minimum OS requirement"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
            <input
              type="text"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="External CDN URL (optional, R2/S3)"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
          </div>

          <textarea
            required
            minLength={4}
            rows={2}
            value={releaseNotes}
            onChange={(e) => setReleaseNotes(e.target.value)}
            placeholder="What changed in this release?"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
          />

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white shadow transition hover:brightness-110 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Publish Release
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
