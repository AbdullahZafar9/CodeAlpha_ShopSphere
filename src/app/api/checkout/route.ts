import { randomBytes } from "node:crypto";

import { apiError, parseBody, ValidationError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/format";
import { prisma, TX_OPTIONS } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseBody(request, checkoutSchema);

    const items = await prisma.cartItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      include: { product: true },
    });

    if (items.length === 0) {
      throw new ValidationError("Your cart is empty");
    }

    for (const item of items) {
      if (item.product.stock < item.quantity) {
        throw new ValidationError(
          `${item.product.name} only has ${item.product.stock} left — update your cart`,
        );
      }
    }

    const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;
    const last4 =
      data.paymentMethod === "card"
        ? data.cardNumber?.replace(/\D/g, "").slice(-4) ?? null
        : null;

    const number = `SS-${randomBytes(3).toString("hex").toUpperCase()}`;

    const order = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        const result = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (result.count === 0) {
          throw new ValidationError(`${item.product.name} just sold out`);
        }
      }

      const created = await tx.order.create({
        data: {
          number,
          userId: user.id,
          status: data.paymentMethod === "card" ? "PAID" : "PENDING",
          subtotal,
          shipping,
          total,
          paymentMethod: data.paymentMethod,
          paymentLast4: last4,
          shipName: data.fullName,
          shipPhone: data.phone,
          shipLine1: data.line1,
          shipLine2: data.line2 || null,
          shipCity: data.city,
          shipState: data.state,
          shipPostalCode: data.postalCode,
          shipCountry: data.country,
          notes: data.notes || null,
          items: {
            create: items.map((item) => ({
              productId: item.productId,
              name: item.product.name,
              slug: item.product.slug,
              imageUrl: item.product.imageUrl,
              unitPrice: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        select: { id: true, number: true },
      });

      await tx.cartItem.deleteMany({ where: { userId: user.id } });
      return created;
    }, TX_OPTIONS);

    return Response.json({ ok: true, orderId: order.id, number: order.number }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
