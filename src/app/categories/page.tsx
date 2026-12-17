import React from "react";
import { listCategories } from "@/services/category.service";
import { CategoryCard } from "@/components/catalog/CategoryCard";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await listCategories(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
          Browse by Vertical
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          All Shopping Categories
        </h1>
        <p className="mt-3 text-base text-[var(--text-muted)]">
          Dive into curated product categories spanning smartphones, laptops, cameras, earbuds,
          clothing, beauty, home appliances, and more — with multi-store price comparison built in.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}
