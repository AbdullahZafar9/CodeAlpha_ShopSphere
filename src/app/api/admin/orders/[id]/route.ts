import { apiError, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { prisma, TX_OPTIONS } from "@/lib/prisma";
import { orderStatusSchema } from "@/lib/validators";

type Context = RouteContext<"/api/admin/orders/[id]">;

export async function PATCH(request: Request, context: Context) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const { status } = await parseBody(request, orderStatusSchema);

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: { select: { productId: true, quantity: true } } },
    });
    if (!order) return Response.json({ error: "Order not found" }, { status: 404 });

    await prisma.$transaction(async (tx) => {
      // Cancelling returns reserved stock exactly once.
      if (status === "CANCELLED" && order.status !== "CANCELLED") {
        for (const item of order.items) {
          if (item.productId) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      }

      await tx.order.update({ where: { id }, data: { status } });
    }, TX_OPTIONS);

    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
