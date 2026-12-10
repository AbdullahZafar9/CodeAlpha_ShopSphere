import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

/** Keeps product URLs readable and collision-free. */
export async function uniqueProductSlug(base: string) {
  const root = slugify(base) || "product";
  let candidate = root;
  let attempt = 1;

  while (await prisma.product.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    attempt += 1;
    candidate = `${root}-${attempt}`;
  }

  return candidate;
}
