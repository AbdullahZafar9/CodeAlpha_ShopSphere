import { ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CartView } from "@/components/cart/cart-view";
import { getCurrentUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";

export const metadata: Metadata = { title: "Your cart" };

export default async function CartPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/cart");

  const cart = await getCart(user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Your cart</h1>
      <p className="mt-1.5 text-sm text-stone-500">
        {cart.count === 0
          ? "Nothing here yet."
          : `${cart.count} item${cart.count === 1 ? "" : "s"} ready to go.`}
      </p>

      {cart.items.length === 0 ? (
        <div className="mt-10 grid place-items-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-24 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-orange-50 text-[#ea580c]">
            <ShoppingBag className="h-6 w-6" />
          </span>
          <p className="mt-4 text-lg font-semibold text-slate-900">Your cart is empty</p>
          <p className="mt-1 max-w-sm text-sm text-stone-500">
            Browse the catalogue and add something that earns its place on your desk.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-11 items-center rounded-lg bg-[#ea580c] px-5 text-sm font-semibold text-white hover:bg-[#c2410c]"
          >
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <CartView
            items={cart.items.map((item) => ({
              id: item.id,
              quantity: item.quantity,
              product: {
                id: item.product.id,
                slug: item.product.slug,
                name: item.product.name,
                price: item.product.price,
                imageUrl: item.product.imageUrl,
                stock: item.product.stock,
                category: { name: item.product.category.name },
              },
            }))}
            subtotal={cart.subtotal}
            shipping={cart.shipping}
            total={cart.total}
            freeShippingRemaining={cart.freeShippingRemaining}
          />
        </div>
      )}
    </div>
  );
}
