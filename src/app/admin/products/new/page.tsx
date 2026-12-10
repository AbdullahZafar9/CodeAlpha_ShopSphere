import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: { position: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-slate-900"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Products
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">New product</h1>
        <p className="mt-1 text-sm text-stone-500">Add something to the catalogue.</p>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
