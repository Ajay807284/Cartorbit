"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  Package,
  Search,
  Sparkles,
  Store,
  Tag,
  X,
} from "lucide-react";
import type { SearchResultsDTO } from "@/types";
import { formatPrice } from "@/lib/format";

export function GlobalSearchBar({
  placeholder = "Search products, brands, categories, or stores...",
  autoFocus = false,
  onNavigate,
  className = "",
}: {
  placeholder?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
  className?: string;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultsDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.success) {
          setResults(json.data);
          setOpen(true);
        }
      } catch {
        // Ignore aborted fetches
      } finally {
        setLoading(false);
      }
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    onNavigate?.();
    router.push(`/products?q=${encodeURIComponent(trimmed)}`);
  };

  const clearQuery = () => {
    setQuery("");
    setResults(null);
    setOpen(false);
  };

  const hasAnyResults =
    results &&
    (results.products.length > 0 ||
      results.stores.length > 0 ||
      results.categories.length > 0 ||
      results.brands.length > 0);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={query}
          autoFocus={autoFocus}
          onFocus={() => {
            if (results) setOpen(true);
          }}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            if (!val.trim()) {
              setResults(null);
              setLoading(false);
              setOpen(false);
            } else {
              setOpen(true);
            }
          }}
          placeholder={placeholder}
          aria-label="Global product and store search"
          className="glass-panel-strong h-12 w-full rounded-2xl pl-12 pr-28 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none focus:ring-2 focus:ring-[#6C3BCE]/25"
        />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
          {loading && <Loader2 className="h-4 w-4 animate-spin text-[#6C3BCE] dark:text-[#FFD84D]" />}
          {query && (
            <button
              type="button"
              onClick={clearQuery}
              aria-label="Clear search"
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[#6C3BCE]/12 hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            className="btn-primary-yellow rounded-xl px-3.5 py-1.5 text-xs font-bold"
          >
            Search
          </button>
        </div>
      </form>

      {open && query.trim() && (
        <div className="glass-panel-strong absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[70vh] overflow-y-auto rounded-2xl p-4 shadow-2xl">
          {loading && !results ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
              <span>Searching the Cartorbit universe...</span>
            </div>
          ) : !hasAnyResults ? (
            <div className="py-8 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-[var(--text-muted)]" />
              <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                No matches found for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Try searching for iPhone, MacBook, Nike, Dyson, Amazon, or Flipkart.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.stores.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <Store className="h-3.5 w-3.5 text-cyan-400" />
                    Shopping Platforms
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {results.stores.map((s) => (
                      <Link
                        key={s.id}
                        href={`/products?store=${s.slug}`}
                        onClick={() => {
                          setOpen(false);
                          onNavigate?.();
                        }}
                        className="glass-panel flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-blue-400/50"
                      >
                        <Image
                          src={s.logoUrl}
                          alt={s.name}
                          width={20}
                          height={20}
                          className="rounded-md"
                        />
                        <span>{s.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.categories.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <Tag className="h-3.5 w-3.5 text-violet-400" />
                    Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {results.categories.map((c) => (
                      <Link
                        key={c.id}
                        href={`/products?category=${c.slug}`}
                        onClick={() => {
                          setOpen(false);
                          onNavigate?.();
                        }}
                        className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300 hover:bg-violet-500/20"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.brands.length > 0 && (
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Brands
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {results.brands.map((brand) => (
                      <Link
                        key={brand}
                        href={`/products?brand=${encodeURIComponent(brand)}`}
                        onClick={() => {
                          setOpen(false);
                          onNavigate?.();
                        }}
                        className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400 hover:bg-blue-500/20"
                      >
                        {brand}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.products.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <Package className="h-3.5 w-3.5 text-blue-400" />
                    Products
                  </p>
                  <div className="divide-y divide-[var(--glass-border)]">
                    {results.products.map((p) => (
                      <Link
                        key={p.id}
                        href={`/products/${p.slug}`}
                        onClick={() => {
                          setOpen(false);
                          onNavigate?.();
                        }}
                        className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-blue-500/10"
                      >
                        <Image
                          src={p.baseImageUrl}
                          alt={p.title}
                          width={48}
                          height={36}
                          className="h-10 w-14 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                            {p.title}
                          </p>
                          <p className="text-xs text-[var(--text-muted)]">
                            {p.brand} • {p.category.name} • {p.storeCount} store
                            {p.storeCount === 1 ? "" : "s"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-[var(--text-primary)]">
                            {formatPrice(p.lowestPrice)}
                          </p>
                          <span className="inline-flex items-center gap-1 text-[11px] text-cyan-400">
                            Compare <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
