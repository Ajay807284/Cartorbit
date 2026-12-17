"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import type { StoreDTO } from "@/types";
import { formatStoreCategoryLabel } from "@/lib/format";
import { TiltCard } from "@/components/ui/TiltCard";
import { OutboundStoreButton } from "@/components/ui/OutboundStoreButton";

export function StoreCard({ store }: { store: StoreDTO }) {
  return (
    <TiltCard maxTilt={5} className="h-full">
      <div className="glass-panel flex h-full flex-col rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#6C3BCE]/50">
        {store.isFeatured && (
          <div className="mb-3 flex justify-end">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#6C3BCE]/25 bg-[#FFF2B8]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#32166D] dark:border-[#FFD84D]/35 dark:bg-[#6C3BCE]/30 dark:text-[#FFD84D]">
              <Sparkles className="h-3 w-3" />
              Featured Partner
            </span>
          </div>
        )}
        <div className="flex items-center gap-3.5">
          <div
            className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-white/15 shadow-lg"
            style={{ boxShadow: `0 8px 24px -8px ${store.accentColor}66` }}
          >
            <Image
              src={store.logoUrl}
              alt={`${store.name} logo`}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold leading-snug text-[var(--text-primary)]">
              {store.name}
            </h3>
            <p className="text-xs font-semibold text-[#6C3BCE] dark:text-[#FFD84D]">
              {formatStoreCategoryLabel(store.category)}
            </p>
          </div>
        </div>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-[var(--text-muted)]">
          {store.description}
        </p>

        <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>
            {store.listingCount ?? 0} tracked product{(store.listingCount ?? 0) === 1 ? "" : "s"}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
              store.affiliateSupported
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-slate-500/15 text-[var(--text-muted)]"
            }`}
          >
            {store.affiliateSupported ? "Affiliate Ready" : "Directory Link"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--glass-border)] pt-4">
          <Link
            href={`/products?store=${store.slug}`}
            className="glass-panel inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#6C3BCE]/50"
          >
            <span>Products</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <OutboundStoreButton
            href={store.websiteUrl}
            label="Visit Store"
            className="px-3 py-2 text-xs"
          />
        </div>
      </div>
    </TiltCard>
  );
}
