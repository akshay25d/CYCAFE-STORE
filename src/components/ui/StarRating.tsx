import { Star } from "lucide-react";
import { cn } from "@/lib/format";

export interface StarRatingProps {
  rating: number | null;
  count?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: { star: "h-3.5 w-3.5", text: "text-xs" },
  md: { star: "h-4 w-4", text: "text-sm" },
  lg: { star: "h-5 w-5", text: "text-base" },
};

export function StarRating({
  rating,
  count,
  size = "sm",
  showValue = true,
  className,
}: StarRatingProps) {
  const s = SIZE_CLASSES[size];
  const hasRatings =
    typeof rating === "number" &&
    Number.isFinite(rating) &&
    rating > 0 &&
    (count === undefined || count > 0);

  if (!hasRatings) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 font-medium text-[var(--text-muted)]",
          s.text,
          className
        )}
      >
        <span className="inline-flex items-center rounded-full border border-blue-500/25 bg-blue-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-blue-600 dark:text-blue-300">
          New
        </span>
      </span>
    );
  }

  const rounded = Math.round(rating * 2) / 2;
  const fullStars = Math.floor(rounded);
  const hasHalf = rounded - fullStars >= 0.5;

  return (
    <div
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={`Rated ${rating.toFixed(1)} out of 5${count !== undefined ? ` from ${count} reviews` : ""}`}
    >
      <div className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((index) => {
          const filled = index <= fullStars;
          const partial = !filled && index === fullStars + 1 && hasHalf;
          return (
            <span key={index} className="relative inline-flex">
              <Star
                className={cn(
                  s.star,
                  filled
                    ? "fill-amber-400 text-amber-400"
                    : "fill-transparent text-slate-400/50 dark:text-slate-600"
                )}
              />
              {partial && (
                <span className="absolute inset-0 w-1/2 overflow-hidden">
                  <Star className={cn(s.star, "fill-amber-400 text-amber-400")} />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {showValue && (
        <span className={cn("font-semibold text-[var(--text-primary)] tabular-nums", s.text)}>
          {rating.toFixed(1)}
        </span>
      )}
      {count !== undefined && (
        <span className={cn("text-[var(--text-muted)] tabular-nums", s.text)}>
          ({count})
        </span>
      )}
    </div>
  );
}
