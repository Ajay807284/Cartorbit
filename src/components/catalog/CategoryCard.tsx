"use client";

import React from "react";
import Link from "next/link";
import {
  Armchair,
  ArrowRight,
  AudioLines,
  BookOpen,
  Camera,
  ChefHat,
  Cpu,
  Footprints,
  HardDrive,
  Headphones,
  HeartHandshake,
  Laptop,
  Package,
  Shirt,
  ShoppingBag,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Tablet,
  Trophy,
  Tv,
  Watch,
} from "lucide-react";
import type { CategoryDTO } from "@/types";
import { TiltCard } from "@/components/ui/TiltCard";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphone,
  Laptop,
  Cpu,
  Sparkles,
  Shirt,
  ShoppingBag,
  Footprints,
  HeartHandshake,
  ChefHat,
  Armchair,
  BookOpen,
  Trophy,
  HardDrive,
  ShoppingBasket,
  Camera,
  AudioLines,
  Headphones,
  Watch,
  Tablet,
  Tv,
  Package,
};

export function CategoryCard({ category }: { category: CategoryDTO }) {
  const Icon = iconMap[category.iconName] ?? Package;

  return (
    <TiltCard maxTilt={5} className="h-full">
      <Link
        href={`/products?category=${encodeURIComponent(category.slug)}`}
        className="glass-category-card group relative flex h-full min-h-[208px] flex-col justify-between overflow-hidden rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BCE]"
      >
        {/* Soft Purple & Yellow Corner Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#FFD84D]/30 blur-2xl transition-opacity duration-300 group-hover:opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-[#8B5CF6]/20 blur-2xl"
        />

        {/* Top: Large Category Icon Container + Count Pill */}
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#6C3BCE]/20 bg-gradient-to-br from-[#6C3BCE]/15 via-[#8B5CF6]/15 to-[#FFD84D]/35 text-[#32166D] shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 dark:border-[#FFD84D]/30 dark:from-[#6C3BCE]/40 dark:to-[#FFD84D]/25 dark:text-[#FFD84D]">
            <Icon className="h-7 w-7" />
          </div>

          {category.productCount !== undefined && (
            <span className="rounded-full border border-[#6C3BCE]/20 bg-[#FFF2B8]/80 px-2.5 py-1 text-[11px] font-bold text-[#32166D] dark:border-[#FFD84D]/30 dark:bg-[#32166D]/70 dark:text-[#FFF2B8]">
              {category.productCount} item{category.productCount === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {/* Bottom: Category Name, Description & Discovery Indicator */}
        <div className="relative mt-5">
          <h3 className="text-lg font-extrabold tracking-tight text-[var(--text-primary)] transition-colors group-hover:text-[#6C3BCE] dark:group-hover:text-[#FFD84D]">
            {category.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
            {category.description}
          </p>
          <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#6C3BCE] dark:text-[#FFD84D]">
            <span>Explore {category.name}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}
