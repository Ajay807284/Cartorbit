"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  PackageSearch,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { CategoryDTO, ProductSummaryDTO, StoreDTO } from "@/types";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeletons";

interface ProductsExplorerProps {
  initialProducts: ProductSummaryDTO[];
  initialMeta: { page: number; limit: number; total: number; totalPages: number };
  categories: CategoryDTO[];
  stores: StoreDTO[];
  brands: string[];
  basePath?: string;
  defaultHasDiscount?: boolean;
}

const LEGACY_CATEGORY_ALIASES: Record<string, string> = {
  mobiles: "smartphones",
  "home-kitchen": "home-appliances",
  fashion: "clothing",
  "mens-fashion": "clothing",
  "womens-fashion": "clothing",
  electronics: "televisions",
};

function resolveCategorySlug(raw: string | null, categories: CategoryDTO[]): string {
  if (!raw || raw === "all") return "all";
  const trimmed = raw.trim();
  const normalized = trimmed
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const alias = LEGACY_CATEGORY_ALIASES[normalized] ?? normalized;
  const matched = categories.find(
    (c) =>
      c.slug === trimmed.toLowerCase() ||
      c.slug === alias ||
      c.id === trimmed ||
      c.name.toLowerCase() === trimmed.toLowerCase()
  );
  return matched ? matched.slug : alias;
}

export function ProductsExplorer({
  initialProducts,
  initialMeta,
  categories,
  stores,
  brands,
  basePath = "/products",
  defaultHasDiscount = false,
}: ProductsExplorerProps) {
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<ProductSummaryDTO[]>(initialProducts);
  const [meta, setMeta] = useState(initialMeta);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(() =>
    resolveCategorySlug(searchParams.get("category"), categories)
  );
  const [brand, setBrand] = useState(searchParams.get("brand") ?? "all");
  const [store, setStore] = useState(searchParams.get("store") ?? "all");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [minRating, setMinRating] = useState(searchParams.get("minRating") ?? "");
  const [availability, setAvailability] = useState(searchParams.get("availability") ?? "all");
  const [hasDiscount, setHasDiscount] = useState(
    defaultHasDiscount || searchParams.get("hasDiscount") === "true"
  );
  const [sort, setSort] = useState(searchParams.get("sort") ?? "popular");
  const [page, setPage] = useState(Number(searchParams.get("page") ?? "1") || 1);

  const currentUrlParams = useMemo(() => searchParams.toString(), [searchParams]);
  const lastFetchedParamsRef = useRef<string>(currentUrlParams);
  const abortRef = useRef<AbortController | null>(null);

  const runFetchWithParams = useCallback(
    async (
      overrides: Partial<{
        q: string;
        category: string;
        brand: string;
        store: string;
        minPrice: string;
        maxPrice: string;
        minRating: string;
        availability: string;
        hasDiscount: boolean;
        sort: string;
        page: number;
      }> = {},
      historyMode: "push" | "replace" | "none" = "push"
    ) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const nextQ = overrides.q !== undefined ? overrides.q : q;
      const nextCategory = overrides.category !== undefined ? overrides.category : category;
      const nextBrand = overrides.brand !== undefined ? overrides.brand : brand;
      const nextStore = overrides.store !== undefined ? overrides.store : store;
      const nextMinPrice = overrides.minPrice !== undefined ? overrides.minPrice : minPrice;
      const nextMaxPrice = overrides.maxPrice !== undefined ? overrides.maxPrice : maxPrice;
      const nextMinRating = overrides.minRating !== undefined ? overrides.minRating : minRating;
      const nextAvailability =
        overrides.availability !== undefined ? overrides.availability : availability;
      const nextHasDiscount =
        overrides.hasDiscount !== undefined ? overrides.hasDiscount : hasDiscount;
      const nextSort = overrides.sort !== undefined ? overrides.sort : sort;
      const nextPage = overrides.page !== undefined ? overrides.page : page;

      const sp = new URLSearchParams();
      if (nextQ.trim()) sp.set("q", nextQ.trim());
      if (nextCategory && nextCategory !== "all") sp.set("category", nextCategory);
      if (nextBrand && nextBrand !== "all") sp.set("brand", nextBrand);
      if (nextStore && nextStore !== "all") sp.set("store", nextStore);
      if (nextMinPrice) sp.set("minPrice", nextMinPrice);
      if (nextMaxPrice) sp.set("maxPrice", nextMaxPrice);
      if (nextMinRating) sp.set("minRating", nextMinRating);
      if (nextAvailability && nextAvailability !== "all") sp.set("availability", nextAvailability);
      if (nextHasDiscount) sp.set("hasDiscount", "true");
      if (nextSort) sp.set("sort", nextSort);
      sp.set("page", String(nextPage));
      sp.set("limit", "12");

      const qs = sp.toString();
      const targetUrl = qs ? `${basePath}?${qs}` : basePath;
      lastFetchedParamsRef.current = qs;

      if (historyMode === "push") {
        window.history.pushState(null, "", targetUrl);
      } else if (historyMode === "replace") {
        window.history.replaceState(null, "", targetUrl);
      }

      setLoading(true);
      try {
        const res = await fetch(`/api/products?${qs}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.success) {
          setProducts(json.data.products ?? []);
          if (json.meta) setMeta(json.meta);
        }
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
          setProducts([]);
        }
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
        }
      }
    },
    [
      q,
      category,
      brand,
      store,
      minPrice,
      maxPrice,
      minRating,
      availability,
      hasDiscount,
      sort,
      page,
      basePath,
    ]
  );

  const syncFromQueryString = useCallback(
    (qs: string) => {
      const sp = new URLSearchParams(qs);
      const nextQ = sp.get("q") ?? "";
      const nextCategory = resolveCategorySlug(sp.get("category"), categories);
      const nextBrand = sp.get("brand") ?? "all";
      const nextStore = sp.get("store") ?? "all";
      const nextMinPrice = sp.get("minPrice") ?? "";
      const nextMaxPrice = sp.get("maxPrice") ?? "";
      const nextMinRating = sp.get("minRating") ?? "";
      const nextAvailability = sp.get("availability") ?? "all";
      const nextHasDiscount = defaultHasDiscount || sp.get("hasDiscount") === "true";
      const nextSort = sp.get("sort") ?? "popular";
      const nextPage = Number(sp.get("page") ?? "1") || 1;

      setQ(nextQ);
      setCategory(nextCategory);
      setBrand(nextBrand);
      setStore(nextStore);
      setMinPrice(nextMinPrice);
      setMaxPrice(nextMaxPrice);
      setMinRating(nextMinRating);
      setAvailability(nextAvailability);
      setHasDiscount(nextHasDiscount);
      setSort(nextSort);
      setPage(nextPage);

      runFetchWithParams(
        {
          q: nextQ,
          category: nextCategory,
          brand: nextBrand,
          store: nextStore,
          minPrice: nextMinPrice,
          maxPrice: nextMaxPrice,
          minRating: nextMinRating,
          availability: nextAvailability,
          hasDiscount: nextHasDiscount,
          sort: nextSort,
          page: nextPage,
        },
        "none"
      );
    },
    [categories, defaultHasDiscount, runFetchWithParams]
  );

  // Sync when Next.js searchParams change (e.g. clicking a CategoryCard or Header link)
  useEffect(() => {
    if (currentUrlParams !== lastFetchedParamsRef.current) {
      syncFromQueryString(currentUrlParams);
    }
  }, [currentUrlParams, syncFromQueryString]);

  // Support browser Back & Forward navigation after pushState filter updates
  useEffect(() => {
    const onPopState = () => {
      syncFromQueryString(window.location.search.replace(/^\?/, ""));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [syncFromQueryString]);

  const applyFilters = (e?: React.FormEvent) => {
    e?.preventDefault();
    setPage(1);
    runFetchWithParams({ page: 1 }, "push");
    setMobileFiltersOpen(false);
  };

  const resetFilters = () => {
    setQ("");
    setCategory("all");
    setBrand("all");
    setStore("all");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setAvailability("all");
    setHasDiscount(defaultHasDiscount);
    setSort("popular");
    setPage(1);
    runFetchWithParams(
      {
        q: "",
        category: "all",
        brand: "all",
        store: "all",
        minPrice: "",
        maxPrice: "",
        minRating: "",
        availability: "all",
        hasDiscount: defaultHasDiscount,
        sort: "popular",
        page: 1,
      },
      "push"
    );
  };

  const filterForm = (
    <form onSubmit={applyFilters} className="space-y-5">
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Keyword
        </label>
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, brand..."
          className="glass-panel-strong mt-1.5 h-10 w-full rounded-xl px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
        />
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => {
            const nextCat = e.target.value;
            setCategory(nextCat);
            setPage(1);
            runFetchWithParams({ category: nextCat, page: 1 }, "push");
          }}
          className="glass-panel-strong mt-1.5 h-10 w-full rounded-xl px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Shopping Platform
        </label>
        <select
          value={store}
          onChange={(e) => {
            const nextStore = e.target.value;
            setStore(nextStore);
            setPage(1);
            runFetchWithParams({ store: nextStore, page: 1 }, "push");
          }}
          className="glass-panel-strong mt-1.5 h-10 w-full rounded-xl px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:outline-none"
        >
          <option value="all">All Stores</option>
          {stores.map((s) => (
            <option key={s.id} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Brand
        </label>
        <select
          value={brand}
          onChange={(e) => {
            const nextBrand = e.target.value;
            setBrand(nextBrand);
            setPage(1);
            runFetchWithParams({ brand: nextBrand, page: 1 }, "push");
          }}
          className="glass-panel-strong mt-1.5 h-10 w-full rounded-xl px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:outline-none"
        >
          <option value="all">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Price Range (₹)
        </label>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ₹"
            className="glass-panel h-10 w-full rounded-xl px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-blue-400 focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ₹"
            className="glass-panel h-10 w-full rounded-xl px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-blue-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Minimum Rating
        </label>
        <select
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          className="glass-panel-strong mt-1.5 h-10 w-full rounded-xl px-3 text-sm text-[var(--text-primary)] focus:border-blue-400 focus:outline-none"
        >
          <option value="">Any Rating</option>
          <option value="4.5">4.5★ &amp; above</option>
          <option value="4">4.0★ &amp; above</option>
          <option value="3.5">3.5★ &amp; above</option>
        </select>
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Availability
        </label>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="glass-panel-strong mt-1.5 h-10 w-full rounded-xl px-3 text-sm text-[var(--text-primary)] focus:border-blue-400 focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="LIMITED_STOCK">Limited Stock</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
        </select>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--text-secondary)]">
        <input
          type="checkbox"
          checked={hasDiscount}
          onChange={(e) => setHasDiscount(e.target.checked)}
          className="h-4 w-4 rounded border-[#6C3BCE]/40 accent-[#6C3BCE]"
        />
        <span>Discounted deals only</span>
      </label>

      <div className="grid grid-cols-2 gap-2 pt-2">
        <button
          type="submit"
          className="btn-primary-yellow rounded-xl py-2.5 text-xs font-bold"
        >
          Apply Filters
        </button>
        <button
          type="button"
          onClick={resetFilters}
          className="glass-panel inline-flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>
    </form>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Desktop Filter Sidebar */}
      <aside className="hidden lg:col-span-3 lg:block">
        <div className="glass-panel sticky top-24 rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2 border-b border-[var(--glass-border)] pb-3">
            <SlidersHorizontal className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Filter Catalog</h2>
          </div>
          {filterForm}
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9">
        <div className="glass-panel mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="glass-panel inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] lg:hidden"
            >
              <Filter className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
              Filters
            </button>
            <p className="text-sm text-[var(--text-muted)]">
              <span className="font-bold text-[var(--text-primary)]">{meta.total}</span> product
              {meta.total === 1 ? "" : "s"} found
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-medium text-[var(--text-muted)]">
              Sort by:
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => {
                const nextSort = e.target.value;
                setSort(nextSort);
                setPage(1);
                runFetchWithParams({ sort: nextSort, page: 1 }, "push");
              }}
              className="glass-panel-strong h-9 rounded-xl px-3 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--accent-purple)] focus:outline-none"
            >
              <option value="popular">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="glass-panel rounded-3xl py-16 text-center">
            <PackageSearch className="mx-auto h-11 w-11 text-[var(--text-muted)]" />
            <h3 className="mt-3 text-lg font-bold text-[var(--text-primary)]">
              No products matched your filters
            </h3>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Try broadening your price range or clearing category and store filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-primary-yellow mt-5 rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {meta.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    const prev = Math.max(1, page - 1);
                    setPage(prev);
                    runFetchWithParams({ page: prev }, "push");
                  }}
                  className="glass-panel inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => {
                    const next = Math.min(meta.totalPages, page + 1);
                    setPage(next);
                    runFetchWithParams({ page: next }, "push");
                  }}
                  className="glass-panel inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="glass-panel-strong h-full w-full max-w-xs overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--glass-border)] pb-3">
              <span className="text-sm font-bold text-[var(--text-primary)]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1 text-[var(--text-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterForm}
          </div>
        </div>
      )}
    </div>
  );
}
