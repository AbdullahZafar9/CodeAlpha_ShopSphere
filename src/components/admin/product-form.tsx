"use client";

import { Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Field, Input, Textarea } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";

export type EditableProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  categoryId: string;
  imageUrl: string;
  stock: number;
  featured: boolean;
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

export function ProductForm({
  categories,
  product,
}: {
  categories: { id: string; name: string }[];
  product?: EditableProduct;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? FALLBACK_IMAGE);
  const [price, setPrice] = useState(product?.price ?? 0);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);

    const payload = {
      name: form.get("name"),
      slug: form.get("slug"),
      description: form.get("description"),
      price: form.get("price"),
      compareAtPrice: form.get("compareAtPrice"),
      categoryId: form.get("categoryId"),
      imageUrl: form.get("imageUrl"),
      stock: form.get("stock"),
      featured: form.get("featured") === "on",
    };

    try {
      const response = await fetch(
        product ? `/api/admin/products/${product.id}` : "/api/admin/products",
        {
          method: product ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "Could not save the product");

      toast.success(product ? "Product updated" : "Product created");
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
      setPending(false);
    }
  }

  async function remove() {
    if (!product) return;
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete the product");
      toast.success("Product deleted");
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-5">
        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Basics</h2>
          <div className="mt-4 grid gap-4">
            <Field label="Name">
              <Input name="name" required defaultValue={product?.name} placeholder="Studio headphones" />
            </Field>
            <Field label="Slug" hint="Leave blank to generate from the name. Used in the URL.">
              <Input name="slug" defaultValue={product?.slug} placeholder="studio-headphones" />
            </Field>
            <Field label="Description">
              <Textarea
                name="description"
                required
                minLength={20}
                rows={5}
                defaultValue={product?.description}
                placeholder="What makes this worth buying?"
              />
            </Field>
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Pricing & stock</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Price (Rs)">
              <Input
                name="price"
                type="number"
                min={1}
                required
                value={price || ""}
                onChange={(event) => setPrice(Number(event.target.value))}
              />
            </Field>
            <Field label="Compare at (optional)">
              <Input
                name="compareAtPrice"
                type="number"
                min={0}
                defaultValue={product?.compareAtPrice ?? ""}
                placeholder="Was…"
              />
            </Field>
            <Field label="Stock">
              <Input
                name="stock"
                type="number"
                min={0}
                required
                defaultValue={product?.stock ?? 0}
              />
            </Field>
          </div>

          <label className="mt-4 flex w-fit items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={product?.featured ?? false}
              className="h-4 w-4 rounded border-stone-300 text-[#ea580c] focus:ring-orange-500/30"
            />
            Feature on the home page
          </label>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Organisation</h2>
          <div className="mt-4 grid gap-4">
            <Field label="Category">
              <select
                name="categoryId"
                required
                defaultValue={product?.categoryId ?? categories[0]?.id}
                className="h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm focus:border-orange-300 focus:ring-2 focus:ring-orange-500/10 focus:outline-none"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Image URL" hint="Paste any public image URL.">
              <Input
                name="imageUrl"
                required
                type="url"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
              />
            </Field>
          </div>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-28">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs font-semibold tracking-wider text-stone-400 uppercase">Preview</p>
          <div className="relative mt-3 aspect-[4/3] overflow-hidden rounded-lg bg-stone-100">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt="Product preview"
                fill
                sizes="300px"
                className="object-cover"
                unoptimized
              />
            ) : null}
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900">
            {product?.name ?? "New product"}
          </p>
          <p className="text-xs text-stone-500">
            {price > 0 ? formatPrice(price) : "Set a price"}
          </p>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#ea580c] text-sm font-semibold text-white hover:bg-[#c2410c] disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {product ? "Save changes" : "Create product"}
        </button>

        {product ? (
          <button
            type="button"
            onClick={remove}
            disabled={deleting}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white text-sm font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-60"
          >
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            Delete product
          </button>
        ) : null}
      </aside>
    </form>
  );
}
