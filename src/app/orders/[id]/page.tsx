import { Check, ChevronLeft, CircleCheckBig, CreditCard, MapPin, Truck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatPrice, ORDER_STATUS_META } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Order details" };

const STEPS = ["PAID", "SHIPPED", "DELIVERED"] as const;

export default async function OrderDetailPage({
  params,
  searchParams,
}: PageProps<"/orders/[id]">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");

  const { id } = await params;
  const { placed } = await searchParams;

  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: {
      items: true,
    },
  });
  if (!order) notFound();

  const meta = ORDER_STATUS_META[order.status];
  const isCancelled = order.status === "CANCELLED";
  const stepIndex =
    order.status === "PENDING" ? 0 : STEPS.indexOf(order.status as (typeof STEPS)[number]);
  const justPlaced = placed === "1";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-slate-900"
      >
        <ChevronLeft className="h-3.5 w-3.5" /> All orders
      </Link>

      {justPlaced ? (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4">
          <CircleCheckBig className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="text-sm font-semibold text-emerald-900">Order placed successfully</p>
            <p className="mt-0.5 text-xs text-emerald-700">
              We&apos;ve reserved your items. {order.paymentMethod === "cod"
                ? "Keep the cash ready for the courier."
                : "This demo didn't charge a card — the order is marked paid."}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Order {order.number}
          </h1>
          <p className="mt-1 text-sm text-stone-500">Placed {formatDate(order.createdAt)}</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
            meta.className,
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
          {meta.label}
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Progress</h2>
              {isCancelled ? (
                <span className="text-xs font-medium text-rose-600">Cancelled</span>
              ) : null}
            </div>

            {isCancelled ? (
              <p className="mt-3 text-sm text-stone-500">
                This order was cancelled. If you were charged, a refund would appear within 5–7 days.
              </p>
            ) : (
              <ol className="mt-4 grid grid-cols-3 gap-2">
                {STEPS.map((step, index) => {
                  const reached = stepIndex >= index;
                  return (
                    <li key={step} className="relative">
                      <div
                        className={cn(
                          "h-1 rounded-full",
                          reached ? "bg-emerald-500" : "bg-stone-200",
                        )}
                      />
                      <div className="mt-2 flex items-center gap-1.5">
                        <span
                          className={cn(
                            "grid h-5 w-5 place-items-center rounded-full text-[10px]",
                            reached
                              ? "bg-emerald-500 text-white"
                              : "bg-stone-100 text-stone-400",
                          )}
                        >
                          {reached ? <Check className="h-3 w-3" /> : index + 1}
                        </span>
                        <span
                          className={cn(
                            "text-xs font-medium capitalize",
                            reached ? "text-slate-900" : "text-stone-400",
                          )}
                        >
                          {step === "PAID"
                            ? order.paymentMethod === "cod"
                              ? "Confirmed"
                              : "Paid"
                            : step.toLowerCase()}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
            <h2 className="border-b border-stone-100 px-5 py-4 text-sm font-semibold text-slate-900">
              Items
            </h2>
            <ul className="divide-y divide-stone-100">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="line-clamp-2 text-sm font-medium text-slate-900 hover:text-[#ea580c]"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {formatPrice(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-stone-500">Subtotal</dt>
                <dd className="text-slate-900">{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">Delivery</dt>
                <dd className="text-slate-900">
                  {order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-600">
              {order.paymentMethod === "cod" ? (
                <Truck className="h-4 w-4 shrink-0 text-stone-500" />
              ) : (
                <CreditCard className="h-4 w-4 shrink-0 text-stone-500" />
              )}
              {order.paymentMethod === "cod"
                ? "Cash on delivery"
                : `Card ending ${order.paymentLast4 ?? "••••"}`}
            </div>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <MapPin className="h-4 w-4 text-stone-500" /> Delivery address
            </h2>
            <address className="mt-2.5 text-sm leading-relaxed text-stone-600 not-italic">
              <span className="font-medium text-slate-900">{order.shipName}</span>
              <br />
              {order.shipLine1}
              {order.shipLine2 ? (
                <>
                  <br />
                  {order.shipLine2}
                </>
              ) : null}
              <br />
              {order.shipCity}, {order.shipState} {order.shipPostalCode}
              <br />
              {order.shipCountry}
              <br />
              {order.shipPhone}
            </address>
            {order.notes ? (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Note: {order.notes}
              </p>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
}
