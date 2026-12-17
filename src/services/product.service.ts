import { AvailabilityStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  AvailabilityType,
  ListingDTO,
  ProductDetailDTO,
  ProductSummaryDTO,
  SearchResultsDTO,
} from "@/types";
import { listStores } from "@/services/store.service";
import { listCategories } from "@/services/category.service";

const CATEGORY_SLUG_ALIASES: Record<string, string> = {
  mobiles: "smartphones",
  mobile: "smartphones",
  smartphone: "smartphones",
  phones: "smartphones",
  "home-kitchen": "home-appliances",
  "home-and-kitchen": "home-appliances",
  appliances: "home-appliances",
  fashion: "clothing",
  "mens-fashion": "clothing",
  "womens-fashion": "clothing",
  apparel: "clothing",
  electronics: "televisions",
  audio: "headphones",
  earphones: "earbuds",
  tv: "televisions",
  tvs: "televisions",
  watches: "smartwatches",
  camera: "cameras",
  tablet: "tablets",
  laptop: "laptops",
  headphone: "headphones",
  shoe: "footwear",
  shoes: "footwear",
};

function normalizeCategorySlug(value: string): string {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return CATEGORY_SLUG_ALIASES[normalized] ?? normalized;
}

export interface ProductQueryParams {
  q?: string;
  category?: string;
  brand?: string;
  store?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  availability?: string;
  featured?: boolean;
  trending?: boolean;
  hasDiscount?: boolean;
  sort?: "price_asc" | "price_desc" | "popular" | "newest" | "rating";
  page?: number;
  limit?: number;
  includeHidden?: boolean;
}

const productSummaryInclude = {
  category: {
    select: { id: true, name: true, slug: true },
  },
  listings: {
    where: {
      isActive: true,
      store: { isActive: true },
    },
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
} satisfies Prisma.ProductInclude;

type ProductWithSummaryRelations = Prisma.ProductGetPayload<{
  include: typeof productSummaryInclude;
}>;

export function serializeProductSummary(product: ProductWithSummaryRelations): ProductSummaryDTO {
  const listings = product.listings ?? [];
  const sortedByPrice = [...listings].sort(
    (a, b) => Number(a.currentPrice) - Number(b.currentPrice)
  );
  const bestListing = sortedByPrice[0] ?? null;

  let bestDiscount: number | null = null;
  let highestOriginal: number | null = null;

  for (const item of listings) {
    if (item.discountPercent !== null && item.discountPercent !== undefined) {
      bestDiscount = bestDiscount === null ? item.discountPercent : Math.max(bestDiscount, item.discountPercent);
    }
    if (item.originalPrice !== null && item.originalPrice !== undefined) {
      const orig = Number(item.originalPrice);
      highestOriginal = highestOriginal === null ? orig : Math.max(highestOriginal, orig);
    }
  }

  const inStockListing = listings.find((l) => l.availability === "IN_STOCK");
  const limitedListing = listings.find((l) => l.availability === "LIMITED_STOCK");
  const bestAvailability: AvailabilityType = inStockListing
    ? "IN_STOCK"
    : limitedListing
      ? "LIMITED_STOCK"
      : (bestListing?.availability ?? "UNKNOWN");

  return {
    id: product.id,
    title: product.title,
    slug: product.slug,
    brand: product.brand,
    description: product.description,
    baseImageUrl: product.baseImageUrl,
    category: product.category,
    popularityScore: product.popularityScore,
    averageRating: product.averageRating,
    reviewCount: product.reviewCount,
    isFeatured: product.isFeatured,
    isTrending: product.isTrending,
    isVisible: product.isVisible,
    isDemoData: product.isDemoData,
    createdAt: product.createdAt.toISOString(),
    lowestPrice: bestListing ? Number(bestListing.currentPrice) : null,
    highestOriginalPrice: highestOriginal,
    bestDiscountPercent: bestDiscount,
    primaryStore: bestListing
      ? {
          id: bestListing.store.id,
          name: bestListing.store.name,
          slug: bestListing.store.slug,
          logoUrl: bestListing.store.logoUrl,
          accentColor: bestListing.store.accentColor,
          externalUrl: bestListing.externalUrl,
          availability: bestListing.availability,
          dataSource: bestListing.dataSource,
        }
      : null,
    storeCount: listings.length,
    bestAvailability,
  };
}

export async function queryProducts(params: ProductQueryParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? 12));

  const where: Prisma.ProductWhereInput = {};

  if (!params.includeHidden) {
    where.isVisible = true;
  }

  if (params.featured !== undefined) {
    where.isFeatured = params.featured;
  }

  if (params.trending !== undefined) {
    where.isTrending = params.trending;
  }

  if (params.category && params.category !== "all") {
    const rawCategory = params.category.trim();
    const normalizedSlug = normalizeCategorySlug(rawCategory);
    where.category = {
      is: {
        isActive: true,
        OR: [
          { id: rawCategory },
          { slug: rawCategory.toLowerCase() },
          { slug: normalizedSlug },
          { name: { equals: rawCategory, mode: "insensitive" } },
        ],
      },
    };
  }

  if (params.brand && params.brand !== "all") {
    where.brand = { equals: params.brand, mode: "insensitive" };
  }

  if (params.minRating !== undefined && params.minRating > 0) {
    where.averageRating = { gte: params.minRating };
  }

  if (params.q && params.q.trim()) {
    const q = params.q.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { brand: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  const listingSome: Prisma.ProductStoreListingWhereInput = {
    isActive: true,
    store: { isActive: true },
  };

  let hasListingFilter = false;

  if (params.store && params.store !== "all") {
    listingSome.store = { slug: params.store, isActive: true };
    hasListingFilter = true;
  }

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    listingSome.currentPrice = {};
    if (params.minPrice !== undefined) {
      listingSome.currentPrice.gte = params.minPrice;
    }
    if (params.maxPrice !== undefined) {
      listingSome.currentPrice.lte = params.maxPrice;
    }
    hasListingFilter = true;
  }

  if (
    params.availability &&
    ["IN_STOCK", "LIMITED_STOCK", "OUT_OF_STOCK", "PREORDER", "UNKNOWN"].includes(
      params.availability
    )
  ) {
    listingSome.availability = params.availability as AvailabilityStatus;
    hasListingFilter = true;
  }

  if (params.hasDiscount) {
    listingSome.discountPercent = { gt: 0 };
    hasListingFilter = true;
  }

  if (hasListingFilter) {
    where.listings = { some: listingSome };
  }

  // Price sorting requires sorting by lowest active listing price
  if (params.sort === "price_asc" || params.sort === "price_desc") {
    const allMatched = await prisma.product.findMany({
      where,
      include: productSummaryInclude,
    });
    const serialized = allMatched.map(serializeProductSummary);
    serialized.sort((a, b) => {
      const priceA = a.lowestPrice ?? Number.MAX_SAFE_INTEGER;
      const priceB = b.lowestPrice ?? Number.MAX_SAFE_INTEGER;
      return params.sort === "price_asc" ? priceA - priceB : priceB - priceA;
    });

    const total = serialized.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    return {
      items: serialized.slice(offset, offset + limit),
      total,
      page,
      limit,
      totalPages,
    };
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
    { popularityScore: "desc" },
    { createdAt: "desc" },
  ];

  if (params.sort === "newest") {
    orderBy = [{ createdAt: "desc" }];
  } else if (params.sort === "rating") {
    orderBy = [{ averageRating: { sort: "desc", nulls: "last" } }, { popularityScore: "desc" }];
  }

  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: productSummaryInclude,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    items: rows.map(serializeProductSummary),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductBySlug(
  slug: string,
  userId?: string | null
): Promise<ProductDetailDTO | null> {
  const product = await prisma.product.findFirst({
    where: { slug, isVisible: true },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
      images: {
        orderBy: { sortOrder: "asc" },
      },
      listings: {
        where: { isActive: true, store: { isActive: true } },
        orderBy: { currentPrice: "asc" },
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
          priceHistory: {
            orderBy: { recordedAt: "asc" },
            take: 14,
          },
        },
      },
    },
  });

  if (!product) return null;

  const [relatedRows, wishlistEntry] = await Promise.all([
    prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isVisible: true,
      },
      include: productSummaryInclude,
      orderBy: { popularityScore: "desc" },
      take: 4,
    }),
    userId
      ? prisma.wishlist.findUnique({
          where: { userId_productId: { userId, productId: product.id } },
        })
      : Promise.resolve(null),
  ]);

  const summary = serializeProductSummary(product);
  const specsRaw =
    product.specifications &&
    typeof product.specifications === "object" &&
    !Array.isArray(product.specifications)
      ? (product.specifications as Record<string, unknown>)
      : {};
  const specifications: Record<string, string> = {};
  for (const [key, val] of Object.entries(specsRaw)) {
    specifications[key] = String(val);
  }

  const listings: ListingDTO[] = product.listings.map((l) => ({
    id: l.id,
    productId: l.productId,
    storeId: l.storeId,
    store: l.store,
    externalUrl: l.externalUrl,
    currentPrice: Number(l.currentPrice),
    originalPrice: l.originalPrice !== null ? Number(l.originalPrice) : null,
    discountPercent: l.discountPercent,
    currency: l.currency,
    availability: l.availability,
    rating: l.rating,
    reviewCount: l.reviewCount,
    dataSource: l.dataSource,
    lastUpdated: l.lastUpdated.toISOString(),
    isActive: l.isActive,
    priceHistory: l.priceHistory.map((h) => ({
      id: h.id,
      price: Number(h.price),
      originalPrice: h.originalPrice !== null ? Number(h.originalPrice) : null,
      dataSource: h.dataSource,
      recordedAt: h.recordedAt.toISOString(),
    })),
  }));

  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            id: `base-${product.id}`,
            url: product.baseImageUrl,
            altText: product.title,
            sortOrder: 0,
          },
        ];

  return {
    ...summary,
    specifications,
    images: images.map((img) => ({
      id: img.id,
      url: img.url,
      altText: img.altText,
      sortOrder: img.sortOrder,
    })),
    listings,
    relatedProducts: relatedRows.map(serializeProductSummary),
    isWishlisted: Boolean(wishlistEntry),
  };
}

export async function getAvailableBrands(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    where: { isVisible: true },
    select: { brand: true },
    distinct: ["brand"],
    orderBy: { brand: "asc" },
  });
  return rows.map((r) => r.brand);
}

export async function getHomepageCollections() {
  const [
    featuredStores,
    popularStores,
    categories,
    trendingResult,
    offersPool,
    electronicsResult,
    fashionResult,
    newestResult,
  ] = await Promise.all([
    listStores({ featured: true, sort: "order" }),
    listStores({ sort: "order" }),
    listCategories(false),
    queryProducts({ trending: true, sort: "popular", limit: 4 }),
    queryProducts({ hasDiscount: true, sort: "popular", limit: 16 }),
    prisma.product.findMany({
      where: {
        isVisible: true,
        category: {
          slug: {
            in: [
              "smartphones",
              "laptops",
              "headphones",
              "earbuds",
              "cameras",
              "smartwatches",
              "tablets",
              "televisions",
            ],
          },
        },
      },
      include: productSummaryInclude,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    prisma.product.findMany({
      where: {
        isVisible: true,
        category: { slug: { in: ["clothing", "footwear", "beauty"] } },
      },
      include: productSummaryInclude,
      orderBy: { popularityScore: "desc" },
      take: 4,
    }),
    queryProducts({ sort: "newest", limit: 4 }),
  ]);

  const bestOffers = [...offersPool.items]
    .sort((a, b) => (b.bestDiscountPercent ?? 0) - (a.bestDiscountPercent ?? 0))
    .slice(0, 4);

  return {
    featuredStores: featuredStores.slice(0, 8),
    popularStores: popularStores.slice(0, 14),
    categories: categories.slice(0, 14),
    trendingProducts: trendingResult.items,
    bestOffers,
    featuredElectronics: electronicsResult.map(serializeProductSummary),
    fashionCollections: fashionResult.map(serializeProductSummary),
    recentlyAdded: newestResult.items,
  };
}

export async function globalSearch(query: string): Promise<SearchResultsDTO> {
  const q = query.trim();
  if (!q) {
    return {
      query: "",
      products: [],
      stores: [],
      categories: [],
      brands: [],
    };
  }

  const [productsResult, stores, allCategories, brandRows] = await Promise.all([
    queryProducts({ q, limit: 8, sort: "popular" }),
    listStores({ q }),
    listCategories(false),
    prisma.product.findMany({
      where: {
        isVisible: true,
        brand: { contains: q, mode: "insensitive" },
      },
      select: { brand: true },
      distinct: ["brand"],
      take: 6,
    }),
  ]);

  const qLower = q.toLowerCase();
  const categories = allCategories.filter(
    (c) =>
      c.name.toLowerCase().includes(qLower) ||
      c.description.toLowerCase().includes(qLower)
  );

  return {
    query: q,
    products: productsResult.items,
    stores: stores.slice(0, 6),
    categories: categories.slice(0, 6),
    brands: brandRows.map((b) => b.brand),
  };
}
