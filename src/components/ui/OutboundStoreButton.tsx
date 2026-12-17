"use client";

import React from "react";
import { ExternalLink } from "lucide-react";

function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function OutboundStoreButton({
  href,
  label = "Visit Store",
  productId,
  storeId,
  listingId,
  className = "",
  variant = "primary",
}: {
  href: string;
  label?: string;
  productId?: string;
  storeId?: string;
  listingId?: string;
  className?: string;
  variant?: "primary" | "glass";
}) {
  const safeHref = isSafeExternalUrl(href) ? href : "#";

  const handleClick = () => {
    if (productId && storeId) {
      const payload = JSON.stringify({ productId, storeId, listingId });
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        navigator.sendBeacon(
          "/api/analytics/click",
          new Blob([payload], { type: "application/json" })
        );
      } else {
        fetch("/api/analytics/click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    }
  };

  const baseStyles =
    variant === "primary"
      ? "btn-primary-yellow"
      : "glass-panel text-[var(--text-primary)] hover:border-[#6C3BCE]/50";

  return (
    <a
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${baseStyles} ${className}`}
    >
      <span>{label}</span>
      <ExternalLink className="h-4 w-4 shrink-0" />
    </a>
  );
}
