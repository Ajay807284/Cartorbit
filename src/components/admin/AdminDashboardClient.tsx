"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FolderTree,
  Link2,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
  Store,
  Trash2,
  Upload,
  AlertTriangle,
} from "lucide-react";
import type { CategoryDTO, StoreDTO } from "@/types";
import { formatPrice, formatRelativeDate, slugify } from "@/lib/format";
import { useToast } from "@/components/providers/ToastProvider";

interface AdminStatsPayload {
  counts: {
    totalUsers: number;
    totalStores: number;
    activeStores: number;
    totalCategories: number;
    totalProducts: number;
    visibleProducts: number;
    totalListings: number;
    totalWishlists: number;
    totalOutboundClicks: number;
  };
  recentActivities: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    summary: string;
    createdAt: string;
    admin: { id: string; name: string; email: string };
  }>;
  topProducts: Array<{
    id: string;
    title: string;
    slug: string;
    brand: string;
    popularityScore: number;
    wishlists: number;
    clicks: number;
    listings: number;
  }>;
  topStores: Array<{
    id: string;
    name: string;
    slug: string;
    accentColor: string;
    clicks: number;
    listings: number;
  }>;
  integrations: Array<{
    id: string;
    name: string;
    provider: string;
    configured: boolean;
    missingVars: string[];
    description: string;
  }>;
}

interface AdminProductRow {
  id: string;
  title: string;
  slug: string;
  brand: string;
  description: string;
  categoryId: string;
  baseImageUrl: string;
  popularityScore: number;
  isFeatured: boolean;
  isTrending: boolean;
  isVisible: boolean;
  isDemoData: boolean;
  category: { id: string; name: string; slug: string };
  listings: Array<{
    id: string;
    storeId: string;
    externalUrl: string;
    currentPrice: number;
    originalPrice: number | null;
    availability: string;
    dataSource: string;
    store: { id: string; name: string; slug: string; accentColor: string };
  }>;
}

const sampleFeedTemplate = JSON.stringify(
  {
    sourceName: "Authorized Partner Feed Sample",
    items: [
      {
        title: "Sony WF-1000XM5 True Wireless Earbuds",
        slug: "sony-wf-1000xm5-earbuds",
        brand: "Sony",
        description:
          "Compact active noise cancelling true wireless earbuds with LDAC hi-res audio and 24-hour battery.",
        categorySlug: "electronics",
        baseImageUrl: "/images/products/sony-wh-1000xm5-1.svg",
        specifications: { Drivers: "8.4mm Dynamic Driver X", ANC: "Dual Feedback Mics" },
        storeSlug: "amazon-india",
        externalUrl: "https://www.amazon.in/s?k=Sony+WF-1000XM5",
        currentPrice: 19990,
        originalPrice: 24990,
        availability: "IN_STOCK",
        rating: 4.6,
        reviewCount: 410,
        dataSource: "AUTHORIZED_FEED",
        isDemoData: false,
      },
    ],
  },
  null,
  2
);

export function AdminDashboardClient() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"overview" | "stores" | "products" | "categories" | "feeds">(
    "overview"
  );
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStatsPayload | null>(null);
  const [stores, setStores] = useState<StoreDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [products, setProducts] = useState<AdminProductRow[]>([]);

  // Store Form State
  const [storeForm, setStoreForm] = useState({
    name: "",
    slug: "",
    category: "GENERAL",
    description: "",
    logoUrl: "/images/stores/amazon-india.svg",
    websiteUrl: "https://",
    accentColor: "#3B82F6",
    affiliateSupported: false,
    isFeatured: false,
  });

  // Category Form State
  const [catForm, setCatForm] = useState({
    name: "",
    slug: "",
    description: "",
    iconName: "Package",
    imageUrl: "/images/categories/electronics.svg",
    accentColor: "#3B82F6",
  });

  // Product Form State
  const [prodForm, setProdForm] = useState({
    title: "",
    slug: "",
    brand: "",
    description: "",
    categoryId: "",
    baseImageUrl: "/images/products/iphone-16-pro-256gb-1.svg",
    isFeatured: false,
    isTrending: false,
    isVisible: true,
    isDemoData: true,
  });

  // Listing Form State
  const [listingForm, setListingForm] = useState({
    productId: "",
    storeId: "",
    externalUrl: "https://",
    currentPrice: "",
    originalPrice: "",
    availability: "IN_STOCK",
    dataSource: "ADMIN_MANAGED",
  });

  const [feedJson, setFeedJson] = useState(sampleFeedTemplate);
  const [busy, setBusy] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    const [statsRes, storesRes, catsRes, prodsRes] = await Promise.all([
      fetch("/api/admin/stats", { cache: "no-store" }),
      fetch("/api/admin/stores", { cache: "no-store" }),
      fetch("/api/admin/categories", { cache: "no-store" }),
      fetch("/api/admin/products", { cache: "no-store" }),
    ]);
    return Promise.all([
      statsRes.json(),
      storesRes.json(),
      catsRes.json(),
      prodsRes.json(),
    ]);
  }, []);

  const applyDashboardData = useCallback(
    ([sJson, stJson, cJson, pJson]: [
      { success: boolean; data: AdminStatsPayload },
      { success: boolean; data: { stores: StoreDTO[] } },
      { success: boolean; data: { categories: CategoryDTO[] } },
      { success: boolean; data: { products: AdminProductRow[] } },
    ]) => {
      if (sJson.success) setStats(sJson.data);
      if (stJson.success) {
        setStores(stJson.data.stores);
        setListingForm((prev) =>
          !prev.storeId && stJson.data.stores[0]
            ? { ...prev, storeId: stJson.data.stores[0].id }
            : prev
        );
      }
      if (cJson.success) {
        setCategories(cJson.data.categories);
        setProdForm((prev) =>
          !prev.categoryId && cJson.data.categories[0]
            ? { ...prev, categoryId: cJson.data.categories[0].id }
            : prev
        );
      }
      if (pJson.success) {
        setProducts(pJson.data.products);
        setListingForm((prev) =>
          !prev.productId && pJson.data.products[0]
            ? { ...prev, productId: pJson.data.products[0].id }
            : prev
        );
      }
    },
    []
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const payload = await fetchDashboardData();
      applyDashboardData(
        payload as Parameters<typeof applyDashboardData>[0]
      );
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData, applyDashboardData]);

  useEffect(() => {
    let active = true;
    fetchDashboardData()
      .then((payload) => {
        if (active) {
          applyDashboardData(
            payload as Parameters<typeof applyDashboardData>[0]
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchDashboardData, applyDashboardData]);

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...storeForm,
          slug: storeForm.slug || slugify(storeForm.name),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.error?.message ?? "Failed to create store", { variant: "error" });
        return;
      }
      showToast(`Store "${json.data.store.name}" added`, { variant: "success" });
      setStoreForm({
        name: "",
        slug: "",
        category: "GENERAL",
        description: "",
        logoUrl: "/images/stores/amazon-india.svg",
        websiteUrl: "https://",
        accentColor: "#3B82F6",
        affiliateSupported: false,
        isFeatured: false,
      });
      await loadAll();
    } finally {
      setBusy(false);
    }
  };

  const toggleStoreFlag = async (store: StoreDTO, field: "isActive" | "isFeatured") => {
    const res = await fetch(`/api/admin/stores/${store.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !store[field] }),
    });
    const json = await res.json();
    if (json.success) {
      showToast(`Updated ${store.name}`, { variant: "success" });
      await loadAll();
    }
  };

  const handleDeleteStore = async (store: StoreDTO) => {
    const res = await fetch(`/api/admin/stores/${store.id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      showToast(`Deleted ${store.name}`, { variant: "info" });
      await loadAll();
    } else {
      showToast(json?.error?.message ?? "Delete failed", { variant: "error" });
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...catForm,
          slug: catForm.slug || slugify(catForm.name),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.error?.message ?? "Failed to add category", { variant: "error" });
        return;
      }
      showToast(`Category "${json.data.category.name}" created`, { variant: "success" });
      setCatForm({
        name: "",
        slug: "",
        description: "",
        iconName: "Package",
        imageUrl: "/images/categories/electronics.svg",
        accentColor: "#3B82F6",
      });
      await loadAll();
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (cat: CategoryDTO) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast(json?.error?.message ?? "Could not delete category", { variant: "error" });
      return;
    }
    showToast(`Deleted category "${cat.name}"`, { variant: "info" });
    await loadAll();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...prodForm,
          slug: prodForm.slug || slugify(prodForm.title),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.error?.message ?? "Failed to create product", { variant: "error" });
        return;
      }
      showToast(`Product "${json.data.product.title}" created`, { variant: "success" });
      setProdForm((prev) => ({
        ...prev,
        title: "",
        slug: "",
        brand: "",
        description: "",
      }));
      await loadAll();
    } finally {
      setBusy(false);
    }
  };

  const toggleProductFlag = async (
    product: AdminProductRow,
    field: "isVisible" | "isFeatured" | "isTrending"
  ) => {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !product[field] }),
    });
    const json = await res.json();
    if (json.success) {
      showToast(`Updated ${product.title}`, { variant: "success" });
      await loadAll();
    }
  };

  const handleDeleteProduct = async (product: AdminProductRow) => {
    const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      showToast(`Deleted ${product.title}`, { variant: "info" });
      await loadAll();
    }
  };

  const handleUpsertListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...listingForm,
          currentPrice: Number(listingForm.currentPrice),
          originalPrice: listingForm.originalPrice ? Number(listingForm.originalPrice) : null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.error?.message ?? "Failed to map listing", { variant: "error" });
        return;
      }
      showToast("Store price mapping saved", { variant: "success" });
      setListingForm((prev) => ({ ...prev, currentPrice: "", originalPrice: "" }));
      await loadAll();
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteListing = async (id: string) => {
    const res = await fetch(`/api/admin/listings/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Listing removed", { variant: "info" });
      await loadAll();
    }
  };

  const handleImportFeed = async () => {
    setBusy(true);
    try {
      const payload = JSON.parse(feedJson);
      const res = await fetch("/api/admin/feeds/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.error?.message ?? "Feed import failed", { variant: "error" });
        return;
      }
      showToast(
        `Imported ${json.data.result.totalItems} item(s) (${json.data.result.importedListings} listings)`,
        { variant: "success" }
      );
      await loadAll();
    } catch {
      showToast("Invalid JSON feed payload", { variant: "error" });
    } finally {
      setBusy(false);
    }
  };

  const handleSyncProvider = async (providerId: string) => {
    const res = await fetch("/api/admin/feeds/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ providerId }),
    });
    const json = await res.json();
    if (json.success && json.data?.syncResult) {
      const r = json.data.syncResult;
      showToast(r.message, {
        variant: r.status === "SYNCED" ? "success" : "info",
      });
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-8 overflow-x-hidden">
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-violet-400">
            <Shield className="h-4 w-4" />
            Server-Protected RBAC Control Center
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            CARTORBIT Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="glass-panel inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#6C3BCE]/45"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Data
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "overview", label: "Analytics & Integrations", icon: BarChart3 },
          { id: "stores", label: `Stores (${stores.length})`, icon: Store },
          { id: "products", label: `Products (${products.length})`, icon: Package },
          { id: "categories", label: `Categories (${categories.length})`, icon: FolderTree },
          { id: "feeds", label: "Mappings & Feed Import", icon: Upload },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              tab === item.id
                ? "btn-primary-purple"
                : "glass-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === "overview" && stats && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Users", value: stats.counts.totalUsers, sub: "Registered accounts" },
              {
                label: "Active Stores",
                value: `${stats.counts.activeStores} / ${stats.counts.totalStores}`,
                sub: "Shopping destinations",
              },
              {
                label: "Visible Products",
                value: `${stats.counts.visibleProducts} / ${stats.counts.totalProducts}`,
                sub: `${stats.counts.totalListings} store listings`,
              },
              {
                label: "Outbound Redirects",
                value: stats.counts.totalOutboundClicks,
                sub: `${stats.counts.totalWishlists} wishlisted saves`,
              },
            ].map((kpi) => (
              <div key={kpi.label} className="glass-panel rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {kpi.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[var(--text-primary)]">
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs font-medium text-[#6C3BCE] dark:text-[#FFD84D]">{kpi.sub}</p>
              </div>
            ))}
          </div>

          {/* Affiliate Integrations Panel */}
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)]">
              <Database className="h-5 w-5 text-[#6C3BCE] dark:text-[#FFD84D]" />
              Authorized Affiliate &amp; Store API Integrations
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Live pricing adapters activate automatically once credentials are provided in{" "}
              <code>.env</code>. Until then, CARTORBIT uses clearly labeled demo/curated records.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {stats.integrations.map((integ) => (
                <div
                  key={integ.id}
                  className="min-w-0 rounded-2xl border border-[var(--glass-border)] bg-slate-950/30 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--text-primary)]">{integ.name}</p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{integ.description}</p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        integ.configured
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-amber-500/15 text-amber-400"
                      }`}
                    >
                      {integ.configured ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {integ.configured ? "Configured" : "Missing Keys"}
                    </span>
                  </div>
                  {!integ.configured && (
                    <p className="mt-2 break-words text-[11px] text-[var(--text-muted)]">
                      Missing env: <code className="break-all">{integ.missingVars.join(", ")}</code>
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSyncProvider(integ.id)}
                    className="glass-panel mt-3 rounded-xl px-3 py-1.5 text-xs font-semibold text-cyan-400 hover:border-cyan-400/50"
                  >
                    Check / Trigger Sync
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass-panel min-w-0 rounded-3xl p-6">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                Top Tracked Stores
              </h2>
              <div className="mt-4 space-y-3">
                {stats.topStores.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-bold text-[var(--text-primary)]">{s.name}</span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {s.listings} listings • {s.clicks} redirects
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel min-w-0 rounded-3xl p-6">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)]">
                <Activity className="h-5 w-5 text-violet-400" />
                Recent Admin Activity
              </h2>
              <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {stats.recentActivities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-blue-400">{act.action}</span>
                      <span className="text-[var(--text-muted)]">
                        {formatRelativeDate(act.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[var(--text-primary)]">{act.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: STORES */}
      {tab === "stores" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateStore}
            className="glass-panel space-y-4 rounded-3xl p-6 lg:col-span-4"
          >
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)]">
              <Plus className="h-5 w-5 text-blue-400" />
              Add Shopping Platform
            </h2>
            <input
              type="text"
              required
              placeholder="Store Name (e.g. Pepperfry)"
              value={storeForm.name}
              onChange={(e) =>
                setStoreForm({
                  ...storeForm,
                  name: e.target.value,
                  slug: slugify(e.target.value),
                })
              }
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Slug (e.g. pepperfry)"
              value={storeForm.slug}
              onChange={(e) => setStoreForm({ ...storeForm, slug: e.target.value })}
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <select
              value={storeForm.category}
              onChange={(e) => setStoreForm({ ...storeForm, category: e.target.value })}
              className="glass-panel-strong h-10 w-full rounded-xl px-3 text-sm"
            >
              <option value="GENERAL">General Shopping</option>
              <option value="FASHION">Fashion &amp; Lifestyle</option>
              <option value="ELECTRONICS">Electronics</option>
              <option value="BEAUTY">Beauty &amp; Personal Care</option>
              <option value="SPECIALTY">Specialty</option>
            </select>
            <input
              type="url"
              required
              placeholder="https://www.example.com"
              value={storeForm.websiteUrl}
              onChange={(e) => setStoreForm({ ...storeForm, websiteUrl: e.target.value })}
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Logo Path or HTTPS URL"
              value={storeForm.logoUrl}
              onChange={(e) => setStoreForm({ ...storeForm, logoUrl: e.target.value })}
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Store description (min 10 chars)"
              value={storeForm.description}
              onChange={(e) => setStoreForm({ ...storeForm, description: e.target.value })}
              className="glass-panel w-full rounded-xl p-3 text-sm"
            />
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={storeForm.isFeatured}
                  onChange={(e) => setStoreForm({ ...storeForm, isFeatured: e.target.checked })}
                />
                Featured
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={storeForm.affiliateSupported}
                  onChange={(e) =>
                    setStoreForm({ ...storeForm, affiliateSupported: e.target.checked })
                  }
                />
                Affiliate Ready
              </label>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn-primary-yellow w-full rounded-xl py-2.5 text-xs font-bold"
            >
              Add Store
            </button>
          </form>

          <div className="glass-panel rounded-3xl p-6 lg:col-span-8">
            <h2 className="mb-4 text-lg font-extrabold text-[var(--text-primary)]">
              Managed Stores ({stores.length})
            </h2>
            <div className="space-y-3">
              {stores.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--glass-border)] p-3.5"
                >
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">
                      {s.name}{" "}
                      <span className="text-xs font-normal text-[var(--text-muted)]">
                        ({s.category})
                      </span>
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{s.websiteUrl}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStoreFlag(s, "isFeatured")}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        s.isFeatured
                          ? "bg-violet-500/20 text-violet-300"
                          : "bg-slate-500/15 text-[var(--text-muted)]"
                      }`}
                    >
                      <Sparkles className="mr-1 inline h-3 w-3" />
                      Featured
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStoreFlag(s, "isActive")}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        s.isActive
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {s.isActive ? "Active" : "Disabled"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStore(s)}
                      aria-label={`Delete ${s.name}`}
                      className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS */}
      {tab === "products" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateProduct}
            className="glass-panel space-y-4 rounded-3xl p-6 lg:col-span-4"
          >
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)]">
              <Plus className="h-5 w-5 text-blue-400" />
              Add Product
            </h2>
            <input
              type="text"
              required
              placeholder="Product Title"
              value={prodForm.title}
              onChange={(e) =>
                setProdForm({
                  ...prodForm,
                  title: e.target.value,
                  slug: slugify(e.target.value),
                })
              }
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Slug"
              value={prodForm.slug}
              onChange={(e) => setProdForm({ ...prodForm, slug: e.target.value })}
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Brand (e.g. Apple, Sony)"
              value={prodForm.brand}
              onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <select
              value={prodForm.categoryId}
              onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
              className="glass-panel-strong h-10 w-full rounded-xl px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Image Path or HTTPS URL"
              value={prodForm.baseImageUrl}
              onChange={(e) => setProdForm({ ...prodForm, baseImageUrl: e.target.value })}
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Product description"
              value={prodForm.description}
              onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
              className="glass-panel w-full rounded-xl p-3 text-sm"
            />
            <div className="flex flex-wrap gap-3 text-xs">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={prodForm.isVisible}
                  onChange={(e) => setProdForm({ ...prodForm, isVisible: e.target.checked })}
                />
                Visible
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={prodForm.isFeatured}
                  onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                />
                Featured
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={prodForm.isTrending}
                  onChange={(e) => setProdForm({ ...prodForm, isTrending: e.target.checked })}
                />
                Trending
              </label>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn-primary-yellow w-full rounded-xl py-2.5 text-xs font-bold"
            >
              Create Product
            </button>
          </form>

          <div className="glass-panel rounded-3xl p-6 lg:col-span-8">
            <h2 className="mb-4 text-lg font-extrabold text-[var(--text-primary)]">
              Catalog Products ({products.length})
            </h2>
            <div className="max-h-[640px] space-y-3 overflow-y-auto pr-1">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--glass-border)] p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-[var(--text-primary)]">{p.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {p.brand} • {p.category.name} • {p.listings.length} store listing(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleProductFlag(p, "isVisible")}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        p.isVisible
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-amber-500/20 text-amber-400"
                      }`}
                    >
                      {p.isVisible ? (
                        <>
                          <Eye className="mr-1 inline h-3 w-3" />
                          Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="mr-1 inline h-3 w-3" />
                          Hidden
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleProductFlag(p, "isFeatured")}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        p.isFeatured
                          ? "bg-violet-500/20 text-violet-300"
                          : "bg-slate-500/15 text-[var(--text-muted)]"
                      }`}
                    >
                      Featured
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p)}
                      aria-label={`Delete ${p.title}`}
                      className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: CATEGORIES */}
      {tab === "categories" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateCategory}
            className="glass-panel space-y-4 rounded-3xl p-6 lg:col-span-4"
          >
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)]">
              <Plus className="h-5 w-5 text-blue-400" />
              Add Category
            </h2>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={catForm.name}
              onChange={(e) =>
                setCatForm({
                  ...catForm,
                  name: e.target.value,
                  slug: slugify(e.target.value),
                })
              }
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Slug"
              value={catForm.slug}
              onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
              className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Category description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="glass-panel w-full rounded-xl p-3 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="btn-primary-yellow w-full rounded-xl py-2.5 text-xs font-bold"
            >
              Add Category
            </button>
          </form>

          <div className="glass-panel rounded-3xl p-6 lg:col-span-8">
            <h2 className="mb-4 text-lg font-extrabold text-[var(--text-primary)]">
              Categories ({categories.length})
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--glass-border)] p-3.5"
                >
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">{c.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      /{c.slug} • {c.productCount ?? 0} product(s)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c)}
                    aria-label={`Delete ${c.name}`}
                    className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: MAPPINGS & AUTHORIZED FEED IMPORT */}
      {tab === "feeds" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="glass-panel space-y-5 rounded-3xl p-6 lg:col-span-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)]">
              <Link2 className="h-5 w-5 text-cyan-400" />
              Map Product to Store Listing
            </h2>
            <form onSubmit={handleUpsertListing} className="space-y-3.5">
              <select
                value={listingForm.productId}
                onChange={(e) => setListingForm({ ...listingForm, productId: e.target.value })}
                className="glass-panel-strong h-10 w-full rounded-xl px-3 text-sm"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>

              <select
                value={listingForm.storeId}
                onChange={(e) => setListingForm({ ...listingForm, storeId: e.target.value })}
                className="glass-panel-strong h-10 w-full rounded-xl px-3 text-sm"
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <input
                type="url"
                required
                placeholder="Original Store Product URL (https://...)"
                value={listingForm.externalUrl}
                onChange={(e) => setListingForm({ ...listingForm, externalUrl: e.target.value })}
                className="glass-panel h-10 w-full rounded-xl px-3 text-sm"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Current Price (₹)"
                  value={listingForm.currentPrice}
                  onChange={(e) => setListingForm({ ...listingForm, currentPrice: e.target.value })}
                  className="glass-panel h-10 rounded-xl px-3 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="MRP / Original Price"
                  value={listingForm.originalPrice}
                  onChange={(e) => setListingForm({ ...listingForm, originalPrice: e.target.value })}
                  className="glass-panel h-10 rounded-xl px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={listingForm.availability}
                  onChange={(e) => setListingForm({ ...listingForm, availability: e.target.value })}
                  className="glass-panel-strong h-10 rounded-xl px-3 text-sm"
                >
                  <option value="IN_STOCK">In Stock</option>
                  <option value="LIMITED_STOCK">Limited Stock</option>
                  <option value="OUT_OF_STOCK">Out of Stock</option>
                  <option value="PREORDER">Pre-Order</option>
                </select>
                <select
                  value={listingForm.dataSource}
                  onChange={(e) => setListingForm({ ...listingForm, dataSource: e.target.value })}
                  className="glass-panel-strong h-10 rounded-xl px-3 text-sm"
                >
                  <option value="ADMIN_MANAGED">Admin Curated</option>
                  <option value="AUTHORIZED_FEED">Authorized Feed</option>
                  <option value="AFFILIATE_API">Verified Affiliate API</option>
                  <option value="DEMO">Demo Data</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="btn-primary-yellow w-full rounded-xl py-2.5 text-xs font-bold"
              >
                Save Store Price Mapping
              </button>
            </form>

            {/* Current listings for selected product */}
            {listingForm.productId && (
              <div className="border-t border-[var(--glass-border)] pt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Active Mappings for Selected Product
                </p>
                <div className="space-y-2">
                  {products
                    .find((p) => p.id === listingForm.productId)
                    ?.listings.map((l) => (
                      <div
                        key={l.id}
                        className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] px-3 py-2 text-xs"
                      >
                        <span>
                          <strong>{l.store.name}</strong> — {formatPrice(l.currentPrice)} (
                          {l.dataSource})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteListing(l.id)}
                          className="text-rose-400 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          <div className="glass-panel space-y-4 rounded-3xl p-6 lg:col-span-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)]">
              <Upload className="h-5 w-5 text-violet-400" />
              Import Authorized Product Feed (JSON)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Validates store slugs, category slugs, safe URLs, and writes products + store
              listings + price history atomically inside a PostgreSQL transaction.
            </p>
            <textarea
              rows={15}
              value={feedJson}
              onChange={(e) => setFeedJson(e.target.value)}
              className="glass-panel w-full rounded-2xl p-3 font-mono text-xs text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={handleImportFeed}
              disabled={busy}
              className="btn-primary-yellow inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
            >
              <Upload className="h-4 w-4" />
              Run Authorized Feed Import
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
