import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiHttpError } from "@/lib/api-response";
import { getIntegrationStatuses } from "@/lib/env";
import type { z } from "zod";
import type {
  categoryInputSchema,
  feedImportBatchSchema,
  listingInputSchema,
  productInputSchema,
  storeInputSchema,
} from "@/lib/validators";

type StoreInput = z.infer<typeof storeInputSchema>;
type CategoryInput = z.infer<typeof categoryInputSchema>;
type ProductInput = z.infer<typeof productInputSchema>;
type ListingInput = z.infer<typeof listingInputSchema>;
type FeedBatchInput = z.infer<typeof feedImportBatchSchema>;

export async function logAdminActivity(
  adminId: string,
  action: string,
  entityType: string,
  entityId: string,
  summary: string,
  details?: Prisma.InputJsonValue
) {
  return prisma.adminActivity.create({
    data: {
      adminId,
      action,
      entityType,
      entityId,
      summary,
      details,
    },
  });
}

export async function getAdminAnalytics() {
  const [
    totalUsers,
    totalStores,
    activeStores,
    totalCategories,
    totalProducts,
    visibleProducts,
    totalListings,
    totalWishlists,
    totalOutboundClicks,
    recentActivities,
    topProducts,
    clickStatsByStore,
  ] = await prisma.$transaction([
    prisma.user.count(),
    prisma.shoppingStore.count(),
    prisma.shoppingStore.count({ where: { isActive: true } }),
    prisma.category.count(),
    prisma.product.count(),
    prisma.product.count({ where: { isVisible: true } }),
    prisma.productStoreListing.count(),
    prisma.wishlist.count(),
    prisma.outboundClick.count(),
    prisma.adminActivity.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        admin: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.product.findMany({
      orderBy: { popularityScore: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        slug: true,
        brand: true,
        popularityScore: true,
        _count: { select: { wishlists: true, outboundClicks: true, listings: true } },
      },
    }),
    prisma.shoppingStore.findMany({
      orderBy: { outboundClicks: { _count: "desc" } },
      take: 6,
      select: {
        id: true,
        name: true,
        slug: true,
        accentColor: true,
        _count: { select: { outboundClicks: true, listings: true } },
      },
    }),
  ]);

  return {
    counts: {
      totalUsers,
      totalStores,
      activeStores,
      totalCategories,
      totalProducts,
      visibleProducts,
      totalListings,
      totalWishlists,
      totalOutboundClicks,
    },
    recentActivities: recentActivities.map((a) => ({
      id: a.id,
      action: a.action,
      entityType: a.entityType,
      entityId: a.entityId,
      summary: a.summary,
      createdAt: a.createdAt.toISOString(),
      admin: a.admin,
    })),
    topProducts: topProducts.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      brand: p.brand,
      popularityScore: p.popularityScore,
      wishlists: p._count.wishlists,
      clicks: p._count.outboundClicks,
      listings: p._count.listings,
    })),
    topStores: clickStatsByStore.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      accentColor: s.accentColor,
      clicks: s._count.outboundClicks,
      listings: s._count.listings,
    })),
    integrations: getIntegrationStatuses(),
  };
}

export async function createStore(adminId: string, data: StoreInput) {
  const store = await prisma.shoppingStore.create({ data });
  await logAdminActivity(adminId, "CREATE", "ShoppingStore", store.id, `Added store ${store.name}`);
  return store;
}

export async function updateStore(adminId: string, id: string, data: Partial<StoreInput>) {
  const store = await prisma.shoppingStore.update({
    where: { id },
    data,
  });
  await logAdminActivity(adminId, "UPDATE", "ShoppingStore", store.id, `Updated store ${store.name}`);
  return store;
}

export async function deleteStore(adminId: string, id: string) {
  const store = await prisma.shoppingStore.delete({ where: { id } });
  await logAdminActivity(adminId, "DELETE", "ShoppingStore", id, `Deleted store ${store.name}`);
  return store;
}

export async function createCategory(adminId: string, data: CategoryInput) {
  const category = await prisma.category.create({ data });
  await logAdminActivity(
    adminId,
    "CREATE",
    "Category",
    category.id,
    `Created category ${category.name}`
  );
  return category;
}

export async function updateCategory(adminId: string, id: string, data: Partial<CategoryInput>) {
  const category = await prisma.category.update({ where: { id }, data });
  await logAdminActivity(
    adminId,
    "UPDATE",
    "Category",
    category.id,
    `Updated category ${category.name}`
  );
  return category;
}

export async function deleteCategory(adminId: string, id: string) {
  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) {
    throw new ApiHttpError(
      `Cannot delete category while ${productCount} product(s) are assigned to it.`,
      409,
      "CATEGORY_IN_USE"
    );
  }
  const category = await prisma.category.delete({ where: { id } });
  await logAdminActivity(
    adminId,
    "DELETE",
    "Category",
    id,
    `Deleted category ${category.name}`
  );
  return category;
}

export async function createProduct(adminId: string, data: ProductInput) {
  const { additionalImages, ...productData } = data;
  const product = await prisma.$transaction(async (tx) => {
    const created = await tx.product.create({
      data: {
        ...productData,
        images: {
          create: [
            { url: productData.baseImageUrl, altText: productData.title, sortOrder: 0 },
            ...(additionalImages ?? []).map((img, idx) => ({
              url: img.url,
              altText: img.altText,
              sortOrder: idx + 1,
            })),
          ],
        },
      },
      include: { category: true, images: true },
    });
    return created;
  });

  await logAdminActivity(
    adminId,
    "CREATE",
    "Product",
    product.id,
    `Created product ${product.title}`
  );
  return product;
}

export async function updateProduct(adminId: string, id: string, data: Partial<ProductInput>) {
  const { additionalImages, ...productData } = data;
  const product = await prisma.$transaction(async (tx) => {
    const updated = await tx.product.update({
      where: { id },
      data: productData,
    });
    if (additionalImages) {
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productImage.createMany({
        data: [
          { productId: id, url: updated.baseImageUrl, altText: updated.title, sortOrder: 0 },
          ...additionalImages.map((img, idx) => ({
            productId: id,
            url: img.url,
            altText: img.altText,
            sortOrder: idx + 1,
          })),
        ],
      });
    }
    return updated;
  });

  await logAdminActivity(
    adminId,
    "UPDATE",
    "Product",
    product.id,
    `Updated product ${product.title}`
  );
  return product;
}

export async function deleteProduct(adminId: string, id: string) {
  const product = await prisma.product.delete({ where: { id } });
  await logAdminActivity(adminId, "DELETE", "Product", id, `Deleted product ${product.title}`);
  return product;
}

function computeDiscount(
  currentPrice: number,
  originalPrice?: number | null,
  explicitDiscount?: number | null
): number | null {
  if (explicitDiscount !== undefined && explicitDiscount !== null) {
    return explicitDiscount;
  }
  if (originalPrice && originalPrice > currentPrice) {
    return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
  }
  return null;
}

export async function upsertListing(adminId: string, data: ListingInput) {
  const discountPercent = computeDiscount(
    data.currentPrice,
    data.originalPrice,
    data.discountPercent
  );

  const listing = await prisma.$transaction(async (tx) => {
    const existing = await tx.productStoreListing.findUnique({
      where: { productId_storeId: { productId: data.productId, storeId: data.storeId } },
    });

    const saved = await tx.productStoreListing.upsert({
      where: { productId_storeId: { productId: data.productId, storeId: data.storeId } },
      update: {
        externalUrl: data.externalUrl,
        currentPrice: data.currentPrice,
        originalPrice: data.originalPrice ?? null,
        discountPercent,
        currency: data.currency,
        availability: data.availability,
        rating: data.rating ?? null,
        reviewCount: data.reviewCount ?? null,
        dataSource: data.dataSource,
        isActive: data.isActive,
        lastUpdated: new Date(),
      },
      create: {
        productId: data.productId,
        storeId: data.storeId,
        externalUrl: data.externalUrl,
        currentPrice: data.currentPrice,
        originalPrice: data.originalPrice ?? null,
        discountPercent,
        currency: data.currency,
        availability: data.availability,
        rating: data.rating ?? null,
        reviewCount: data.reviewCount ?? null,
        dataSource: data.dataSource,
        isActive: data.isActive,
        lastUpdated: new Date(),
      },
      include: { store: true, product: true },
    });

    const priceChanged =
      !existing || Number(existing.currentPrice) !== Number(data.currentPrice);
    if (priceChanged) {
      await tx.priceHistory.create({
        data: {
          listingId: saved.id,
          price: data.currentPrice,
          originalPrice: data.originalPrice ?? null,
          dataSource: data.dataSource,
        },
      });
    }

    return saved;
  });

  await logAdminActivity(
    adminId,
    "UPSERT",
    "ProductStoreListing",
    listing.id,
    `Updated ${listing.store.name} listing for ${listing.product.title} at ₹${Number(listing.currentPrice)}`
  );

  return listing;
}

export async function deleteListing(adminId: string, id: string) {
  const listing = await prisma.productStoreListing.delete({
    where: { id },
    include: { store: true, product: true },
  });
  await logAdminActivity(
    adminId,
    "DELETE",
    "ProductStoreListing",
    id,
    `Removed ${listing.store.name} listing from ${listing.product.title}`
  );
  return listing;
}

export async function importAuthorizedFeed(adminId: string, batch: FeedBatchInput) {
  const results = await prisma.$transaction(async (tx) => {
    let importedProducts = 0;
    let importedListings = 0;

    for (const item of batch.items) {
      const category = await tx.category.findUnique({ where: { slug: item.categorySlug } });
      if (!category) {
        throw new ApiHttpError(
          `Unknown categorySlug "${item.categorySlug}" for product "${item.title}"`,
          400,
          "INVALID_CATEGORY"
        );
      }
      const store = await tx.shoppingStore.findUnique({ where: { slug: item.storeSlug } });
      if (!store) {
        throw new ApiHttpError(
          `Unknown storeSlug "${item.storeSlug}" for product "${item.title}"`,
          400,
          "INVALID_STORE"
        );
      }

      const existingProduct = await tx.product.findUnique({ where: { slug: item.slug } });
      const product = existingProduct
        ? await tx.product.update({
            where: { id: existingProduct.id },
            data: {
              title: item.title,
              brand: item.brand,
              description: item.description,
              specifications: item.specifications,
              categoryId: category.id,
              baseImageUrl: item.baseImageUrl,
              isDemoData: item.isDemoData,
            },
          })
        : await tx.product.create({
            data: {
              title: item.title,
              slug: item.slug,
              brand: item.brand,
              description: item.description,
              specifications: item.specifications,
              categoryId: category.id,
              baseImageUrl: item.baseImageUrl,
              averageRating: item.rating ?? null,
              reviewCount: item.reviewCount ?? null,
              isDemoData: item.isDemoData,
              images: {
                create: [
                  { url: item.baseImageUrl, altText: item.title, sortOrder: 0 },
                ],
              },
            },
          });

      if (!existingProduct) importedProducts += 1;

      const discountPercent = computeDiscount(item.currentPrice, item.originalPrice, null);
      const listing = await tx.productStoreListing.upsert({
        where: { productId_storeId: { productId: product.id, storeId: store.id } },
        update: {
          externalUrl: item.externalUrl,
          currentPrice: item.currentPrice,
          originalPrice: item.originalPrice ?? null,
          discountPercent,
          availability: item.availability,
          rating: item.rating ?? null,
          reviewCount: item.reviewCount ?? null,
          dataSource: item.dataSource,
          lastUpdated: new Date(),
          isActive: true,
        },
        create: {
          productId: product.id,
          storeId: store.id,
          externalUrl: item.externalUrl,
          currentPrice: item.currentPrice,
          originalPrice: item.originalPrice ?? null,
          discountPercent,
          availability: item.availability,
          rating: item.rating ?? null,
          reviewCount: item.reviewCount ?? null,
          dataSource: item.dataSource,
          lastUpdated: new Date(),
          isActive: true,
        },
      });

      await tx.priceHistory.create({
        data: {
          listingId: listing.id,
          price: item.currentPrice,
          originalPrice: item.originalPrice ?? null,
          dataSource: item.dataSource,
        },
      });
      importedListings += 1;
    }

    return { importedProducts, importedListings, totalItems: batch.items.length };
  });

  await logAdminActivity(
    adminId,
    "IMPORT_FEED",
    "FeedBatch",
    batch.sourceName,
    `Imported ${results.totalItems} items from ${batch.sourceName}`,
    results
  );

  return results;
}
