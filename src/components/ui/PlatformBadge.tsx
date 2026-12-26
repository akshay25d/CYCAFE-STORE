import { Globe, Monitor, Smartphone } from "lucide-react";
import type { Platform } from "@/lib/types";
import { PLATFORM_META } from "@/lib/constants";
import { cn } from "@/lib/format";

export interface PlatformBadgeProps {
  platform: Platform;
  compact?: boolean;
  className?: string;
}

const PLATFORM_STYLES: Record<
  Platform,
  { icon: React.ComponentType<{ className?: string }>; style: string }
> = {
  windows: {
    icon: Monitor,
    style:
      "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-300",
  },
  android: {
    icon: Smartphone,
    style:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  },
  web: {
    icon: Globe,
    style:
      "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-300",
  },
};

export function PlatformBadge({
  platform,
  compact = false,
  className,
}: PlatformBadgeProps) {
  const meta = PLATFORM_META[platform];
  const cfg = PLATFORM_STYLES[platform];
  const Icon = cfg.icon;

  return (
    <span
      title={meta.label}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-xs",
        cfg.style,
        className
      )}
    >
      <Icon className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} aria-hidden="true" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}
