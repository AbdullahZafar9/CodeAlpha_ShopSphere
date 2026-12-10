"use client";

import { Loader2, Plus, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AddToCart({
  productId,
  quantity = 1,
  disabled,
  compact,
  label,
  className,
}: {
  productId: string;
  quantity?: number;
  disabled?: boolean;
  compact?: boolean;
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function add() {
    setPending(true);
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });

      if (response.status === 401) {
        toast("Sign in to start a cart");
        router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }

      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "Could not add that to your cart");

      toast.success(compact ? "Added to cart" : "Added to your cart");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={add}
        disabled={pending || disabled}
        aria-label="Add to cart"
        title={disabled ? "Sold out" : "Add to cart"}
        className={cn(
          "grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-stone-200 bg-white text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-[#ea580c] disabled:cursor-not-allowed disabled:opacity-40",
          className,
        )}
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <Button
      type="button"
      size="lg"
      onClick={add}
      disabled={pending || disabled}
      className={cn("bg-[#ea580c] shadow-orange-600/20 hover:bg-[#c2410c]", className)}
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <ShoppingCart className="h-4 w-4" />
      )}
      {disabled ? "Sold out" : (label ?? "Add to cart")}
    </Button>
  );
}
