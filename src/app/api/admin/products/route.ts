import { apiError, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uniqueProductSlug } from "@/lib/products";
import { slugify } from "@/lib/utils";
import { productSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const data = await parseBody(request, productSchema);

    const slug = data.slug ? slugify(data.slug) : await uniqueProductSlug(data.name);

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        price: data.price,
        compareAtPrice: data.compareAtPrice,
        categoryId: data.categoryId,
        imageUrl: data.imageUrl,
        stock: data.stock,
        featured: data.featured,
      },
      select: { id: true, slug: true },
    });

    return Response.json({ ok: true, product }, { status: 201 });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return Response.json({ error: "That slug is already in use" }, { status: 409 });
    }
    return apiError(error);
  }
}
