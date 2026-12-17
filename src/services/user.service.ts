import { prisma } from "@/lib/prisma";
import { serializeProductSummary } from "@/services/product.service";
import type { ProductSummaryDTO } from "@/types";
import { ApiHttpError } from "@/lib/api-response";

const summaryInclude = {
  category: { select: { id: true, name: true, slug: true } },
  listings: {
    where: { isActive: true, store: { isActive: true } },
    orderBy: { currentPrice: "asc" as const },
    include: {
      store: {
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          logoUrl: true,
          websiteUrl: true,
          accentColor: true,
        },
      },
    },
  },
};

export async function getUserWishlist(userId: string): Promise<
  Array<{
    id: string;
    addedAt: string;
    product: ProductSummaryDTO;
  }>
> {
  const rows = await prisma.wishlist.findMany({
    where: {
      userId,
      product: { isVisible: true },
    },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: summaryInclude,
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    addedAt: row.createdAt.toISOString(),
    product: serializeProductSummary(row.product),
  }));
}

export async function toggleWishlist(
  userId: string,
  productId: string
): Promise<{ wishlisted: boolean }> {
  const product = await prisma.product.findFirst({
    where: { id: productId, isVisible: true },
    select: { id: true },
  });
  if (!product) {
    throw new ApiHttpError("Product not found", 404, "NOT_FOUND");
  }

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    await prisma.wishlist.delete({ where: { id: existing.id } });
    return { wishlisted: false };
  }

  await prisma.wishlist.create({
    data: { userId, productId },
  });
  return { wishlisted: true };
}

export async function removeFromWishlist(userId: string, productId: string): Promise<void> {
  await prisma.wishlist.deleteMany({
    where: { userId, productId },
  });
}

export async function recordRecentlyViewed(userId: string, productId: string): Promise<void> {
  await prisma.recentlyViewed.upsert({
    where: { userId_productId: { userId, productId } },
    update: { viewedAt: new Date() },
    create: { userId, productId },
  });
}

export async function getUserRecentlyViewed(userId: string, limit = 12): Promise<
  Array<{
    id: string;
    viewedAt: string;
    product: ProductSummaryDTO;
  }>
> {
  const rows = await prisma.recentlyViewed.findMany({
    where: {
      userId,
      product: { isVisible: true },
    },
    orderBy: { viewedAt: "desc" },
    take: limit,
    include: {
      product: {
        include: summaryInclude,
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    viewedAt: row.viewedAt.toISOString(),
    product: serializeProductSummary(row.product),
  }));
}
