"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AppWindow,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderKanban,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { AppFormModal } from "@/components/admin/AppFormModal";
import { ReleaseManagerModal } from "@/components/admin/ReleaseManagerModal";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useStoreClient } from "@/components/providers/StoreClientProvider";
import { formatCompactNumber, formatDate, slugify } from "@/lib/format";
import type {
  AdminOverviewResponse,
  ApplicationSummary,
  Category,
  ContactSubmission,
  Review,
} from "@/lib/types";

interface EnrichedReview extends Review {
  app_name: string;
  app_slug: string;
}

interface OverviewPayload extends AdminOverviewResponse {
  reviews: EnrichedReview[];
  contactSubmissions: ContactSubmission[];
}

type AdminTab =
  | "overview"
  | "apps"
  | "categories"
  | "reviews"
  | "messages"
  | "audit";

export function AdminDashboardClient({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const { toast } = useStoreClient();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [apps, setApps] = useState<ApplicationSummary[]>([]);
  const [categories, setCategories] = useState<Array<Category & { count: number }>>([]);
  const [search, setSearch] = useState("");

  // Modals
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<ApplicationSummary | null>(null);
  const [releaseApp, setReleaseApp] = useState<ApplicationSummary | null>(null);
  const [deleteAppTarget, setDeleteAppTarget] = useState<ApplicationSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Category modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catIcon, setCatIcon] = useState("grid");
  const [catFrom, setCatFrom] = useState("#2563eb");
  const [catTo, setCatTo] = useState("#7c3aed");
  const [savingCat, setSavingCat] = useState(false);
  const [deleteCatTarget, setDeleteCatTarget] = useState<Category | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, appsRes, catRes] = await Promise.all([
        fetch("/api/admin/overview", { cache: "no-store" }),
        fetch("/api/admin/apps", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
      ]);
      if (ovRes.status === 401 || appsRes.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const [ovJson, appsJson, catJson] = await Promise.all([
        ovRes.json(),
        appsRes.json(),
        catRes.json(),
      ]);
      if (ovJson.success) setOverview(ovJson.data);
      if (appsJson.success) {
        const items: ApplicationSummary[] = Array.isArray(appsJson.data)
          ? appsJson.data
          : appsJson.data?.items ?? [];
        setApps(items);
        setReleaseApp((prev) =>
          prev ? items.find((a) => a.id === prev.id) ?? null : null
        );
      }
      if (catJson.success) setCategories(catJson.data ?? []);
    } catch {
      toast("Failed to refresh admin data", "error");
    } finally {
      setLoading(false);
    }
  }, [router, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        (a.category?.name ?? "").toLowerCase().includes(q)
    );
  }, [apps, search]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    toast("Signed out of Admin Dashboard", "info");
    router.replace("/admin/login");
  };

  const handleToggleStatus = async (app: ApplicationSummary) => {
    const nextStatus = app.status === "published" ? "unpublished" : "published";
    const res = await fetch(`/api/admin/apps/${app.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast(`${app.name} is now ${nextStatus}`, "success");
      loadAll();
    } else {
      toast(json.error || "Update failed", "error");
    }
  };

  const handleToggleFeatured = async (app: ApplicationSummary) => {
    const res = await fetch(`/api/admin/apps/${app.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !app.featured }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast(
        app.featured
          ? `Removed ${app.name} from featured`
          : `Featured ${app.name} on home`,
        "success"
      );
      loadAll();
    } else {
      toast(json.error || "Update failed", "error");
    }
  };

  const handleDeleteApp = async () => {
    if (!deleteAppTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/apps/${deleteAppTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast(`Deleted ${deleteAppTarget.name}`, "info");
        setDeleteAppTarget(null);
        loadAll();
      } else {
        toast(json.error || "Delete failed", "error");
      }
    } finally {
      setDeleting(false);
    }
  };

  const openNewCategory = () => {
    setEditingCat(null);
    setCatName("");
    setCatSlug("");
    setCatDesc("");
    setCatIcon("grid");
    setCatFrom("#2563eb");
    setCatTo("#7c3aed");
    setCatModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatDesc(cat.description);
    setCatIcon(cat.icon);
    setCatFrom(cat.accentFrom);
    setCatTo(cat.accentTo);
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      const url = editingCat
        ? `/api/admin/categories/${editingCat.id}`
        : "/api/admin/categories";
      const method = editingCat ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: catName.trim(),
          slug: catSlug.trim(),
          description: catDesc.trim(),
          icon: catIcon.trim() || "grid",
          accentFrom: catFrom,
          accentTo: catTo,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast(editingCat ? "Category updated" : "Category created", "success");
        setCatModalOpen(false);
        loadAll();
      } else {
        toast(json.error || "Failed to save category", "error");
      }
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteCatTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteCatTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast(`Deleted category ${deleteCatTarget.name}`, "info");
        setDeleteCatTarget(null);
        loadAll();
      } else {
        toast(json.error || "Cannot delete category", "error");
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleModerateReview = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moderation_status: status }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast(`Review marked ${status}`, "success");
      loadAll();
    } else {
      toast(json.error || "Moderation failed", "error");
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok && json.success) {
      toast("Review deleted", "info");
      loadAll();
    } else {
      toast(json.error || "Delete failed", "error");
    }
  };

  const handleToggleMessageStatus = async (
    id: string,
    nextStatus: "open" | "reviewed"
  ) => {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast(`Message marked as ${nextStatus}`, "success");
      loadAll();
    } else {
      toast(json.error || "Update failed", "error");
    }
  };

  const handleDeleteMessage = async (id: string) => {
    const res = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok && json.success) {
      toast("Message deleted", "info");
      loadAll();
    } else {
      toast(json.error || "Delete failed", "error");
    }
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "apps", label: "Applications", icon: AppWindow, badge: apps.length },
    { id: "categories", label: "Categories", icon: FolderKanban, badge: categories.length },
    {
      id: "reviews",
      label: "Reviews",
      icon: MessageSquare,
      badge: overview?.stats.pendingReviews || undefined,
    },
    {
      id: "messages",
      label: "Messages",
      icon: Mail,
      badge: overview?.stats.openMessages || undefined,
    },
    { id: "audit", label: "Audit Log", icon: Activity },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header Bar */}
      <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <BrandLogo size="sm" href="/admin" />
          <div className="border-l border-[var(--border-subtle)] pl-4">
            <h1 className="text-lg font-bold text-[var(--text-primary)]">
              Owner Admin Console
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Signed in as <span className="text-blue-400">{adminEmail}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-white/5"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-950/40"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-blue-500/40"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-blue-500/15 text-blue-400"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {loading && !overview ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
        </div>
      ) : (
        <>
          {/* OVERVIEW */}
          {tab === "overview" && overview && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    label: "Total Apps",
                    value: overview.stats.totalApps,
                    sub: `${overview.stats.publishedApps} published • ${overview.stats.draftApps} ${overview.stats.draftApps === 1 ? "draft" : "drafts"}`,
                  },
                  { label: "Total Downloads", value: formatCompactNumber(overview.stats.totalDownloads), sub: `${overview.stats.totalReleases} releases tracked` },
                  { label: "Categories", value: overview.stats.totalCategories, sub: "Active directory groups" },
                  { label: "Pending Reviews", value: overview.stats.pendingReviews, sub: "Awaiting moderation" },
                  { label: "Open Messages", value: overview.stats.openMessages, sub: "From About / Contact form" },
                  { label: "Draft / Unpublished", value: overview.stats.draftApps + overview.stats.unpublishedApps, sub: `${overview.stats.draftApps} draft • ${overview.stats.unpublishedApps} unpublished` },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      {kpi.label}
                    </div>
                    <div className="mt-2 text-3xl font-extrabold text-[var(--text-primary)]">
                      {kpi.value}
                    </div>
                    <div className="mt-1 text-xs text-[var(--text-muted)]">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
                    <Download className="h-4 w-4 text-blue-400" />
                    Recent Download Events
                  </h2>
                  <div className="space-y-2.5">
                    {overview.recentDownloads.slice(0, 8).map((ev) => {
                      const matched = apps.find((a) => a.id === ev.application_id);
                      return (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {matched?.name ?? ev.application_id}
                            </span>
                            <span className="ml-2 text-[var(--text-muted)]">
                              via {ev.source}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <PlatformBadge platform={ev.platform} compact />
                            <span className="text-[var(--text-muted)]">
                              {formatDate(ev.created_at)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
                    <History className="h-4 w-4 text-violet-400" />
                    Recent Audit Activity
                  </h2>
                  <div className="space-y-2.5">
                    {overview.recentAuditLogs.slice(0, 8).map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 px-3.5 py-2.5 text-xs"
                      >
                        <div className="font-semibold text-[var(--text-primary)]">
                          {log.summary}
                        </div>
                        <div className="mt-0.5 text-[var(--text-muted)]">
                          {log.actor} • {log.action} • {formatDate(log.created_at)}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* APPLICATIONS */}
          {tab === "apps" && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter apps by name, slug, or category..."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pl-9 pr-3 text-sm text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingApp(null);
                    setAppModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-110"
                >
                  <Plus className="h-4 w-4" />
                  New App
                </button>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="border-b border-[var(--border-subtle)] text-xs uppercase tracking-wide text-[var(--text-muted)]">
                    <tr>
                      <th className="px-5 py-3.5">Application</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Platforms</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Downloads</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={app.icon_url}
                              alt={app.name}
                              className="h-10 w-10 rounded-xl border border-white/10 object-cover"
                            />
                            <div>
                              <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                                {app.name}
                                {app.featured && (
                                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                )}
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                {app.latest_release ? `v${app.latest_release.version}` : "No release"} • {app.slug}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[var(--text-secondary)]">
                          {app.category?.name ?? "—"}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {app.platforms.map((p) => (
                              <PlatformBadge key={p} platform={p} compact />
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[var(--text-secondary)]">
                          {formatCompactNumber(app.download_count)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(app)}
                              title="Toggle Featured"
                              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-muted)] hover:border-amber-500/40 hover:text-amber-300"
                            >
                              <Star className={`h-3.5 w-3.5 ${app.featured ? "fill-amber-400 text-amber-400" : ""}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(app)}
                              className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-blue-500/40 hover:text-blue-300"
                            >
                              {app.status === "published" ? "Unpublish" : "Publish"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setReleaseApp(app)}
                              className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap"
                            >
                              Upload / Releases ({app.releases.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingApp(app);
                                setAppModalOpen(true);
                              }}
                              title="Edit App"
                              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-muted)] hover:border-blue-500/40 hover:text-blue-300"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteAppTarget(app)}
                              title="Delete App"
                              className="rounded-lg border border-rose-500/25 p-1.5 text-rose-400 hover:bg-rose-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {tab === "categories" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={openNewCategory}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-110"
                >
                  <Plus className="h-4 w-4" />
                  New Category
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
                        style={{
                          backgroundImage: `linear-gradient(135deg, ${cat.accentFrom}, ${cat.accentTo})`,
                        }}
                      >
                        <CategoryIcon icon={cat.icon} className="h-6 w-6" />
                      </div>
                      <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-muted)]">
                        {cat.count} {cat.count === 1 ? "app" : "apps"}
                      </span>
                    </div>
                    <div className="mt-4">
                      <div className="font-bold text-[var(--text-primary)]">{cat.name}</div>
                      <div className="text-xs text-[var(--text-muted)]">/{cat.slug}</div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {cat.description}
                      </p>
                    </div>
                    <div className="mt-4 flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
                      <button
                        type="button"
                        onClick={() => openEditCategory(cat)}
                        className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-blue-500/40"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteCatTarget(cat)}
                        className="rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/15"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {tab === "reviews" && overview && (
            <div className="space-y-3">
              {overview.reviews.length === 0 ? (
                <EmptyState
                  title="No reviews yet"
                  description="Visitor reviews will appear here for moderation."
                />
              ) : (
                overview.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[var(--text-primary)]">
                          {rev.author_name}
                        </span>
                        <span className="text-xs text-amber-400">
                          {"★".repeat(rev.rating)}
                          {"☆".repeat(Math.max(0, 5 - rev.rating))}
                        </span>
                        <StatusBadge status={rev.moderation_status} />
                        <Link
                          href={`/app/${rev.app_slug}`}
                          className="text-xs font-semibold text-blue-400 hover:underline"
                        >
                          {rev.app_name}
                        </Link>
                      </div>
                      {rev.title && (
                        <div className="text-sm font-semibold text-[var(--text-secondary)]">
                          {rev.title}
                        </div>
                      )}
                      <p className="text-sm text-[var(--text-muted)]">{rev.comment}</p>
                      <div className="text-xs text-[var(--text-muted)]">
                        {formatDate(rev.created_at)}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      {rev.moderation_status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => handleModerateReview(rev.id, "approved")}
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                      )}
                      {rev.moderation_status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => handleModerateReview(rev.id, "rejected")}
                          className="inline-flex items-center gap-1 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        className="rounded-xl border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/15"
                        title="Delete review"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MESSAGES */}
          {tab === "messages" && overview && (
            <div className="space-y-3">
              {overview.contactSubmissions.length === 0 ? (
                <EmptyState
                  title="Inbox is empty"
                  description="Messages sent via the About / Contact form will show up here."
                />
              ) : (
                overview.contactSubmissions.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[var(--text-primary)]">
                          {msg.name}
                        </span>
                        <span className="text-xs text-blue-400">{msg.email}</span>
                        <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-violet-300">
                          {msg.topic}
                        </span>
                        <StatusBadge
                          status={msg.status === "reviewed" ? "approved" : "pending"}
                          label={msg.status === "reviewed" ? "Reviewed" : "Open"}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[var(--text-muted)]">
                          {formatDate(msg.created_at)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleMessageStatus(
                              msg.id,
                              msg.status === "reviewed" ? "open" : "reviewed"
                            )
                          }
                          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20"
                        >
                          {msg.status === "reviewed" ? "Reopen" : "Mark Reviewed"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id)}
                          title="Delete message"
                          className="rounded-lg border border-rose-500/30 p-1 text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    {msg.app_slug && (
                      <div className="mt-1 text-xs text-[var(--text-muted)]">
                        Referenced app: <span className="font-mono">{msg.app_slug}</span>
                      </div>
                    )}
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* AUDIT LOG */}
          {tab === "audit" && overview && (
            <div className="overflow-x-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] uppercase tracking-wide text-[var(--text-muted)]">
                  <tr>
                    <th className="px-5 py-3.5">Action</th>
                    <th className="px-4 py-3.5">Summary</th>
                    <th className="px-4 py-3.5">Actor</th>
                    <th className="px-4 py-3.5">Target</th>
                    <th className="px-5 py-3.5 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {overview.recentAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3 font-mono font-semibold text-blue-400">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-primary)]">
                        {log.summary}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-muted)]">{log.actor}</td>
                      <td className="px-4 py-3 text-[var(--text-muted)]">
                        {log.target_type} ({log.target_id})
                      </td>
                      <td className="px-5 py-3 text-right text-[var(--text-muted)]">
                        {formatDate(log.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* App Create/Edit Modal */}
      <AppFormModal
        open={appModalOpen}
        onClose={() => setAppModalOpen(false)}
        app={editingApp}
        categories={categories}
        onSaved={loadAll}
      />

      {/* Release Manager Modal */}
      <ReleaseManagerModal
        open={Boolean(releaseApp)}
        onClose={() => setReleaseApp(null)}
        app={releaseApp}
        onUpdated={loadAll}
      />

      {/* Delete App Confirm */}
      <ConfirmDialog
        open={Boolean(deleteAppTarget)}
        onClose={() => setDeleteAppTarget(null)}
        onConfirm={handleDeleteApp}
        title={`Delete ${deleteAppTarget?.name ?? "App"}?`}
        description="This permanently removes the application, its releases, and associated reviews from Cycafe Store."
        confirmLabel="Delete Permanently"
        danger
        loading={deleting}
      />

      {/* Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? "Edit Category" : "New Category"}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => {
                setCatName(e.target.value);
                if (!editingCat) setCatSlug(slugify(e.target.value));
              }}
              placeholder="Category Name"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <input
              type="text"
              required
              value={catSlug}
              onChange={(e) => setCatSlug(slugify(e.target.value))}
              placeholder="category-slug"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <textarea
            required
            rows={2}
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            placeholder="Short description..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={catIcon}
              onChange={(e) => setCatIcon(e.target.value)}
              placeholder="lucide icon key"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
            <input
              type="color"
              value={catFrom}
              onChange={(e) => setCatFrom(e.target.value)}
              className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-transparent p-1"
            />
            <input
              type="color"
              value={catTo}
              onChange={(e) => setCatTo(e.target.value)}
              className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-transparent p-1"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(false)}
              className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingCat}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white"
            >
              {savingCat && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Category
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Category Confirm */}
      <ConfirmDialog
        open={Boolean(deleteCatTarget)}
        onClose={() => setDeleteCatTarget(null)}
        onConfirm={handleDeleteCategory}
        title={`Delete ${deleteCatTarget?.name ?? "Category"}?`}
        description="Categories that still have assigned applications cannot be deleted."
        confirmLabel="Delete Category"
        danger
        loading={deleting}
      />
    </div>
  );
}
