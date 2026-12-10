import { apiError, parseBody } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateCartSchema } from "@/lib/validators";

type Context = RouteContext<"/api/cart/[id]">;

async function findItem(id: string, userId: string) {
  const item = await prisma.cartItem.findFirst({
    where: { id, userId },
    include: { product: { select: { name: true, stock: true } } },
  });
  if (!item) return null;
  return item;
}

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const { quantity } = await parseBody(request, updateCartSchema);

    const item = await findItem(id, user.id);
    if (!item) return Response.json({ error: "Cart item not found" }, { status: 404 });

    if (quantity > item.product.stock) {
      return Response.json(
        { error: `Only ${item.product.stock} of ${item.product.name} left in stock` },
        { status: 400 },
      );
    }

    await prisma.cartItem.update({ where: { id }, data: { quantity } });
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    const item = await findItem(id, user.id);
    if (!item) return Response.json({ error: "Cart item not found" }, { status: 404 });

    await prisma.cartItem.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
