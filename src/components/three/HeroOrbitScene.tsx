"use client";

import React, { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Sparkles, Store, Tag, TrendingDown } from "lucide-react";

const HeroOrbitCanvas = dynamic(() => import("./HeroOrbitCanvas"), {
  ssr: false,
  loading: () => <HeroFallbackVisual />,
});

function HeroFallbackVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="absolute h-64 w-64 rounded-full bg-gradient-to-tr from-[#6C3BCE]/30 via-[#8B5CF6]/25 to-[#FFD84D]/35 blur-3xl" />
      <div className="relative h-60 w-60 rounded-full border border-[#6C3BCE]/35 p-6">
        <div className="flex h-full w-full items-center justify-center rounded-full border border-dashed border-[#FFD84D]/70 bg-gradient-to-br from-[#6C3BCE]/25 to-[#FFD84D]/20 backdrop-blur-xl">
          <div className="text-center">
            <Sparkles className="mx-auto h-10 w-10 text-[#6C3BCE] dark:text-[#FFD84D]" />
            <p className="mt-2 text-xs font-bold uppercase tracking-widest text-[#32166D] dark:text-[#FFF2B8]">
              Cartorbit Core
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function subscribeMedia(callback: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  const smallMql = window.matchMedia("(max-width: 767px)");
  mql.addEventListener("change", callback);
  smallMql.addEventListener("change", callback);
  return () => {
    mql.removeEventListener("change", callback);
    smallMql.removeEventListener("change", callback);
  };
}

function getWebGLSupportSnapshot(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}

function getIsMobileSnapshot(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}

export function HeroOrbitScene() {
  const canRender3D = useSyncExternalStore(
    subscribeMedia,
    getWebGLSupportSnapshot,
    () => false
  );
  const isMobile = useSyncExternalStore(
    subscribeMedia,
    getIsMobileSnapshot,
    () => false
  );

  return (
    <div className="relative h-[320px] w-full sm:h-[400px] lg:h-[460px]">
      {canRender3D ? <HeroOrbitCanvas lowPower={isMobile} /> : <HeroFallbackVisual />}

      {/* Floating Glass Metric Pills */}
      <div className="glass-panel pointer-events-none absolute left-2 top-6 hidden rounded-2xl px-3.5 py-2.5 sm:flex sm:items-center sm:gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#6C3BCE]/15 text-[#6C3BCE] dark:bg-[#8B5CF6]/25 dark:text-[#FFD84D]">
          <Store className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Connected Destinations</p>
          <p className="text-xs font-bold text-[var(--text-primary)]">14+ Major Stores</p>
        </div>
      </div>

      <div className="glass-panel pointer-events-none absolute bottom-8 right-2 hidden rounded-2xl px-3.5 py-2.5 sm:flex sm:items-center sm:gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFD84D]/35 text-[#32166D] dark:bg-[#FFD84D]/20 dark:text-[#FFD84D]">
          <TrendingDown className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Unified Price Matrix</p>
          <p className="text-xs font-bold text-[var(--text-primary)]">Multi-Store Compare</p>
        </div>
      </div>

      <div className="glass-panel pointer-events-none absolute right-6 top-10 hidden rounded-full px-3 py-1.5 md:flex md:items-center md:gap-1.5">
        <Tag className="h-3.5 w-3.5 text-[#6C3BCE] dark:text-[#FFD84D]" />
        <span className="text-xs font-semibold text-[var(--text-primary)]">Direct Store Redirects</span>
      </div>
    </div>
  );
}
