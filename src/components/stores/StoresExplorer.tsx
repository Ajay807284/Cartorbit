"use client";

import React, { useMemo, useState } from "react";
import { ArrowDownAZ, ArrowUpZA, Search, Sparkles, Store, X } from "lucide-react";
import type { StoreDTO } from "@/types";
import { StoreCard } from "@/components/catalog/StoreCard";

const categoryFilters = [
  { value: "ALL", label: "All Categories" },
  { value: "GENERAL", label: "General Shopping" },
  { value: "FASHION", label: "Fashion & Lifestyle" },
  { value: "ELECTRONICS", label: "Electronics" },
  { value: "BEAUTY", label: "Beauty & Personal Care" },
  { value: "SPECIALTY", label: "Specialty" },
];

export function StoresExplorer({
  initialStores,
  initialCategory = "ALL",
}: {
  initialStores: StoreDTO[];
  initialCategory?: string;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<"featured" | "alpha_asc" | "alpha_desc">("featured");

  const featuredStores = useMemo(
    () => initialStores.filter((s) => s.isFeatured),
    [initialStores]
  );

  const filteredStores = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialStores.filter((store) => {
      const matchesCat = category === "ALL" || store.category === category;
      const matchesSearch =
        !q ||
        store.name.toLowerCase().includes(q) ||
        store.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (sort === "alpha_asc") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === "alpha_desc") {
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    return [...list].sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return a.sortOrder - b.sortOrder;
    });
  }, [initialStores, search, category, sort]);

  return (
    <div className="space-y-12">
      {/* Featured Spotlight */}
      {featuredStores.length > 0 && category === "ALL" && !search.trim() && (
        <section>
          <div className="mb-5 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-400" />
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Featured Destinations
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredStores.slice(0, 4).map((store) => (
              <StoreCard key={`feat-${store.id}`} store={store} />
            ))}
          </div>
        </section>
      )}

      {/* Filter & Search Toolbar */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stores by name or specialty..."
              className="glass-panel-strong h-11 w-full rounded-xl pl-10 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear store search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categoryFilters.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  category === cat.value
                    ? "btn-primary-purple"
                    : "glass-panel text-[var(--text-secondary)] hover:border-[#6C3BCE]/45"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSort((prev) =>
                  prev === "alpha_asc" ? "alpha_desc" : prev === "alpha_desc" ? "featured" : "alpha_asc"
                )
              }
              className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#6C3BCE]/45"
            >
              {sort === "alpha_desc" ? (
                <ArrowUpZA className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
              ) : (
                <ArrowDownAZ className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
              )}
              <span>
                {sort === "alpha_asc"
                  ? "A → Z"
                  : sort === "alpha_desc"
                    ? "Z → A"
                    : "Featured Order"}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Store Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-[var(--text-muted)]">
            Showing <span className="font-bold text-[var(--text-primary)]">{filteredStores.length}</span>{" "}
            shopping platform{filteredStores.length === 1 ? "" : "s"}
          </p>
        </div>

        {filteredStores.length === 0 ? (
          <div className="glass-panel rounded-3xl py-16 text-center">
            <Store className="mx-auto h-10 w-10 text-[var(--text-muted)]" />
            <h3 className="mt-3 text-lg font-bold text-[var(--text-primary)]">
              No matching shopping platforms
            </h3>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Try clearing your search or switching store category filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("ALL");
              }}
              className="btn-primary-yellow mt-4 rounded-xl px-4 py-2 text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredStores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
