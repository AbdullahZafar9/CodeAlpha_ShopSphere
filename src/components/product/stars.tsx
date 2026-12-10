import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

export function Stars({
  rating,
  count,
  size = "sm",
  className,
}: {
  rating: number;
  count?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const rounded = Math.round(rating * 2) / 2;
  const dimension = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((value) => {
          const filled = rounded >= value;
          const half = !filled && rounded >= value - 0.5;
          return (
            <Star
              key={value}
              className={cn(
                dimension,
                filled || half ? "fill-amber-400 text-amber-400" : "fill-stone-200 text-stone-200",
              )}
            />
          );
        })}
      </span>
      {count !== undefined ? (
        <span className="text-xs text-stone-500">
          {rating > 0 ? rating.toFixed(1) : "New"}
          {count > 0 ? ` (${count})` : ""}
        </span>
      ) : null}
    </span>
  );
}
