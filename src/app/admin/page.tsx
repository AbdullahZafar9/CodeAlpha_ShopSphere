import { AlertTriangle, ArrowRight, Boxes, ClipboardList, TrendingUp, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { formatDate, formatPrice, ORDER_STATUS_META } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function AdminPage() {
  const [revenue, orderCount, productCount, lowStock, recentOrders, topItems] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      _sum: { total: true },
      _avg: { total: true },
    }),
    prisma.order.count(),
    prisma.product.count(),
    prisma.product.findMany({
      where: { stock: { lte: 5 } },
      orderBy: { stock: "asc" },
      take: 5,
      select: { id: true, name: true, slug: true, stock: true, imageUrl: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        user: { select: { name: true } },
        items: { select: { id: true } },
      },
    }),
    prisma.orderItem.groupBy({
      by: ["name"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 4,
    }),
  ]);

  const stats = [
    {
      label: "Revenue",
      value: formatPrice(revenue._sum.total ?? 0),
      hint: `Avg order ${formatPrice(Math.round(revenue._avg.total ?? 0))}`,
      icon: Wallet,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Orders",
      value: orderCount.toString(),
      hint: "All time",
      icon: ClipboardList,
      tone: "bg-sky-50 text-sky-700",
    },
    {
      label: "Products",
      value: productCount.toString(),
      hint: `${lowStock.length} low on stock`,
      icon: Boxes,
      tone: "bg-orange-50 text-[#ea580c]",
    },
    {
      label: "Top seller",
      value: topItems[0]?._sum.quantity ? `${topItems[0]._sum.quantity} sold` : "—",
      hint: topItems[0]?.name ?? "No sales yet",
      icon: TrendingUp,
      tone: "bg-violet-50 text-violet-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Overview</h1>
          <p className="mt-1 text-sm text-stone-500">How the store is doing today.</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex h-9 items-center rounded-lg bg-[#ea580c] px-3.5 text-sm font-medium text-white hover:bg-[#c2410c]"
        >
          Add product
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-stone-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-stone-500">{stat.label}</p>
              <span className={`grid h-8 w-8 place-items-center rounded-lg ${stat.tone}`}>
                <stat.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{stat.value}</p>
            <p className="mt-0.5 truncate text-xs text-stone-400">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Recent orders</h2>
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-medium text-[#ea580c] hover:underline">
              All orders <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-stone-500">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-100 text-[10px] tracking-wider text-stone-400 uppercase">
                    <th className="px-5 py-2.5 font-medium">Order</th>
                    <th className="px-3 py-2.5 font-medium">Customer</th>
                    <th className="px-3 py-2.5 font-medium">Date</th>
                    <th className="px-3 py-2.5 font-medium">Total</th>
                    <th className="px-5 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {recentOrders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status];
                    return (
                      <tr key={order.id} className="hover:bg-stone-50/60">
                        <td className="px-5 py-3 font-medium text-slate-900">{order.number}</td>
                        <td className="px-3 py-3 text-stone-600">{order.user.name}</td>
                        <td className="px-3 py-3 text-stone-500">{formatDate(order.createdAt)}</td>
                        <td className="px-3 py-3 font-medium text-slate-900">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.className}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                            {meta.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-stone-200 bg-white">
          <div className="flex items-center gap-2 border-b border-stone-100 px-5 py-4">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-slate-900">Low stock</h2>
          </div>

          {lowStock.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-stone-500">
              Everything is well stocked.
            </p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-stone-100">
                    <Image src={product.imageUrl} alt={product.name} fill sizes="40px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="line-clamp-1 text-sm font-medium text-slate-900 hover:text-[#ea580c]"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-stone-500">
                      {product.stock === 0 ? "Sold out" : `${product.stock} left`}
                    </p>
                  </div>
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="text-xs font-medium text-[#ea580c] hover:underline"
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
