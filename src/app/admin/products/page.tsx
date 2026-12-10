import { Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const params = await searchParams;
  const q = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim() ?? "";

  const products = await prisma.product.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { category: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : undefined,
    orderBy: { updatedAt: "desc" },
    include: { category: { select: { name: true } }, _count: { select: { reviews: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Products</h1>
          <p className="mt-1 text-sm text-stone-500">{products.length} in the catalogue.</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#ea580c] px-3.5 text-sm font-medium text-white hover:bg-[#c2410c]"
        >
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      <form action="/admin/products" className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search products…"
          className="h-10 w-full rounded-lg border border-stone-200 bg-white pr-3 pl-9 text-sm focus:border-orange-300 focus:ring-2 focus:ring-orange-500/10 focus:outline-none"
        />
      </form>

      {products.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-sm text-stone-500">
          No products matched.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-[10px] tracking-wider text-stone-400 uppercase">
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 font-medium">Price</th>
                  <th className="px-3 py-3 font-medium">Stock</th>
                  <th className="px-3 py-3 font-medium">Reviews</th>
                  <th className="px-5 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-stone-100">
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="line-clamp-1 font-medium text-slate-900 hover:text-[#ea580c]"
                          >
                            {product.name}
                          </Link>
                          <p className="text-[11px] text-stone-400">
                            /{product.slug}
                            {product.featured ? " · featured" : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-stone-600">{product.category.name}</td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-slate-900">{formatPrice(product.price)}</p>
                      {product.compareAtPrice ? (
                        <p className="text-[11px] text-stone-400 line-through">
                          {formatPrice(product.compareAtPrice)}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={
                          product.stock === 0
                            ? "text-xs font-medium text-rose-600"
                            : product.stock <= 5
                              ? "text-xs font-medium text-amber-600"
                              : "text-xs text-stone-600"
                        }
                      >
                        {product.stock === 0 ? "Sold out" : `${product.stock} in stock`}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-stone-500">{product._count.reviews}</td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="text-xs font-medium text-[#ea580c] hover:underline"
                      >
                        Edit
                      </Link>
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
