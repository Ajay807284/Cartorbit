"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Heart, Layers, Star } from "lucide-react";
import type { ProductSummaryDTO } from "@/types";
import { formatAvailabilityLabel, formatPrice } from "@/lib/format";
import { TiltCard } from "@/components/ui/TiltCard";
import { DemoDataBadge } from "@/components/ui/DemoDataBadge";
import { useAuth } from "@/components/providers/AuthProvider";

export function ProductCard({ product }: { product: ProductSummaryDTO }) {
  const { wishlistIds, toggleWishlist } = useAuth();
  const wishlisted = wishlistIds.has(product.id);

  return (
    <TiltCard maxTilt={4} className="h-full">
      <article className="glass-panel group relative flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-[#6C3BCE]/50 hover:shadow-xl">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#F0E9FF] to-[#FFF2B8] dark:from-[#221147] dark:to-[#32166D]">
          <Link href={`/products/${product.slug}`} className="block h-full w-full">
            <Image
              src={product.baseImageUrl}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>

          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.bestDiscountPercent !== null && product.bestDiscountPercent > 0 && (
              <span className="rounded-full bg-[#FFD84D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#24163B] shadow">
                {product.bestDiscountPercent}% OFF
              </span>
            )}
            <DemoDataBadge source={product.primaryStore?.dataSource ?? "DEMO"} compact />
          </div>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
              wishlisted
                ? "border-[#6C3BCE]/50 bg-[#6C3BCE] text-[#FFD84D]"
                : "border-white/60 bg-white/75 text-[#32166D] hover:border-[#6C3BCE] hover:text-[#6C3BCE] dark:border-[#FFD84D]/30 dark:bg-[#221147]/80 dark:text-[#FFF9EB]"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
          </button>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-bold uppercase tracking-wider text-[#6C3BCE] dark:text-[#FFD84D]">
              {product.brand}
            </span>
            <span className="truncate">{product.category.name}</span>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-[var(--text-primary)] transition group-hover:text-[#6C3BCE] dark:group-hover:text-[#FFD84D]"
          >
            {product.title}
          </Link>

          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
            {product.averageRating !== null && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-400">
                <Star className="h-3 w-3 fill-current" />
                {product.averageRating.toFixed(1)}
                {product.reviewCount ? (
                  <span className="text-[10px] opacity-80">
                    ({product.reviewCount.toLocaleString("en-IN")})
                  </span>
                ) : null}
              </span>
            )}
            <span
              className={`rounded-lg px-2 py-0.5 text-[11px] font-medium ${
                product.bestAvailability === "IN_STOCK"
                  ? "bg-emerald-500/15 text-emerald-400"
                  : product.bestAvailability === "LIMITED_STOCK"
                    ? "bg-amber-500/15 text-amber-400"
                    : "bg-slate-500/15 text-[var(--text-muted)]"
              }`}
            >
              {formatAvailabilityLabel(product.bestAvailability)}
            </span>
          </div>

          <div className="mt-auto pt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-[var(--text-primary)]">
                {formatPrice(product.lowestPrice)}
              </span>
              {product.highestOriginalPrice &&
                product.lowestPrice &&
                product.highestOriginalPrice > product.lowestPrice && (
                  <span className="text-xs text-[var(--text-muted)] line-through">
                    {formatPrice(product.highestOriginalPrice)}
                  </span>
                )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--glass-border)] pt-3">
              {product.primaryStore ? (
                <div className="flex min-w-0 items-center gap-1.5">
                  <Image
                    src={product.primaryStore.logoUrl}
                    alt={product.primaryStore.name}
                    width={20}
                    height={20}
                    className="rounded-md shrink-0"
                  />
                  <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
                    {product.primaryStore.name}
                  </span>
                  {product.storeCount > 1 && (
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-[#6C3BCE]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#6C3BCE] dark:bg-[#FFD84D]/15 dark:text-[#FFD84D]">
                      <Layers className="h-2.5 w-2.5" />+{product.storeCount - 1}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-xs text-[var(--text-muted)]">No store listings</span>
              )}

              <Link
                href={`/products/${product.slug}`}
                className="btn-primary-yellow inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold"
              >
                <span>View Product</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
