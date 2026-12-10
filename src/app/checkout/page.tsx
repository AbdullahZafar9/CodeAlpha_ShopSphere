import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getCurrentUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/checkout");

  const cart = await getCart(user.id);
  if (cart.items.length === 0) redirect("/cart");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Checkout</h1>
      <p className="mt-1.5 text-sm text-stone-500">
        Two steps: where it&apos;s going, and how you&apos;d like to pay.
      </p>

      <div className="mt-8">
        <CheckoutForm
          items={cart.items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            product: {
              name: item.product.name,
              imageUrl: item.product.imageUrl,
              price: item.product.price,
            },
          }))}
          subtotal={cart.subtotal}
          shipping={cart.shipping}
          total={cart.total}
          defaults={{ fullName: user.name, phone: "" }}
        />
      </div>
    </div>
  );
}
