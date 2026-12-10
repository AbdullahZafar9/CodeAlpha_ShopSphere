import { ArrowLeft, Check, PackageCheck, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BuyBox } from "@/components/product/buy-box";
import { ProductCard } from "@/components/product/product-card";
import { ReviewForm } from "@/components/product/review-form";
import { Stars } from "@/components/product/stars";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { discountPercent, formatDate, formatPrice } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: [{ url: product.imageUrl }],
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, user] = await Promise.all([
    getRelatedProducts(product.categoryId, product.id),
    getCurrentUser(),
  ]);

  const reviewCount = product.reviews.length;
  const rating =
    reviewCount === 0
      ? 0
      : product.reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount;
  const mine = user ? product.reviews.find((review) => review.userId === user.id) : undefined;
  const discount = discountPercent(product.price, product.compareAtPrice);
  const inStock = product.stock > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
        <Link href="/" className="hover:text-slate-900">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-slate-900">Shop</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-slate-900">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-slate-900">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            {discount ? (
              <span className="absolute top-4 left-4">
                <Badge tone="sale">Save {discount}%</Badge>
              </span>
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { icon: Truck, title: "Free over Rs 15k", copy: "2–4 day delivery" },
              { icon: RotateCcw, title: "7-day returns", copy: "Unused, in box" },
              { icon: ShieldCheck, title: "12-month warranty", copy: "Covered by ShopSphere" },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-stone-200 bg-white px-3 py-3 text-center"
              >
                <item.icon className="mx-auto h-4 w-4 text-stone-500" />
                <p className="mt-1.5 text-[11px] font-semibold text-slate-800">{item.title}</p>
                <p className="text-[10px] text-stone-400">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-wider text-[#ea580c] uppercase">
            {product.category.name}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3">
            <Stars rating={rating} count={reviewCount} size="md" />
            <span className="text-xs text-stone-400">·</span>
            <span
              className={
                inStock
                  ? "inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"
                  : "text-xs font-medium text-rose-600"
              }
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${inStock ? "bg-emerald-500" : "bg-rose-500"}`}
              />
              {inStock ? (product.stock <= 5 ? `Only ${product.stock} left` : "In stock") : "Sold out"}
            </span>
          </div>

          <div className="mt-5 flex items-end gap-3">
            <p className="text-3xl font-semibold tracking-tight text-slate-950">
              {formatPrice(product.price)}
            </p>
            {product.compareAtPrice ? (
              <p className="pb-1 text-base text-stone-400 line-through">
                {formatPrice(product.compareAtPrice)}
              </p>
            ) : null}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-stone-600">{product.description}</p>

          <BuyBox productId={product.id} stock={product.stock} priceLabel={formatPrice(product.price)} />

          <p className="mt-3 text-xs text-stone-500">
            {product.stock > 0
              ? `Order today — leaves the warehouse within 24 hours.`
              : "Restocking soon. Check back in a few days."}
          </p>

          <div className="mt-7 grid gap-2 rounded-xl border border-stone-200 bg-white p-5 text-sm">
            {[
              ["Category", product.category.name],
              ["SKU", `SS-${product.slug.slice(0, 12).toUpperCase()}`],
              ["Payment", "Card or cash on delivery"],
              ["Delivery", product.price >= 15_000 ? "Free" : "Rs 250 (free over Rs 15,000)"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-4">
                <span className="text-stone-500">{label}</span>
                <span className="text-right font-medium text-slate-900">{value}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-500">
            {["Genuine stock", "Secure demo checkout", "Support within 24h"].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight text-slate-950">
              Reviews <span className="text-stone-400">({reviewCount})</span>
            </h2>
            <Link
              href={`/products?category=${product.category.slug}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> More in {product.category.name}
            </Link>
          </div>

          <div className="mt-4 space-y-4">
            {reviewCount === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
                <PackageCheck className="mx-auto h-6 w-6 text-stone-400" />
                <p className="mt-3 text-sm font-medium text-slate-900">No reviews yet</p>
                <p className="mt-1 text-xs text-stone-500">
                  Be the first to tell people what you think.
                </p>
              </div>
            ) : (
              product.reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-stone-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        name={review.user.name}
                        color={review.user.avatarColor}
                        size="sm"
                      />
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {review.user.name}
                          {mine?.id === review.id ? (
                            <span className="ml-2 rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#ea580c] uppercase">
                              You
                            </span>
                          ) : null}
                        </p>
                        <p className="text-[11px] text-stone-400">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <Stars rating={review.rating} />
                  </div>
                  {review.title ? (
                    <p className="mt-3 text-sm font-semibold text-slate-900">{review.title}</p>
                  ) : null}
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">{review.body}</p>
                </article>
              ))
            )}
          </div>
        </div>

        <div className="lg:pt-10">
          {user ? (
            <ReviewForm
              productId={product.id}
              existing={
                mine ? { rating: mine.rating, title: mine.title, body: mine.body } : undefined
              }
            />
          ) : (
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-900">Bought this already?</p>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-500">
                Sign in to leave a rating and help the next shopper.
              </p>
              <Link
                href={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`}
                className="mt-4 inline-flex h-10 items-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700"
              >
                Sign in to review
              </Link>
            </div>
          )}
        </div>
      </section>

      {related.length > 0 ? (
        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">
            More from {product.category.name}
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
