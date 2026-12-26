import Link from "next/link";
import { cn } from "@/lib/format";

export interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  href?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: {
    box: "h-8 w-8 rounded-xl",
    svg: "h-5 w-5",
    title: "text-base",
    tag: "text-[10px]",
  },
  md: {
    box: "h-9 w-9 rounded-xl",
    svg: "h-5.5 w-5.5",
    title: "text-lg",
    tag: "text-[10.5px]",
  },
  lg: {
    box: "h-12 w-12 rounded-2xl",
    svg: "h-7 w-7",
    title: "text-2xl",
    tag: "text-xs",
  },
};

export function BrandLogo({
  size = "md",
  showTagline = false,
  href = "/",
  className,
}: BrandLogoProps) {
  const s = SIZE_MAP[size];

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none group", className)}>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 shadow-[0_0_20px_rgba(59,130,246,0.45)] ring-1 ring-white/25 transition-transform duration-200 group-hover:scale-105",
          s.box
        )}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={s.svg}
        >
          <path
            d="M22.5 10.2A9.2 9.2 0 1 0 22.5 21.8"
            stroke="#ffffff"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <circle cx="22.8" cy="16" r="2.6" fill="#93c5fd" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-bold tracking-tight text-[var(--text-primary)]",
            s.title
          )}
        >
          Cycafe <span className="gradient-text">Store</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 font-medium tracking-wide text-[var(--text-muted)]",
              s.tag
            )}
          >
            Discover • Download • Install
          </span>
        )}
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      aria-label="Cycafe Store home"
      className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
    >
      {content}
    </Link>
  );
}
