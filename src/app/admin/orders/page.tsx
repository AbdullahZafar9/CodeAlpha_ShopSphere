import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatPrice, ORDER_STATUS_META, type OrderStatus } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };

const FILTERS: { value: string; label: string }[] = [
  { value: "", label: "All" },
  ...Object.entries(ORDER_STATUS_META).map(([value, meta]) => ({
    value,
    label: meta.label,
  })),
];

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/login?next=/admin/orders");

  const params = await searchParams;
  const statusParam = Array.isArray(params.status) ? params.status[0] : params.status;
  const status = FILTERS.some((filter) => filter.value === statusParam) ? statusParam : "";

  const [orders, counts] = await Promise.all([
    prisma.order.findMany({
      where: status ? { status: status as OrderStatus } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        user: { select: { name: true, email: true } },
        items: { select: { id: true, name: true, quantity: true } },
      },
    }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const countFor = (value: string) =>
    value ? (counts.find((row) => row.status === value)?._count._all ?? 0) : orders.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Orders</h1>
        <p className="mt-1 text-sm text-stone-500">
          {orders.length} order{orders.length === 1 ? "" : "s"} shown. Update status to move an order
          through fulfilment.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((filter) => (
          <Link
            key={filter.value || "all"}
            href={filter.value ? `/admin/orders?status=${filter.value}` : "/admin/orders"}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition",
              status === filter.value
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-stone-200 bg-white text-stone-600 hover:border-stone-300",
            )}
          >
            {filter.label}
            <span className="opacity-60">{countFor(filter.value)}</span>
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-sm text-stone-500">
          No orders in this state.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-[10px] tracking-wider text-stone-400 uppercase">
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-3 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">Items</th>
                  <th className="px-3 py-3 font-medium">Total</th>
                  <th className="px-3 py-3 font-medium">Placed</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((order) => (
                  <tr key={order.id} className="align-middle hover:bg-stone-50/60">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{order.number}</p>
                      <p className="text-[11px] text-stone-400">
                        {order.paymentMethod === "cod"
                          ? "Cash on delivery"
                          : `Card · ${order.paymentLast4 ?? "····"}`}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-slate-900">{order.user.name}</p>
                      <p className="text-[11px] text-stone-400">{order.user.email}</p>
                    </td>
                    <td className="max-w-[220px] px-3 py-3 text-xs text-stone-500">
                      <span className="line-clamp-2">
                        {order.items
                          .slice(0, 3)
                          .map((item) => `${item.name} ×${item.quantity}`)
                          .join(", ")}
                        {order.items.length > 3 ? ` +${order.items.length - 3} more` : ""}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-medium text-slate-900">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-3 py-3 text-xs text-stone-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <OrderStatusSelect orderId={order.id} status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
