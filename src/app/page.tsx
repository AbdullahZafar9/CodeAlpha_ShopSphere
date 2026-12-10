import {
  ArrowRight,
  BadgeCheck,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ProductCard } from "@/components/product/product-card";
import { Badge } from "@/components/ui/badge";
import { getCategories, getFeaturedProducts } from "@/lib/catalog";

const PERKS = [
  { icon: Truck, title: "Free delivery", copy: "On all orders over Rs 15,000" },
  { icon: RotateCcw, title: "7-day returns", copy: "Changed your mind? Send it back" },
  { icon: ShieldCheck, title: "12-month warranty", copy: "Every product, no exceptions" },
  { icon: Headphones, title: "Human support", copy: "Real answers within a day" },
];

export default async function HomePage() {
  const [categories, featured] = await Promise.all([getCategories(), getFeaturedProducts(8)]);

  return (
    <div>
      <section className="relative overflow-hidden bg-[#0f172a] text-white">
        <div className="hero-grid absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-[#ea580c]/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium tracking-wide text-stone-200">
              <Sparkles className="h-3.5 w-3.5 text-orange-400" />
              New season · workspace essentials
            </span>

            <h1 className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-[3.4rem]">
              Everyday tech,
              <span className="block text-orange-400">thoughtfully chosen.</span>
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-stone-300">
              Audio, wearables and desk gear we actually use. Fair prices, honest specs, and a
              checkout that takes under a minute.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#ea580c] px-6 text-sm font-semibold text-white shadow-lg shadow-orange-900/30 transition hover:bg-[#c2410c]"
              >
                Shop all products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/products?category=workspace"
                className="inline-flex h-11 items-center rounded-lg border border-white/15 bg-white/5 px-6 text-sm font-medium text-stone-100 transition hover:bg-white/10"
              >
                Browse workspace
              </Link>
            </div>

            <dl className="mt-10 flex gap-8 border-t border-white/10 pt-6 text-sm">
              <div>
                <dt className="text-stone-400">Products</dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">14+</dd>
              </div>
              <div>
                <dt className="text-stone-400">Avg. rating</dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">4.6 ★</dd>
              </div>
              <div>
                <dt className="text-stone-400">Delivery</dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">2–4 days</dd>
              </div>
            </dl>
          </div>

          <div className="relative hidden lg:block">
            <div className="relative aspect-[4/3.4] overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/40">
              <Image
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80"
                alt="Studio headphones on a desk"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>

            <div className="absolute -bottom-5 -left-6 rounded-xl border border-stone-200 bg-white p-3.5 text-slate-900 shadow-xl">
              <p className="text-[10px] font-semibold tracking-wider text-stone-400 uppercase">
                Editor&apos;s pick
              </p>
              <p className="mt-0.5 text-sm font-semibold">Studio headphones</p>
              <p className="text-xs text-stone-500">Rs 18,999 · 4.8 ★</p>
            </div>

            <div className="absolute -top-4 -right-3 rounded-xl border border-white/10 bg-white/95 px-3.5 py-2.5 text-slate-900 shadow-xl">
              <p className="text-[10px] font-semibold tracking-wider text-emerald-600 uppercase">
                Free delivery
              </p>
              <p className="text-xs text-stone-500">Orders over Rs 15,000</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {PERKS.map((perk) => (
            <div key={perk.title} className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-orange-50 text-[#ea580c]">
                <perk.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{perk.title}</p>
                <p className="text-xs text-stone-500">{perk.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#ea580c] uppercase">
              Browse
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
              Shop by category
            </h2>
          </div>
          <Link
            href="/products"
            className="hidden items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#ea580c] sm:inline-flex"
          >
            All products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone-200"
            >
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-base font-semibold text-white">{category.name}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-stone-300">{category.description}</p>
              </div>
              <span className="absolute top-3 right-3 grid h-7 w-7 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#ea580c] uppercase">
              Handpicked
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
              Featured this week
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#ea580c]"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-[#0f172a] px-6 py-10 text-white sm:px-10">
          <div className="hero-grid absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-10 -bottom-16 h-64 w-64 rounded-full bg-[#ea580c]/25 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <Badge tone="sale">Free delivery</Badge>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                Spend Rs 15,000, skip the delivery fee.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-300">
                Cash on delivery is available across Pakistan. Every order is packed in 24 hours and
                can be returned within 7 days.
              </p>
            </div>
            <div className="flex items-center gap-3 text-sm text-stone-300">
              <BadgeCheck className="h-5 w-5 text-emerald-400" />
              Verified demo store
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
