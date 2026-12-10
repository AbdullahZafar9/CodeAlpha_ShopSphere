import { apiError, parseBody } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const { productId, rating, title, body } = await parseBody(request, reviewSchema);

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });
    if (!product) return Response.json({ error: "Product not found" }, { status: 404 });

    const review = await prisma.review.upsert({
      where: { productId_userId: { productId, userId: user.id } },
      create: { productId, userId: user.id, rating, title: title || null, body },
      update: { rating, title: title || null, body },
    });

    return Response.json({ ok: true, id: review.id }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
