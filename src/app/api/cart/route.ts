import { apiError, parseBody } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { addToCartSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const { productId, quantity } = await parseBody(request, addToCartSchema);

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, stock: true },
    });
    if (!product) {
      return Response.json({ error: "That product no longer exists" }, { status: 404 });
    }

    const existing = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId: user.id, productId } },
      select: { id: true, quantity: true },
    });

    const target = (existing?.quantity ?? 0) + quantity;
    if (target > product.stock) {
      return Response.json(
        {
          error:
            product.stock === 0
              ? `${product.name} is sold out`
              : `Only ${product.stock} of ${product.name} left in stock`,
        },
        { status: 400 },
      );
    }

    await prisma.cartItem.upsert({
      where: { userId_productId: { userId: user.id, productId } },
      create: { userId: user.id, productId, quantity: target },
      update: { quantity: target },
    });

    return Response.json({ ok: true, count: await getCartCount(user.id) }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
