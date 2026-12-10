"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

import { AddToCart } from "@/components/product/add-to-cart";

export function BuyBox({
  productId,
  stock,
  priceLabel,
}: {
  productId: string;
  stock: number;
  priceLabel: string;
}) {
  const [quantity, setQuantity] = useState(1);
  const max = Math.min(stock, 10);

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <div className="flex h-11 items-center rounded-lg border border-stone-200 bg-white">
        <button
          type="button"
          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          disabled={quantity <= 1}
          aria-label="Decrease quantity"
          className="grid h-full w-10 place-items-center text-slate-500 transition hover:text-slate-900 disabled:opacity-30"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-8 text-center text-sm font-medium tabular-nums">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity((value) => Math.min(max, value + 1))}
          disabled={quantity >= max}
          aria-label="Increase quantity"
          className="grid h-full w-10 place-items-center text-slate-500 transition hover:text-slate-900 disabled:opacity-30"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <AddToCart
        productId={productId}
        quantity={quantity}
        disabled={stock === 0}
        label={stock === 0 ? "Sold out" : `${priceLabel} · Add to cart`}
        className="min-w-[220px] flex-1"
      />
    </div>
  );
}
