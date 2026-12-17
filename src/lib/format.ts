export function formatPrice(amount: number | string | null | undefined, currency = "INR"): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return "Price unavailable";
  }
  const num = Number(amount);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatRelativeDate(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export function formatStoreCategoryLabel(cat: string): string {
  const map: Record<string, string> = {
    GENERAL: "General Shopping",
    FASHION: "Fashion & Lifestyle",
    ELECTRONICS: "Electronics",
    BEAUTY: "Beauty & Personal Care",
    SPECIALTY: "Specialty",
  };
  return map[cat] ?? cat;
}

export function formatAvailabilityLabel(status: string): string {
  const map: Record<string, string> = {
    IN_STOCK: "In Stock",
    LIMITED_STOCK: "Limited Stock",
    OUT_OF_STOCK: "Out of Stock",
    PREORDER: "Pre-Order",
    UNKNOWN: "Check Store",
  };
  return map[status] ?? "Check Store";
}

export function formatDataSourceLabel(source: string): string {
  const map: Record<string, string> = {
    DEMO: "Demo Data",
    ADMIN_MANAGED: "Admin Curated",
    AFFILIATE_API: "Verified Affiliate API",
    AUTHORIZED_FEED: "Authorized Feed",
  };
  return map[source] ?? source;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
