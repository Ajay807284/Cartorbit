import React from "react";
import { listStores } from "@/services/store.service";
import { StoresExplorer } from "@/components/stores/StoresExplorer";

export const dynamic = "force-dynamic";

export default async function StoresPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const stores = await listStores({ sort: "order" });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
          Store Universe
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Shopping Platforms
        </h1>
        <p className="mt-3 text-base text-[var(--text-muted)]">
          Explore India&apos;s top general, fashion, electronics, and beauty destinations. Browse
          tracked listings on CARTORBIT or jump directly to the official platform to purchase.
        </p>
      </div>

      <StoresExplorer
        initialStores={stores}
        initialCategory={sp.category ? sp.category.toUpperCase() : "ALL"}
      />
    </div>
  );
}
