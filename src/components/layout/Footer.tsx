import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandLogo className="h-9 w-9" />
              <span className="text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
                CART<span className="text-gradient">ORBIT</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              One universe for multi-store e-commerce discovery and transparent price comparison.
              Explore products across leading Indian shopping destinations and complete checkout
              directly on the official store.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link href="/stores" className="hover:text-blue-400">
                  Shopping Platforms
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-blue-400">
                  Discover Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-blue-400">
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-blue-400">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Store Verticals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link href="/stores?category=GENERAL" className="hover:text-blue-400">
                  General Shopping
                </Link>
              </li>
              <li>
                <Link href="/stores?category=FASHION" className="hover:text-blue-400">
                  Fashion &amp; Lifestyle
                </Link>
              </li>
              <li>
                <Link href="/stores?category=ELECTRONICS" className="hover:text-blue-400">
                  Electronics Specialists
                </Link>
              </li>
              <li>
                <Link href="/stores?category=BEAUTY" className="hover:text-blue-400">
                  Beauty &amp; Personal Care
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Account &amp; Transparency
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link href="/dashboard" className="hover:text-blue-400">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-blue-400">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-blue-400">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-blue-400">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--glass-border)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} CARTORBIT. External purchases occur on the
            respective official merchant websites.
          </p>
          <p>
            Data Notice: Entries labeled{" "}
            <span className="font-semibold text-[#6C3BCE] dark:text-[#FFD84D]">Demo Data</span>{" "}
            are local development records until authorized affiliate feeds are connected.
          </p>
        </div>
      </div>
    </footer>
  );
}
