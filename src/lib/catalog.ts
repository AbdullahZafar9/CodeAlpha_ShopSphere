import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const productCardSelect = {
  id: true,
  slug: true,
  name: true,
  price: true,
  compareAtPrice: true,
  imageUrl: true,
  stock: true,
  category: { select: { name: true, slug: true } },
  reviews: { select: { rating: true } },
} satisfies Prisma.ProductSelect;

type ProductWithReviews = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

export function toProductCard(product: ProductWithReviews) {
  const reviewCount = product.reviews.length;
  const rating =
    reviewCount === 0
      ? 0
      : product.reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount;

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    imageUrl: product.imageUrl,
    stock: product.stock,
    category: product.category,
    rating: Math.round(rating * 10) / 10,
    reviewCount,
  };
}

export async function getCategories() {
  return prisma.category.findMany({
    orderBy: { position: "asc" },
    select: { id: true, slug: true, name: true, description: true, imageUrl: true },
  });
}

export async function getFeaturedProducts(limit = 8) {
  const products = await prisma.product.findMany({
    where: { featured: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: productCardSelect,
  });
  return products.map(toProductCard);
}

export type CatalogQuery = {
  q?: string;
  category?: string;
  sort?: string;
  page?: number;
  inStock?: boolean;
  minPrice?: number;
  maxPrice?: number;
};

const PAGE_SIZE = 9;

export async function getCatalog({
  q,
  category,
  sort,
  page = 1,
  inStock,
  minPrice,
  maxPrice,
}: CatalogQuery) {
  const where: Prisma.ProductWhereInput = {};

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }
  if (category) where.category = { slug: category };
  if (inStock) where.stock = { gt: 0 };
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {
      ...(minPrice !== undefined ? { gte: minPrice } : {}),
      ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price-asc"
      ? { price: "asc" }
      : sort === "price-desc"
        ? { price: "desc" }
        : sort === "name"
          ? { name: "asc" }
          : { createdAt: "desc" };

  const currentPage = Math.max(1, page);
  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: productCardSelect,
    }),
  ]);

  return {
    products: products.map(toProductCard),
    total,
    page: currentPage,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    pageSize: PAGE_SIZE,
  };
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      reviews: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, avatarColor: true } } },
      },
    },
  });
}

export async function getRelatedProducts(categoryId: string, excludeId: string, limit = 4) {
  const products = await prisma.product.findMany({
    where: { categoryId, id: { not: excludeId } },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: productCardSelect,
  });
  return products.map(toProductCard);
}
