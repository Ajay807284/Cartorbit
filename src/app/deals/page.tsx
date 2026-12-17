import React, { Suspense } from "react";
import { getAvailableBrands, queryProducts } from "@/services/product.service";
import { listCategories } from "@/services/category.service";
import { listStores } from "@/services/store.service";
import { ProductsExplorer } from "@/components/products/ProductsExplorer";
import { ProductCardSkeleton } from "@/components/ui/Skeletons";

export const dynamic = "force-dynamic";

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (key: string) => {
    const val = sp[key];
    return typeof val === "string" ? val : undefined;
  };

  const sortParam = str("sort");
  const sort =
    sortParam === "price_asc" ||
    sortParam === "price_desc" ||
    sortParam === "popular" ||
    sortParam === "newest" ||
    sortParam === "rating"
      ? sortParam
      : "popular";

  const page = Number(str("page") ?? "1") || 1;
  const minPrice = str("minPrice") ? Number(str("minPrice")) : undefined;
  const maxPrice = str("maxPrice") ? Number(str("maxPrice")) : undefined;
  const minRating = str("minRating") ? Number(str("minRating")) : undefined;

  const [productsRes, categories, stores, brands] = await Promise.all([
    queryProducts({
      q: str("q"),
      category: str("category"),
      brand: str("brand"),
      store: str("store"),
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      minRating: Number.isFinite(minRating) ? minRating : undefined,
      availability: str("availability"),
      hasDiscount: true,
      sort,
      page,
      limit: 12,
    }),
    listCategories(false),
    listStores({ sort: "alpha_asc" }),
    getAvailableBrands(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
          Curated Savings &amp; Demo Price Drops
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Top Multi-Store Deals
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Explore discounted listings across categories and compare verified or demo store prices
          side by side.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <ProductsExplorer
          initialProducts={productsRes.items}
          initialMeta={{
            page: productsRes.page,
            limit: productsRes.limit,
            total: productsRes.total,
            totalPages: productsRes.totalPages,
          }}
          categories={categories}
          stores={stores}
          brands={brands}
          basePath="/deals"
          defaultHasDiscount
        />
      </Suspense>
    </div>
  );
}
