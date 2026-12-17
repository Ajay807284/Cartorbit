"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Clock,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Shield,
  Sun,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { GlobalSearchBar } from "@/components/layout/GlobalSearchBar";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/stores", label: "Explore Stores" },
  { href: "/categories", label: "Categories" },
  { href: "/products", label: "Price Comparison" },
  { href: "/deals", label: "Deals" },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, wishlistIds, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const firstName = user?.firstName || user?.name.split(" ")[0] || "";
  const initials = firstName ? firstName.slice(0, 2).toUpperCase() : "U";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchModalOpen(false);
        setMobileOpen(false);
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header className="glass-nav sticky top-0 z-40 w-full">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <BrandLogo className="h-8 w-8 sm:h-9 sm:w-9" />
            <div>
              <span className="text-base font-extrabold tracking-tight text-[var(--text-primary)] sm:text-lg">
                CART<span className="text-gradient">ORBIT</span>
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {navLinks.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    active
                      ? "bg-[#6C3BCE]/15 text-[#6C3BCE] ring-1 ring-[#6C3BCE]/25 dark:bg-[#FFD84D]/15 dark:text-[#FFD84D] dark:ring-[#FFD84D]/30"
                      : "text-[var(--text-secondary)] hover:bg-[#6C3BCE]/8 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Open global search"
              className="glass-panel flex h-9 items-center gap-2 rounded-xl px-2.5 text-xs font-medium text-[var(--text-muted)] transition hover:border-[#6C3BCE]/45 hover:text-[var(--text-primary)] sm:h-10 sm:px-3"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border border-[var(--glass-border)] px-1.5 py-0.5 text-[10px] lg:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="glass-panel flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:border-[#6C3BCE]/45 hover:text-[#6C3BCE] sm:h-10 sm:w-10 dark:hover:text-[#FFD84D]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="glass-panel relative flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:border-[#6C3BCE]/45 hover:text-[#6C3BCE] sm:h-10 sm:w-10 dark:hover:text-[#FFD84D]"
            >
              <Heart className="h-4 w-4" />
              {wishlistIds.size > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FFD84D] px-1 text-[10px] font-bold text-[#24163B] shadow">
                  {wishlistIds.size}
                </span>
              )}
            </Link>

            {/* Account / Profile Dropdown */}
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-label={user ? `Account menu for ${firstName}` : "Open account menu"}
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                className="glass-panel group flex h-9 items-center gap-1.5 rounded-xl px-2 text-xs font-bold text-[#6C3BCE] transition-all duration-200 hover:border-[#6C3BCE]/50 hover:shadow-[0_0_18px_-4px_rgba(255,216,77,0.7)] active:scale-95 sm:h-10 sm:gap-2 sm:px-2.5 dark:text-[#FFD84D]"
              >
                {user ? (
                  <>
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#6C3BCE] to-[#8B5CF6] text-[10px] font-extrabold text-[#FFD84D]">
                      {initials}
                    </span>
                    <span className="hidden max-w-[90px] truncate text-[var(--text-primary)] sm:inline">
                      {firstName}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform ${
                        accountMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </>
                ) : (
                  <>
                    <User className="h-4 w-4 text-[#6C3BCE] transition-transform group-hover:scale-110 dark:text-[#FFD84D]" />
                    <span className="hidden text-[var(--text-primary)] sm:inline">Account</span>
                  </>
                )}
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  className="glass-panel-strong absolute right-0 top-[calc(100%+8px)] z-50 w-60 rounded-2xl p-2 shadow-2xl"
                >
                  {user ? (
                    <>
                      <div className="mb-1.5 border-b border-[var(--glass-border)] px-3 py-2">
                        <p className="truncate text-sm font-extrabold text-[var(--text-primary)]">
                          {firstName}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[#6C3BCE]/12 dark:hover:bg-[#FFD84D]/12"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
                        <span>My Account</span>
                      </Link>
                      <Link
                        href="/wishlist"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[#6C3BCE]/12 dark:hover:bg-[#FFD84D]/12"
                      >
                        <span className="flex items-center gap-2.5">
                          <Heart className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
                          <span>My Wishlist</span>
                        </span>
                        {wishlistIds.size > 0 && (
                          <span className="rounded-full bg-[#FFD84D] px-1.5 py-0.5 text-[10px] font-bold text-[#24163B]">
                            {wishlistIds.size}
                          </span>
                        )}
                      </Link>
                      <Link
                        href="/dashboard?tab=recent"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[#6C3BCE]/12 dark:hover:bg-[#FFD84D]/12"
                      >
                        <Clock className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
                        <span>Recently Viewed</span>
                      </Link>
                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          role="menuitem"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#6C3BCE] transition hover:bg-[#6C3BCE]/12 dark:text-[#FFD84D] dark:hover:bg-[#FFD84D]/12"
                        >
                          <Shield className="h-4 w-4" />
                          <span>Admin Console</span>
                        </Link>
                      )}
                      <div className="mt-1.5 border-t border-[var(--glass-border)] pt-1.5">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            void logout();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-1">
                      <Link
                        href="/login"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] transition hover:bg-[#6C3BCE]/12 dark:hover:bg-[#FFD84D]/12"
                      >
                        <LogIn className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
                        <span>Login</span>
                      </Link>
                      <Link
                        href="/register"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="btn-primary-yellow flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold"
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>Create Account</span>
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="glass-panel flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-primary)] sm:h-10 sm:w-10 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <div className="border-t border-[var(--glass-border)] px-4 pb-5 pt-3 lg:hidden">
            <div className="flex flex-col gap-1.5">
              {navLinks.map((link) => {
                const active =
                  link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? "bg-[#6C3BCE]/15 text-[#6C3BCE] dark:bg-[#FFD84D]/15 dark:text-[#FFD84D]"
                        : "text-[var(--text-secondary)] hover:bg-[#6C3BCE]/10"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[#6C3BCE]/10"
              >
                My Wishlist ({wishlistIds.size})
              </Link>
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[#6C3BCE]/10"
                  >
                    <User className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
                    My Account ({firstName})
                  </Link>
                  <Link
                    href="/dashboard?tab=recent"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[#6C3BCE]/10"
                  >
                    <Clock className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
                    Recently Viewed
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#6C3BCE] hover:bg-[#6C3BCE]/10 dark:text-[#FFD84D]"
                    >
                      <Shield className="h-4 w-4" />
                      Admin Control Center
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void logout();
                    }}
                    className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-rose-500 hover:bg-rose-500/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="glass-panel rounded-xl py-2.5 text-center text-sm font-semibold"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary-yellow rounded-xl py-2.5 text-center text-sm font-bold"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      {searchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#14092B]/70 px-4 pt-20 backdrop-blur-sm"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="glass-panel-strong w-full max-w-2xl rounded-3xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Global Discovery Search
              </span>
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <GlobalSearchBar
              autoFocus
              onNavigate={() => setSearchModalOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
