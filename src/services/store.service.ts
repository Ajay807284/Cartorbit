import { Prisma, StoreCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { StoreDTO } from "@/types";

export interface StoreFilterParams {
  q?: string;
  category?: string;
  featured?: boolean;
  sort?: "alpha_asc" | "alpha_desc" | "featured" | "order";
  includeInactive?: boolean;
}

export function serializeStore(
  store: Prisma.ShoppingStoreGetPayload<{
    include: { _count: { select: { listings: true } } };
  }>
): StoreDTO {
  return {
    id: store.id,
    name: store.name,
    slug: store.slug,
    category: store.category,
    description: store.description,
    logoUrl: store.logoUrl,
    websiteUrl: store.websiteUrl,
    accentColor: store.accentColor,
    affiliateSupported: store.affiliateSupported,
    isFeatured: store.isFeatured,
    isActive: store.isActive,
    sortOrder: store.sortOrder,
    listingCount: store._count?.listings ?? 0,
  };
}

export async function listStores(params: StoreFilterParams = {}): Promise<StoreDTO[]> {
  const where: Prisma.ShoppingStoreWhereInput = {};

  if (!params.includeInactive) {
    where.isActive = true;
  }

  if (params.featured !== undefined) {
    where.isFeatured = params.featured;
  }

  if (
    params.category &&
    ["GENERAL", "FASHION", "ELECTRONICS", "BEAUTY", "SPECIALTY"].includes(params.category)
  ) {
    where.category = params.category as StoreCategory;
  }

  if (params.q && params.q.trim()) {
    const q = params.q.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  let orderBy: Prisma.ShoppingStoreOrderByWithRelationInput[] = [
    { isFeatured: "desc" },
    { sortOrder: "asc" },
    { name: "asc" },
  ];

  if (params.sort === "alpha_asc") {
    orderBy = [{ name: "asc" }];
  } else if (params.sort === "alpha_desc") {
    orderBy = [{ name: "desc" }];
  } else if (params.sort === "order") {
    orderBy = [{ sortOrder: "asc" }, { name: "asc" }];
  }

  const stores = await prisma.shoppingStore.findMany({
    where,
    orderBy,
    include: {
      _count: {
        select: {
          listings: { where: { isActive: true } },
        },
      },
    },
  });

  return stores.map(serializeStore);
}

export async function getStoreBySlug(slug: string): Promise<StoreDTO | null> {
  const store = await prisma.shoppingStore.findUnique({
    where: { slug },
    include: {
      _count: {
        select: { listings: { where: { isActive: true } } },
      },
    },
  });
  return store ? serializeStore(store) : null;
}
