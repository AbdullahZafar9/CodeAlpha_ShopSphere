"use client";

import { Loader2, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function ReviewForm({
  productId,
  existing,
}: {
  productId: string;
  existing?: { rating: number; title: string | null; body: string };
}) {
  const router = useRouter();
  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          title: form.get("title"),
          body: form.get("body"),
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "Could not save your review");

      toast.success(existing ? "Review updated" : "Thanks for the review");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="rounded-xl border border-stone-200 bg-white p-5">
      <p className="text-sm font-semibold text-slate-900">
        {existing ? "Update your review" : "Write a review"}
      </p>

      <div className="mt-3 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            className="rounded p-0.5"
          >
            <Star
              className={cn(
                "h-6 w-6 transition",
                value <= rating
                  ? "fill-amber-400 text-amber-400"
                  : "fill-stone-200 text-stone-200 hover:fill-amber-200 hover:text-amber-300",
              )}
            />
          </button>
        ))}
        <span className="ml-1 text-xs text-stone-500">{rating}/5</span>
      </div>

      <div className="mt-4 grid gap-3">
        <Field label="Title (optional)">
          <Input name="title" maxLength={80} defaultValue={existing?.title ?? ""} placeholder="Sums it up in a line" />
        </Field>
        <Field label="Your review">
          <Textarea
            name="body"
            required
            minLength={4}
            maxLength={1200}
            defaultValue={existing?.body ?? ""}
            placeholder="How does it feel, sound, or fit on your desk?"
            className="min-h-24"
          />
        </Field>
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="mt-4 h-10 w-full bg-[#ea580c] hover:bg-[#c2410c] sm:w-auto"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {existing ? "Update review" : "Publish review"}
      </Button>
    </form>
  );
}
