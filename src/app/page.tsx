import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { getHomepageCollections } from "@/services/product.service";
import { HeroOrbitScene } from "@/components/three/HeroOrbitScene";
import { GlobalSearchBar } from "@/components/layout/GlobalSearchBar";
import { ProductCard } from "@/components/catalog/ProductCard";
import { StoreCard } from "@/components/catalog/StoreCard";
import { CategoryCard } from "@/components/catalog/CategoryCard";

export const dynamic = "force-dynamic";

const benefits = [
  {
    icon: Layers,
    title: "Multi-Store Price Matrix",
    description:
      "Compare verified & curated store listings side-by-side before clicking through to purchase.",
    color: "text-[#6C3BCE] bg-[#6C3BCE]/12 dark:text-[#FFD84D] dark:bg-[#FFD84D]/15",
  },
  {
    icon: ShieldCheck,
    title: "Authentic Store Redirects",
    description:
      "CARTORBIT never clones checkouts. Every purchase CTA routes you directly to the official platform.",
    color: "text-[#32166D] bg-[#FFD84D]/45 dark:text-[#FFD84D] dark:bg-[#6C3BCE]/25",
  },
  {
    icon: Zap,
    title: "Transparent Data Sources",
    description:
      "Every price carries a clear provenance badge and timestamp—distinguishing demo data from live feeds.",
    color: "text-[#6C3BCE] bg-[#8B5CF6]/15 dark:text-[#C4B5FD] dark:bg-[#8B5CF6]/20",
  },
  {
    icon: Compass,
    title: "Admin-Extensible Ecosystem",
    description:
      "Platforms, categories, and authorized affiliate feeds can be managed dynamically without code edits.",
    color: "text-[#32166D] bg-[#FFF2B8] dark:text-[#FFD84D] dark:bg-[#FFD84D]/15",
  },
];

export default async function HomePage() {
  const data = await getHomepageCollections();

  return (
    <div className="pb-12">
      {/* HERO SECTION */}
      <section className="relative overflow-x-hidden border-b border-[var(--glass-border)] pb-16 pt-10 sm:pt-14 lg:pb-20 lg:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="min-w-0 space-y-6 lg:col-span-7">
              <div className="glass-panel inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#6C3BCE] dark:text-[#FFD84D]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#6C3BCE] dark:text-[#FFD84D]" />
                <span>Unified Multi-Store Discovery &amp; Price Intelligence</span>
              </div>

              <h1 className="break-words text-3xl font-extrabold leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
                ONE UNIVERSE.{" "}
                <span className="text-gradient block sm:inline">
                  EVERY SHOPPING DESTINATION.
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                Discover, compare, and explore products from your favorite shopping platforms — all
                in one place.
              </p>

              {/* Main Global Search Bar */}
              <div className="max-w-2xl pt-1">
                <GlobalSearchBar placeholder="Search iPhone 16 Pro, MacBook Air, Nike, Dyson, Amazon, Flipkart..." />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/stores"
                  className="btn-primary-yellow inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold"
                >
                  <span>Explore Stores</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/products"
                  className="glass-panel inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-[var(--text-primary)] transition hover:border-[#6C3BCE]/50"
                >
                  <span>Discover Products</span>
                  <TrendingUp className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroOrbitScene />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED SHOPPING PLATFORMS */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
              Partner Destinations
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Featured Shopping Platforms
            </h2>
          </div>
          <Link
            href="/stores"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
          >
            View all {data.popularStores.length} stores <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.featuredStores.slice(0, 4).map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
              Curated Verticals
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Popular Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
          >
            All {data.categories.length} categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.categories.slice(0, 8).map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
              Most Compared
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Trending Products
            </h2>
          </div>
          <Link
            href="/products?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
          >
            Explore trending <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.trendingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* BEST AVAILABLE OFFERS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
              Demo Price Drops &amp; Savings
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Best Available Offers
            </h2>
          </div>
          <Link
            href="/deals"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
          >
            See all offers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.bestOffers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* FEATURED ELECTRONICS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
              Tech &amp; Audio
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Featured Electronics
            </h2>
          </div>
          <Link
            href="/products?category=smartphones"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
          >
            Browse electronics <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.featuredElectronics.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* FASHION COLLECTIONS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
              Style &amp; Footwear
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Fashion Collections
            </h2>
          </div>
          <Link
            href="/products?category=clothing"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
          >
            Explore fashion <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.fashionCollections.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* RECENTLY ADDED PRODUCTS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
              Fresh In Catalog
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Recently Added Products
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
          >
            View newest <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.recentlyAdded.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* POPULAR STORES DIRECTORY STRIP */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl">
                Popular Stores Across India
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Jump directly to a store&apos;s tracked listings or visit the official destination.
              </p>
            </div>
            <Link
              href="/stores"
              className="btn-primary-purple rounded-xl px-4 py-2 text-xs font-bold"
            >
              Open Store Directory
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7">
            {data.popularStores.map((store) => (
              <a
                key={store.id}
                href={store.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel group flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition hover:-translate-y-0.5 hover:border-[#6C3BCE]/50"
              >
                <Image
                  src={store.logoUrl}
                  alt={store.name}
                  width={44}
                  height={44}
                  className="rounded-xl"
                />
                <span className="line-clamp-1 text-xs font-semibold text-[var(--text-primary)]">
                  {store.name}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] text-[var(--text-muted)] group-hover:text-[#6C3BCE] dark:group-hover:text-[#FFD84D]">
                  Visit <ExternalLink className="h-2.5 w-2.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* PLATFORM BENEFITS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#6C3BCE] dark:text-[#FFD84D]">
            Why CARTORBIT
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Built for Smarter Cross-Store Discovery
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => (
            <div key={b.title} className="glass-panel rounded-2xl p-6">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${b.color}`}>
                <b.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">{b.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                {b.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
