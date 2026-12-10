import { ArrowRight, Package } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatPrice, ORDER_STATUS_META } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Your orders" };

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: { select: { id: true, name: true, imageUrl: true, quantity: true } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Your orders</h1>
          <p className="mt-1.5 text-sm text-stone-500">
            {orders.length === 0
              ? "No orders yet — the catalogue is waiting."
              : `${orders.length} order${orders.length === 1 ? "" : "s"} placed so far.`}
          </p>
        </div>
        <Link href="/account" className="text-sm font-medium text-[#ea580c] hover:underline">
          Account settings
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="mt-10 grid place-items-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-20 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-orange-50 text-[#ea580c]">
            <Package className="h-6 w-6" />
          </span>
          <p className="mt-4 text-lg font-semibold text-slate-900">Nothing shipped yet</p>
          <p className="mt-1 text-sm text-stone-500">Place your first order and it will show up here.</p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-11 items-center rounded-lg bg-[#ea580c] px-5 text-sm font-semibold text-white hover:bg-[#c2410c]"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            return (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block rounded-xl border border-stone-200 bg-white p-5 transition hover:border-stone-300 hover:shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-stone-100 text-slate-600">
                      <Package className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{order.number}</p>
                      <p className="text-xs text-stone-500">
                        {formatDate(order.createdAt)} · {order.items.length} item
                        {order.items.length === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.className}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                      {meta.label}
                    </span>
                    <span className="text-sm font-semibold text-slate-950">
                      {formatPrice(order.total)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-stone-400" />
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 border-t border-stone-100 pt-3">
                  {order.items.slice(0, 5).map((item) => (
                    <span key={item.id} className="text-xs text-stone-500">
                      {item.name} × {item.quantity}
                      <span className="mx-1.5 text-stone-300">·</span>
                    </span>
                  ))}
                  {order.items.length > 5 ? (
                    <span className="text-xs text-stone-400">+{order.items.length - 5} more</span>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
