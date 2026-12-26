import { cn } from "@/lib/format";

export interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

const STATUS_MAP: Record<string, { dot: string; badge: string; defaultLabel: string }> = {
  published: {
    dot: "bg-emerald-400",
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    defaultLabel: "Published",
  },
  active: {
    dot: "bg-emerald-400",
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    defaultLabel: "Active",
  },
  clean: {
    dot: "bg-emerald-400",
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    defaultLabel: "Clean",
  },
  approved: {
    dot: "bg-emerald-400",
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    defaultLabel: "Approved",
  },
  free: {
    dot: "bg-emerald-400",
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    defaultLabel: "Free",
  },
  reviewed: {
    dot: "bg-blue-400",
    badge: "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-300",
    defaultLabel: "Reviewed",
  },
  freemium: {
    dot: "bg-blue-400",
    badge: "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-300",
    defaultLabel: "Freemium",
  },
  sample: {
    dot: "bg-indigo-400",
    badge: "border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
    defaultLabel: "Sample",
  },
  draft: {
    dot: "bg-amber-400",
    badge: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-300",
    defaultLabel: "Draft",
  },
  pending: {
    dot: "bg-amber-400",
    badge: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-300",
    defaultLabel: "Pending",
  },
  open: {
    dot: "bg-amber-400",
    badge: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-300",
    defaultLabel: "Open",
  },
  paid: {
    dot: "bg-violet-400",
    badge: "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-300",
    defaultLabel: "Paid",
  },
  archived: {
    dot: "bg-slate-400",
    badge: "border-slate-500/25 bg-slate-500/10 text-slate-600 dark:text-slate-300",
    defaultLabel: "Archived",
  },
  unpublished: {
    dot: "bg-slate-400",
    badge: "border-slate-500/25 bg-slate-500/10 text-slate-600 dark:text-slate-300",
    defaultLabel: "Unpublished",
  },
  flagged: {
    dot: "bg-rose-400",
    badge: "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-300",
    defaultLabel: "Flagged",
  },
  rejected: {
    dot: "bg-rose-400",
    badge: "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-300",
    defaultLabel: "Rejected",
  },
};

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const key = (status || "").toLowerCase().trim();
  const cfg = STATUS_MAP[key] || {
    dot: "bg-slate-400",
    badge: "border-slate-500/25 bg-slate-500/10 text-slate-600 dark:text-slate-300",
    defaultLabel: status || "Unknown",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide capitalize",
        cfg.badge,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} aria-hidden="true" />
      <span>{label ?? cfg.defaultLabel}</span>
    </span>
  );
}
