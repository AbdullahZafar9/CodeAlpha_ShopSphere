import { LayoutDashboard, Mail, Package, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Avatar } from "@/components/ui/avatar";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatPrice, ORDER_STATUS_META } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Your account" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const [orders, reviewCount] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { items: { select: { id: true, name: true, quantity: true } } },
    }),
    prisma.review.count({ where: { userId: user.id } }),
  ]);

  const spent = orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Your account</h1>
      <p className="mt-1.5 text-sm text-stone-500">Profile, orders and everything else in one place.</p>

      <div className="mt-8 grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-stone-200 bg-white p-6">
            <div className="flex items-center gap-4">
              <Avatar name={user.name} color={user.avatarColor} size="lg" />
              <div className="min-w-0">
                <p className="text-lg font-semibold text-slate-950">{user.name}</p>
                <p className="flex items-center gap-1.5 text-sm text-stone-500">
                  <Mail className="h-3.5 w-3.5" />
                  {user.email}
                </p>
              </div>
              {user.role === "ADMIN" ? (
                <span className="ml-auto rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
                  Admin
                </span>
              ) : null}
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-stone-100 pt-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-stone-400">Member since</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{formatDate(user.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-400">Orders placed</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{orders.length}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-400">Lifetime spend</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{formatPrice(spent)}</dd>
              </div>
            </dl>
          </section>

          <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">Recent orders</h2>
              <Link href="/orders" className="text-xs font-medium text-[#ea580c] hover:underline">
                View all
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Package className="mx-auto h-6 w-6 text-stone-400" />
                <p className="mt-3 text-sm font-medium text-slate-900">No orders yet</p>
                <Link
                  href="/products"
                  className="mt-3 inline-block text-xs font-medium text-[#ea580c] hover:underline"
                >
                  Browse the catalogue →
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-stone-100">
                {orders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  return (
                    <li key={order.id}>
                      <Link
                        href={`/orders/${order.id}`}
                        className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-stone-50"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900">{order.number}</p>
                          <p className="truncate text-xs text-stone-500">
                            {formatDate(order.createdAt)} · {order.items.length} item
                            {order.items.length === 1 ? "" : "s"}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.className}`}
                          >
                            {meta.label}
                          </span>
                          <span className="text-sm font-semibold text-slate-900">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-semibold tracking-wider text-stone-400 uppercase">Activity</p>
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-stone-600">
                  <Package className="h-4 w-4 text-stone-400" /> Orders
                </span>
                <span className="font-semibold text-slate-900">{orders.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-stone-600">
                  <Star className="h-4 w-4 text-stone-400" /> Reviews written
                </span>
                <span className="font-semibold text-slate-900">{reviewCount}</span>
              </div>
            </div>
          </div>

          {user.role === "ADMIN" ? (
            <Link
              href="/admin"
              className="flex items-center gap-3 rounded-xl border border-slate-900 bg-slate-900 p-5 text-white transition hover:bg-slate-800"
            >
              <LayoutDashboard className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">Admin dashboard</p>
                <p className="text-xs text-stone-400">Products, orders and stock</p>
              </div>
            </Link>
          ) : null}

          <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-5">
            <p className="text-sm font-semibold text-slate-900">Demo account</p>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              This store is a CodeAlpha internship project. Payments are simulated and data is
              sample data.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
