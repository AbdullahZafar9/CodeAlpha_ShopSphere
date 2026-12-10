import { SlidersHorizontal } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { SortSelect } from "@/components/catalog/sort-select";
import { ProductCard } from "@/components/product/product-card";
import { getCatalog, getCategories } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Shop all products" };

const PRICE_BANDS = [
  { value: "under-5000", label: "Under Rs 5,000", min: undefined, max: 4999 },
  { value: "5000-15000", label: "Rs 5,000 – 15,000", min: 5000, max: 15000 },
  { value: "over-15000", label: "Over Rs 15,000", min: 15001, max: undefined },
];

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildQuery(
  current: Record<string, string | string[] | undefined>,
  patch: Record<string, string | undefined>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    const single = first(value);
    if (key !== "page" && single) params.set(key, single);
  }
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const params = await searchParams;
  const q = first(params.q)?.trim() ?? "";
  const category = first(params.category) ?? "";
  const sort = first(params.sort) ?? "newest";
  const page = Number(first(params.page) ?? 1) || 1;
  const inStock = first(params.stock) === "1";
  const band = PRICE_BANDS.find((entry) => entry.value === first(params.price));

  const [categories, catalog] = await Promise.all([
    getCategories(),
    getCatalog({
      q: q || undefined,
      category: category || undefined,
      sort,
      page,
      inStock,
      minPrice: band?.min,
      maxPrice: band?.max,
    }),
  ]);

  const activeCategory = categories.find((entry) => entry.slug === category);
  const hasFilters = Boolean(q || category || inStock || band);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="text-xs text-stone-500">
        <Link href="/" className="hover:text-slate-900">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">{activeCategory ? activeCategory.name : "Shop all"}</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
            {activeCategory ? activeCategory.name : q ? `Results for “${q}”` : "All products"}
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            {catalog.total} {catalog.total === 1 ? "product" : "products"}
            {activeCategory ? ` in ${activeCategory.name.toLowerCase()}` : ""}
            {q ? ` matching your search` : ""}
          </p>
        </div>
        <SortSelect value={sort} />
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
        <aside className="space-y-5">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-900 uppercase">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Categories
            </p>
            <ul className="mt-3 space-y-1">
              <li>
                <Link
                  href={buildQuery(params, { category: undefined })}
                  className={cn(
                    "block rounded-lg px-2.5 py-1.5 text-sm transition",
                    !category
                      ? "bg-orange-50 font-medium text-[#ea580c]"
                      : "text-slate-600 hover:bg-stone-50 hover:text-slate-900",
                  )}
                >
                  All products
                </Link>
              </li>
              {categories.map((entry) => (
                <li key={entry.id}>
                  <Link
                    href={buildQuery(params, { category: entry.slug })}
                    className={cn(
                      "block rounded-lg px-2.5 py-1.5 text-sm transition",
                      category === entry.slug
                        ? "bg-orange-50 font-medium text-[#ea580c]"
                        : "text-slate-600 hover:bg-stone-50 hover:text-slate-900",
                    )}
                  >
                    {entry.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-semibold tracking-wider text-slate-900 uppercase">Price</p>
            <ul className="mt-3 space-y-1">
              {PRICE_BANDS.map((entry) => (
                <li key={entry.value}>
                  <Link
                    href={buildQuery(params, {
                      price: first(params.price) === entry.value ? undefined : entry.value,
                    })}
                    className={cn(
                      "block rounded-lg px-2.5 py-1.5 text-sm transition",
                      band?.value === entry.value
                        ? "bg-orange-50 font-medium text-[#ea580c]"
                        : "text-slate-600 hover:bg-stone-50 hover:text-slate-900",
                    )}
                  >
                    {entry.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-stone-100 pt-4">
              <Link
                href={buildQuery(params, { stock: inStock ? undefined : "1" })}
                className={cn(
                  "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition",
                  inStock
                    ? "bg-orange-50 font-medium text-[#ea580c]"
                    : "text-slate-600 hover:bg-stone-50 hover:text-slate-900",
                )}
              >
                In stock only
                <span
                  className={cn(
                    "h-4 w-4 rounded border",
                    inStock ? "border-[#ea580c] bg-[#ea580c]" : "border-stone-300 bg-white",
                  )}
                />
              </Link>
            </div>

            {hasFilters ? (
              <Link
                href="/products"
                className="mt-4 block text-center text-xs font-medium text-stone-500 hover:text-slate-900"
              >
                Clear all filters
              </Link>
            ) : null}
          </div>

          <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-5">
            <p className="text-sm font-semibold text-slate-900">Demo catalogue</p>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Prices start at {formatPrice(2_499)}. Products are seeded sample data; no real
              payments are taken.
            </p>
          </div>
        </aside>

        <div>
          {catalog.products.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-24 text-center">
              <p className="text-lg font-semibold text-slate-900">Nothing matched that</p>
              <p className="mt-1 max-w-sm text-sm text-stone-500">
                Try a different search or clear the filters to see the full catalogue.
              </p>
              <Link
                href="/products"
                className="mt-5 inline-flex h-10 items-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700"
              >
                Browse everything
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {catalog.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {catalog.pageCount > 1 ? (
            <nav className="mt-10 flex items-center justify-center gap-2">
              {Array.from({ length: catalog.pageCount }, (_, index) => index + 1).map((number) => (
                <Link
                  key={number}
                  href={buildQuery(params, { page: String(number) })}
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-lg border text-sm transition",
                    number === catalog.page
                      ? "border-slate-900 bg-slate-900 font-medium text-white"
                      : "border-stone-200 bg-white text-slate-600 hover:border-stone-300",
                  )}
                >
                  {number}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}
