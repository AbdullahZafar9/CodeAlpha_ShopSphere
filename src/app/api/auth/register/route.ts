import bcrypt from "bcryptjs";

import { apiError, parseBody } from "@/lib/api";
import { createSessionCookie } from "@/lib/auth";
import { prisma, TX_OPTIONS } from "@/lib/prisma";
import { colorFromString } from "@/lib/utils";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const { name, email, password } = await parseBody(request, registerSchema);

    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      return Response.json({ error: "An account with that email already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.$transaction(
      (tx) =>
        tx.user.create({
          data: { name, email, passwordHash, avatarColor: colorFromString(email) },
        }),
      TX_OPTIONS,
    );

    await createSessionCookie({
      id: user.id,
      name: user.name,
      email: user.email,
      role: "CUSTOMER",
    });

    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
