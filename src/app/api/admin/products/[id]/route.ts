import { apiError, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { productSchema } from "@/lib/validators";

type Context = RouteContext<"/api/admin/products/[id]">;

export async function PATCH(request: Request, context: Context) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const data = await parseBody(request, productSchema);

    const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return Response.json({ error: "Product not found" }, { status: 404 });

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: data.name,
        slug: slugify(data.slug || data.name),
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

    return Response.json({ ok: true, product });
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

export async function DELETE(_request: Request, context: Context) {
  try {
    await requireAdmin();
    const { id } = await context.params;

    const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return Response.json({ error: "Product not found" }, { status: 404 });

    await prisma.product.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
