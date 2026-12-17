import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <div className="glass-panel rounded-3xl p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-cyan-400">404</p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
          Destination not found
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          The product, store, or page you&apos;re looking for isn&apos;t in this orbit anymore.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Discover Products
          </Link>
          <Link
            href="/stores"
            className="glass-panel rounded-xl px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
          >
            Explore Stores
          </Link>
        </div>
      </div>
    </div>
  );
}
