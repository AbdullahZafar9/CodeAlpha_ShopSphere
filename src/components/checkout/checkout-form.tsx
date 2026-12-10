"use client";

import { CreditCard, Loader2, Lock, Truck } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Field, Input, Textarea } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export type CheckoutLine = {
  id: string;
  quantity: number;
  product: { name: string; imageUrl: string; price: number };
};

export function CheckoutForm({
  items,
  subtotal,
  shipping,
  total,
  defaults,
}: {
  items: CheckoutLine[];
  subtotal: number;
  shipping: number;
  total: number;
  defaults: { fullName: string; phone: string };
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [method, setMethod] = useState<"card" | "cod">("card");
  const [error, setError] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");

  function onCardNumber(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 19);
    setCardNumber(digits.replace(/(.{4})/g, "$1 ").trim());
  }

  function onExpiry(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    setExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.get("fullName"),
          phone: form.get("phone"),
          line1: form.get("line1"),
          line2: form.get("line2"),
          city: form.get("city"),
          state: form.get("state"),
          postalCode: form.get("postalCode"),
          country: form.get("country"),
          notes: form.get("notes"),
          paymentMethod: method,
          cardNumber: method === "card" ? cardNumber : "",
          cardExpiry: method === "card" ? expiry : "",
          cardCvc: method === "card" ? form.get("cardCvc") : "",
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { error?: string; orderId?: string; issues?: Record<string, string[]> }
        | null;

      if (!response.ok) {
        const firstIssue = data?.issues
          ? Object.values(data.issues).find((list) => list && list.length > 0)?.[0]
          : undefined;
        throw new Error(firstIssue ?? data?.error ?? "Could not place your order");
      }

      toast.success("Order placed — thank you!");
      router.push(`/orders/${data?.orderId}?placed=1`);
      router.refresh();
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Something went wrong";
      setError(message);
      toast.error(message);
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid items-start gap-8 md:grid-cols-[1fr_330px]">
      <div className="space-y-6">
        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Contact & delivery</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" className="sm:col-span-2">
              <Input name="fullName" required defaultValue={defaults.fullName} autoComplete="name" />
            </Field>
            <Field label="Phone">
              <Input
                name="phone"
                required
                defaultValue={defaults.phone}
                placeholder="03xx xxxxxxx"
                autoComplete="tel"
              />
            </Field>
            <Field label="Country">
              <Input name="country" required defaultValue="Pakistan" autoComplete="country-name" />
            </Field>
            <Field label="Street address" className="sm:col-span-2">
              <Input name="line1" required placeholder="House 12, Street 4" autoComplete="address-line1" />
            </Field>
            <Field label="Apartment, suite, etc. (optional)" className="sm:col-span-2">
              <Input name="line2" placeholder="Gulberg III" autoComplete="address-line2" />
            </Field>
            <Field label="City">
              <Input name="city" required defaultValue="Lahore" autoComplete="address-level2" />
            </Field>
            <Field label="Province / state">
              <Input name="state" required defaultValue="Punjab" autoComplete="address-level1" />
            </Field>
            <Field label="Postal code">
              <Input name="postalCode" required defaultValue="54000" autoComplete="postal-code" />
            </Field>
            <Field label="Order notes (optional)" className="sm:col-span-2">
              <Textarea name="notes" rows={2} className="min-h-16" placeholder="Delivery instructions, gift note…" />
            </Field>
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Payment</h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMethod("card")}
              className={cn(
                "flex items-start gap-3 rounded-lg border p-4 text-left transition",
                method === "card"
                  ? "border-[#ea580c] bg-orange-50/50 ring-1 ring-[#ea580c]/20"
                  : "border-stone-200 hover:border-stone-300",
              )}
            >
              <CreditCard className="mt-0.5 h-4 w-4 text-slate-700" />
              <span>
                <span className="block text-sm font-medium text-slate-900">Card (demo)</span>
                <span className="block text-xs text-stone-500">Use any test number — nothing is charged.</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMethod("cod")}
              className={cn(
                "flex items-start gap-3 rounded-lg border p-4 text-left transition",
                method === "cod"
                  ? "border-[#ea580c] bg-orange-50/50 ring-1 ring-[#ea580c]/20"
                  : "border-stone-200 hover:border-stone-300",
              )}
            >
              <Truck className="mt-0.5 h-4 w-4 text-slate-700" />
              <span>
                <span className="block text-sm font-medium text-slate-900">Cash on delivery</span>
                <span className="block text-xs text-stone-500">Pay the courier when it arrives.</span>
              </span>
            </button>
          </div>

          {method === "card" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_120px_100px]">
              <Field label="Card number" className="sm:col-span-3">
                <Input
                  value={cardNumber}
                  onChange={(event) => onCardNumber(event.target.value)}
                  placeholder="4242 4242 4242 4242"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  required
                />
              </Field>
              <Field label="Name on card" className="sm:col-span-3">
                <Input placeholder={defaults.fullName} autoComplete="cc-name" />
              </Field>
              <Field label="Expiry">
                <Input
                  value={expiry}
                  onChange={(event) => onExpiry(event.target.value)}
                  placeholder="MM/YY"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  required
                />
              </Field>
              <Field label="CVC">
                <Input
                  name="cardCvc"
                  placeholder="123"
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="cc-csc"
                  required
                />
              </Field>
            </div>
          ) : (
            <p className="mt-4 rounded-lg bg-stone-50 px-3 py-2.5 text-xs leading-relaxed text-stone-500">
              Keep {formatPrice(total)} ready. The courier will confirm the amount before handing over
              your parcel.
            </p>
          )}

          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-stone-400">
            <Lock className="h-3 w-3" />
            Demo checkout — card details are only validated, never stored or charged.
          </p>
        </section>

        {error ? (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        ) : null}
      </div>

      <aside className="rounded-xl border border-stone-200 bg-white p-5 lg:sticky lg:top-40">
        <h2 className="text-sm font-semibold text-slate-900">Your order</h2>

        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                <Image
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
                <span className="absolute -top-1 -right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-slate-900 px-1 text-[9px] font-bold text-white">
                  {item.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-xs font-medium text-slate-900">{item.product.name}</p>
                <p className="text-[11px] text-stone-400">{formatPrice(item.product.price)} each</p>
              </div>
              <p className="text-xs font-semibold text-slate-900">
                {formatPrice(item.product.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="mt-5 space-y-2 border-t border-stone-100 pt-4 text-sm">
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

        <button
          type="submit"
          disabled={pending}
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#ea580c] text-sm font-semibold text-white shadow-sm shadow-orange-600/20 transition hover:bg-[#c2410c] disabled:pointer-events-none disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          Place order · {formatPrice(total)}
        </button>

        <p className="mt-3 text-center text-[11px] text-stone-400">
          By placing the order you agree to the demo terms.
        </p>
      </aside>
    </form>
  );
}
