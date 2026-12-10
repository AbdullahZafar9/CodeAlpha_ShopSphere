import Image from "next/image";
import Link from "next/link";

import { AddToCart } from "@/components/product/add-to-cart";
import { Stars } from "@/components/product/stars";
import { Badge } from "@/components/ui/badge";
import { discountPercent, formatPrice } from "@/lib/format";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string;
  stock: number;
  category: { name: string; slug: string };
  rating: number;
  reviewCount: number;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const discount = discountPercent(product.price, product.compareAtPrice);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-lg hover:shadow-stone-900/5">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-stone-100"
      >
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discount ? <Badge tone="sale">−{discount}%</Badge> : null}
          {product.stock === 0 ? (
            <Badge tone="muted">Sold out</Badge>
          ) : product.stock <= 5 ? (
            <Badge tone="warning">Only {product.stock} left</Badge>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-medium tracking-wider text-stone-400 uppercase">
          {product.category.name}
        </p>
        <h3 className="mt-1 text-sm leading-snug font-semibold text-slate-900">
          <Link href={`/products/${product.slug}`} className="hover:text-[#ea580c]">
            {product.name}
          </Link>
        </h3>

        <div className="mt-1.5">
          <Stars rating={product.rating} count={product.reviewCount} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="text-base font-semibold text-slate-950">{formatPrice(product.price)}</p>
            {product.compareAtPrice ? (
              <p className="text-xs text-stone-400 line-through">
                {formatPrice(product.compareAtPrice)}
              </p>
            ) : null}
          </div>
          <AddToCart productId={product.id} disabled={product.stock === 0} compact />
        </div>
      </div>
    </article>
  );
}
