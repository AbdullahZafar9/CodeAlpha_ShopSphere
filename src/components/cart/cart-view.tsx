"use client";

import { Loader2, Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { formatPrice } from "@/lib/format";

export type CartLine = {
  id: string;
  quantity: number;
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    imageUrl: string;
    stock: number;
    category: { name: string };
  };
};

export function CartView({
  items,
  subtotal,
  shipping,
  total,
  freeShippingRemaining,
}: {
  items: CartLine[];
  subtotal: number;
  shipping: number;
  total: number;
  freeShippingRemaining: number;
}) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function updateQuantity(item: CartLine, quantity: number) {
    if (quantity < 1 || quantity > Math.min(item.product.stock, 10)) return;
    setPendingId(item.id);
    try {
      const response = await fetch(`/api/cart/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "Could not update the quantity");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setPendingId(null);
    }
  }

  async function remove(item: CartLine) {
    setPendingId(item.id);
    try {
      const response = await fetch(`/api/cart/${item.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not remove that item");
      toast.success(`${item.product.name} removed`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setPendingId(null);
    }
  }

  const progress =
    freeShippingRemaining === 0
      ? 100
      : Math.min(100, Math.round(((15000 - freeShippingRemaining) / 15000) * 100));

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_330px]">
      <div>
        <div className="mb-4 rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs text-stone-600">
          {freeShippingRemaining > 0 ? (
            <>
              Add <span className="font-semibold text-slate-900">{formatPrice(freeShippingRemaining)}</span>{" "}
              more for free delivery.
            </>
          ) : (
            <span className="font-medium text-emerald-700">
              You&apos;ve unlocked free delivery.
            </span>
          )}
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-[#ea580c] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="divide-y divide-stone-100 overflow-hidden rounded-xl border border-stone-200 bg-white">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 sm:p-5">
              <Link
                href={`/products/${item.product.slug}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-stone-100 sm:h-28 sm:w-28"
              >
                <Image
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium tracking-wider text-stone-400 uppercase">
                      {item.product.category.name}
                    </p>
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-[#ea580c]"
                    >
                      {item.product.name}
                    </Link>
                    <p className="mt-1 text-xs text-stone-500">
                      {formatPrice(item.product.price)} each
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-slate-950">
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                  <div className="flex h-9 items-center rounded-lg border border-stone-200">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item, item.quantity - 1)}
                      disabled={item.quantity <= 1 || pendingId === item.id}
                      aria-label="Decrease quantity"
                      className="grid h-full w-9 place-items-center text-slate-500 hover:text-slate-900 disabled:opacity-30"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium tabular-nums">
                      {pendingId === item.id ? (
                        <Loader2 className="mx-auto h-3.5 w-3.5 animate-spin text-stone-400" />
                      ) : (
                        item.quantity
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item, item.quantity + 1)}
                      disabled={item.quantity >= Math.min(item.product.stock, 10) || pendingId === item.id}
                      aria-label="Increase quantity"
                      className="grid h-full w-9 place-items-center text-slate-500 hover:text-slate-900 disabled:opacity-30"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => remove(item)}
                    disabled={pendingId === item.id}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 transition hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Link href="/products" className="mt-5 inline-block text-sm font-medium text-[#ea580c] hover:underline">
          ← Continue shopping
        </Link>
      </div>

      <aside className="lg:sticky lg:top-40 lg:self-start">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Order summary</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-stone-500">Subtotal</dt>
              <dd className="font-medium text-slate-900">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone-500">Delivery</dt>
              <dd className="font-medium text-slate-900">
                {shipping === 0 ? "Free" : formatPrice(shipping)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-stone-100 pt-3 text-base">
              <dt className="font-semibold text-slate-900">Total</dt>
              <dd className="font-semibold text-slate-950">{formatPrice(total)}</dd>
            </div>
          </dl>

          <Link
            href="/checkout"
            className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#ea580c] text-sm font-semibold text-white shadow-sm shadow-orange-600/20 transition hover:bg-[#c2410c]"
          >
            Proceed to checkout
          </Link>

          <p className="mt-3 text-center text-[11px] text-stone-400">
            Card or cash on delivery · Simulated payment
          </p>
        </div>
      </aside>
    </div>
  );
}
