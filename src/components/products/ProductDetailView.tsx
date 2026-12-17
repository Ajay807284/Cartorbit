"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Heart,
  Layers,
  ShieldAlert,
  Star,
  TrendingDown,
} from "lucide-react";
import type { ProductDetailDTO } from "@/types";
import {
  formatAvailabilityLabel,
  formatPrice,
  formatRelativeDate,
} from "@/lib/format";
import { DemoDataBadge } from "@/components/ui/DemoDataBadge";
import { OutboundStoreButton } from "@/components/ui/OutboundStoreButton";
import { ProductCard } from "@/components/catalog/ProductCard";
import { useAuth } from "@/components/providers/AuthProvider";

export function ProductDetailView({ product }: { product: ProductDetailDTO }) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const { wishlistIds, toggleWishlist } = useAuth();
  const wishlisted = wishlistIds.has(product.id) || Boolean(product.isWishlisted);

  const activeImage = product.images[selectedImageIdx] ?? product.images[0];
  const bestListing = product.listings[0] ?? null;

  const minPrice =
    product.listings.length > 0
      ? Math.min(...product.listings.map((l) => l.currentPrice))
      : null;
  const maxPrice =
    product.listings.length > 0
      ? Math.max(...product.listings.map((l) => l.currentPrice))
      : null;
  const potentialSavings =
    minPrice !== null && maxPrice !== null && maxPrice > minPrice ? maxPrice - minPrice : 0;

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/products"
          className="glass-panel inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>

        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <Link href={`/products?category=${product.category.slug}`} className="hover:text-blue-400">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[var(--text-primary)]">{product.brand}</span>
        </div>
      </div>

      {/* Main Product Showcase */}
      <section className="grid gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="glass-panel relative aspect-[4/3] w-full overflow-hidden rounded-3xl">
            <Image
              src={activeImage?.url ?? product.baseImageUrl}
              alt={activeImage?.altText ?? product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute right-4 top-4 flex flex-wrap justify-end gap-2">
              {product.bestDiscountPercent !== null && product.bestDiscountPercent > 0 && (
                <span className="rounded-full bg-[#FFD84D] px-3 py-1 text-xs font-extrabold text-[#24163B] shadow">
                  Up to {product.bestDiscountPercent}% OFF
                </span>
              )}
              <DemoDataBadge source={bestListing?.dataSource ?? "DEMO"} />
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`relative aspect-[4/3] overflow-hidden rounded-2xl border transition ${
                    idx === selectedImageIdx
                      ? "border-[#6C3BCE] ring-2 ring-[#6C3BCE]/30 dark:border-[#FFD84D] dark:ring-[#FFD84D]/35"
                      : "border-[var(--glass-border)] opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.altText}
                    fill
                    sizes="150px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary & Primary CTA */}
        <div className="flex flex-col space-y-5 lg:col-span-6">
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border border-[#6C3BCE]/25 bg-[#6C3BCE]/12 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#6C3BCE] dark:border-[#FFD84D]/35 dark:bg-[#FFD84D]/15 dark:text-[#FFD84D]">
                {product.brand}
              </span>
              {product.averageRating !== null && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>{product.averageRating.toFixed(1)}</span>
                  {product.reviewCount ? (
                    <span className="font-normal opacity-80">
                      ({product.reviewCount.toLocaleString("en-IN")} reviews)
                    </span>
                  ) : null}
                </div>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-tight text-[var(--text-primary)] sm:text-3xl">
              {product.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {product.description}
            </p>

            <div className="mt-6 rounded-2xl border border-[var(--glass-border)] bg-slate-950/30 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Best Displayed Price
                  </p>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="text-3xl font-extrabold text-[var(--text-primary)]">
                      {formatPrice(bestListing?.currentPrice)}
                    </span>
                    {bestListing?.originalPrice &&
                      bestListing.originalPrice > bestListing.currentPrice && (
                        <span className="text-sm text-[var(--text-muted)] line-through">
                          {formatPrice(bestListing.originalPrice)}
                        </span>
                      )}
                  </div>
                </div>

                {potentialSavings > 0 && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-400">
                    <TrendingDown className="h-4 w-4" />
                    <span>Save {formatPrice(potentialSavings)} across stores</span>
                  </div>
                )}
              </div>

              {bestListing && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--glass-border)] pt-3 text-xs text-[var(--text-muted)]">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                    Best match on{" "}
                    <strong className="text-[var(--text-primary)]">{bestListing.store.name}</strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Updated {formatRelativeDate(bestListing.lastUpdated)}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {bestListing && (
                <OutboundStoreButton
                  href={bestListing.externalUrl}
                  label={`Visit ${bestListing.store.name}`}
                  productId={product.id}
                  storeId={bestListing.storeId}
                  listingId={bestListing.id}
                  className="flex-1 py-3.5"
                />
              )}
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`glass-panel inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition ${
                  wishlisted
                    ? "border-pink-400/50 bg-pink-500/15 text-pink-400"
                    : "text-[var(--text-primary)] hover:border-pink-400/50"
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
                <span>{wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}</span>
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#6C3BCE]/20 bg-[#F0E9FF]/80 p-3 text-xs text-[var(--text-secondary)] dark:border-[#FFD84D]/25 dark:bg-[#32166D]/50">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#6C3BCE] dark:text-[#FFD84D]" />
              <p>
                CARTORBIT compares stored listings across partner destinations. Purchase buttons
                redirect you directly to the official store to verify live checkout pricing and
                complete your order.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICE COMPARISON MATRIX */}
      <section id="compare" className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
              <Layers className="h-4 w-4" />
              Multi-Store Price Comparison
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)]">
              Available Stores ({product.listings.length})
            </h2>
          </div>
          {bestListing && <DemoDataBadge source={bestListing.dataSource} />}
        </div>

        {product.listings.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            No active store listings are currently attached to this product.
          </p>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--glass-border)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="pb-3 pr-4">Store</th>
                    <th className="pb-3 pr-4">Displayed Price</th>
                    <th className="pb-3 pr-4">Availability</th>
                    <th className="pb-3 pr-4">Source</th>
                    <th className="pb-3 pr-4">Last Updated</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--glass-border)]">
                  {product.listings.map((listing, idx) => (
                    <tr
                      key={listing.id}
                      className={`transition-colors hover:bg-[#6C3BCE]/5 ${
                        idx === 0 ? "bg-[#FFF2B8]/35 dark:bg-[#FFD84D]/8" : ""
                      }`}
                    >
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <Image
                            src={listing.store.logoUrl}
                            alt={listing.store.name}
                            width={36}
                            height={36}
                            className="rounded-xl"
                          />
                          <div>
                            <p className="font-bold text-[var(--text-primary)]">
                              {listing.store.name}
                            </p>
                            {idx === 0 && (
                              <span className="text-[11px] font-semibold text-emerald-400">
                                Lowest Displayed Price
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-extrabold text-[var(--text-primary)]">
                            {formatPrice(listing.currentPrice, listing.currency)}
                          </span>
                          {listing.originalPrice && listing.originalPrice > listing.currentPrice && (
                            <span className="text-xs text-[var(--text-muted)] line-through">
                              {formatPrice(listing.originalPrice, listing.currency)}
                            </span>
                          )}
                          {listing.discountPercent ? (
                            <span className="rounded-md bg-[#FFD84D] px-1.5 py-0.5 text-[11px] font-bold text-[#24163B]">
                              -{listing.discountPercent}%
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            listing.availability === "IN_STOCK"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : listing.availability === "LIMITED_STOCK"
                                ? "bg-amber-500/15 text-amber-400"
                                : "bg-slate-500/15 text-[var(--text-muted)]"
                          }`}
                        >
                          {formatAvailabilityLabel(listing.availability)}
                        </span>
                      </td>
                      <td className="py-4 pr-4">
                        <DemoDataBadge source={listing.dataSource} compact />
                      </td>
                      <td
                        suppressHydrationWarning
                        className="py-4 pr-4 text-xs text-[var(--text-muted)]"
                      >
                        {formatRelativeDate(listing.lastUpdated)}
                      </td>
                      <td className="py-4 text-right">
                        <OutboundStoreButton
                          href={listing.externalUrl}
                          label="View Deal"
                          productId={product.id}
                          storeId={listing.storeId}
                          listingId={listing.id}
                          variant={idx === 0 ? "primary" : "glass"}
                          className="px-4 py-2 text-xs"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {product.listings.map((listing, idx) => (
                <div
                  key={listing.id}
                  className="rounded-2xl border border-[var(--glass-border)] bg-slate-950/30 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Image
                        src={listing.store.logoUrl}
                        alt={listing.store.name}
                        width={32}
                        height={32}
                        className="rounded-lg"
                      />
                      <div>
                        <p className="text-sm font-bold text-[var(--text-primary)]">
                          {listing.store.name}
                        </p>
                        <p
                          suppressHydrationWarning
                          className="text-[11px] text-[var(--text-muted)]"
                        >
                          Updated {formatRelativeDate(listing.lastUpdated)}
                        </p>
                      </div>
                    </div>
                    <DemoDataBadge source={listing.dataSource} compact />
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-[var(--text-primary)]">
                        {formatPrice(listing.currentPrice, listing.currency)}
                      </span>
                      {listing.originalPrice && listing.originalPrice > listing.currentPrice && (
                        <span className="ml-2 text-xs text-[var(--text-muted)] line-through">
                          {formatPrice(listing.originalPrice, listing.currency)}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-emerald-400">
                      {formatAvailabilityLabel(listing.availability)}
                    </span>
                  </div>

                  <div className="mt-3">
                    <OutboundStoreButton
                      href={listing.externalUrl}
                      label="View Deal"
                      productId={product.id}
                      storeId={listing.storeId}
                      listingId={listing.id}
                      variant={idx === 0 ? "primary" : "glass"}
                      className="w-full py-2 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* SPECIFICATIONS & PRICE HISTORY */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
            Technical Specifications
          </h2>
          {Object.keys(product.specifications).length === 0 ? (
            <p className="mt-3 text-sm text-[var(--text-muted)]">
              Specifications have not been added yet.
            </p>
          ) : (
            <dl className="mt-5 divide-y divide-[var(--glass-border)]">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {key}
                  </dt>
                  <dd className="text-sm font-medium text-[var(--text-primary)] sm:col-span-2">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-5">
          <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
            Tracked Price Snapshots
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Historical catalog snapshots for {bestListing?.store.name ?? "primary store"}
          </p>

          {bestListing?.priceHistory && bestListing.priceHistory.length > 0 ? (
            <div className="mt-5 space-y-3">
              {bestListing.priceHistory.map((point) => (
                <div
                  key={point.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-xs"
                >
                  <span className="text-[var(--text-muted)]">
                    {new Date(point.recordedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      timeZone: "Asia/Kolkata",
                    })}
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {formatPrice(point.price)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-[var(--text-muted)]">No history snapshots recorded yet.</p>
          )}
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {product.relatedProducts.length > 0 && (
        <section>
          <h2 className="mb-5 text-2xl font-extrabold text-[var(--text-primary)]">
            Related in {product.category.name}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {product.relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
