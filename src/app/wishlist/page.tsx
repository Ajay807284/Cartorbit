"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Loader2, LogIn, Trash2 } from "lucide-react";
import type { ProductSummaryDTO } from "@/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatPrice } from "@/lib/format";
import { OutboundStoreButton } from "@/components/ui/OutboundStoreButton";

interface WishlistRow {
  id: string;
  addedAt: string;
  product: ProductSummaryDTO;
}

export default function WishlistPage() {
  const { user, loading: authLoading, toggleWishlist } = useAuth();
  const [items, setItems] = useState<WishlistRow[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    fetch("/api/wishlist", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success) {
          setItems(json.data.items ?? []);
        }
      })
      .finally(() => {
        if (active) setLoadedUserId(user.id);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const loading = authLoading || (Boolean(user) && loadedUserId !== user?.id);

  const handleRemove = async (productId: string) => {
    await toggleWishlist(productId);
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#6C3BCE] dark:text-[#FFD84D]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6C3BCE]/15 text-[#6C3BCE] dark:bg-[#FFD84D]/15 dark:text-[#FFD84D]">
            <Heart className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[var(--text-primary)]">
            Sign in to view your Wishlist
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Save favorite products across Amazon India, Flipkart, Myntra, Croma, and Nykaa in your
            personal Cartorbit account.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/login"
              className="btn-primary-yellow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </Link>
            <Link
              href="/products"
              className="glass-panel rounded-xl px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
            Saved Collection
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[var(--text-primary)]">
            Your Wishlist ({items.length})
          </h1>
        </div>
        <Link
          href="/products"
          className="glass-panel rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#6C3BCE]/45"
        >
          Discover More Products
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="glass-panel rounded-3xl py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-[var(--text-muted)]" />
          <h2 className="mt-3 text-lg font-bold text-[var(--text-primary)]">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Tap the heart icon on any product to track it here.
          </p>
          <Link
            href="/products"
            className="btn-primary-yellow mt-5 inline-block rounded-xl px-5 py-2.5 text-xs font-bold"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ id, product }) => (
            <div key={id} className="glass-panel flex flex-col overflow-hidden rounded-2xl">
              <Link
                href={`/products/${product.slug}`}
                className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#F0E9FF] to-[#FFF2B8] dark:from-[#221147] dark:to-[#32166D]"
              >
                <Image
                  src={product.baseImageUrl}
                  alt={product.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6C3BCE] dark:text-[#FFD84D]">
                  {product.brand}
                </span>
                <Link
                  href={`/products/${product.slug}`}
                  className="mt-1 line-clamp-2 text-base font-bold text-[var(--text-primary)] hover:text-[#6C3BCE] dark:hover:text-[#FFD84D]"
                >
                  {product.title}
                </Link>
                <p className="mt-2 text-lg font-extrabold text-[var(--text-primary)]">
                  {formatPrice(product.lowestPrice)}
                </p>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  {product.primaryStore && (
                    <OutboundStoreButton
                      href={product.primaryStore.externalUrl}
                      label={`Open ${product.primaryStore.name}`}
                      productId={product.id}
                      storeId={product.primaryStore.id}
                      className="flex-1 py-2 text-xs"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(product.id)}
                    aria-label="Remove from wishlist"
                    className="glass-panel flex h-9 w-9 items-center justify-center rounded-xl text-rose-400 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
