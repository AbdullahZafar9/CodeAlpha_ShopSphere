import { ChevronLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({
      orderBy: { position: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-slate-900"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Products
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            {product.name}
          </h1>
          <p className="mt-1 text-sm text-stone-500">Edit the listing, price and stock.</p>
        </div>
        <Link
          href={`/products/${product.slug}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 text-sm font-medium text-slate-600 hover:border-stone-300"
        >
          View on store <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ProductForm
        categories={categories}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          categoryId: product.categoryId,
          imageUrl: product.imageUrl,
          stock: product.stock,
          featured: product.featured,
        }}
      />
    </div>
  );
}
