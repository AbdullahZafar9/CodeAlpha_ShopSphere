import bcrypt from "bcryptjs";

import { apiError, parseBody } from "@/lib/api";
import { createSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const { email, password } = await parseBody(request, loginSchema);

    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user && (await bcrypt.compare(password, user.passwordHash));

    if (!user || !valid) {
      return Response.json({ error: "Wrong email or password" }, { status: 401 });
    }

    await createSessionCookie({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    return Response.json({ ok: true, role: user.role });
  } catch (error) {
    return apiError(error);
  }
}
