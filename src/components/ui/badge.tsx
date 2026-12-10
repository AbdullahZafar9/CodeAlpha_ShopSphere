import { cn } from "@/lib/utils";

const TONES = {
  sale: "bg-[#ea580c] text-white",
  warning: "bg-amber-100 text-amber-800 ring-1 ring-amber-200",
  muted: "bg-stone-900/80 text-white",
  neutral: "bg-stone-100 text-stone-600 ring-1 ring-stone-200",
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
} as const;

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof TONES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
