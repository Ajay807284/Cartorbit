"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Clock,
  Heart,
  Loader2,
  LogOut,
  Settings,
  Shield,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import type { ProductSummaryDTO, UserDTO } from "@/types";
import { ProductCard } from "@/components/catalog/ProductCard";
import { useAuth } from "@/components/providers/AuthProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useToast } from "@/components/providers/ToastProvider";
import {
  COUNTRY_CODES,
  GENDER_OPTIONS,
  INDIAN_STATES_AND_UTS,
} from "@/lib/constants/india";

interface UserDashboardClientProps {
  initialUser: UserDTO;
  wishlistItems: Array<{ id: string; addedAt: string; product: ProductSummaryDTO }>;
  recentlyViewedItems: Array<{ id: string; viewedAt: string; product: ProductSummaryDTO }>;
}

function splitStoredPhone(stored: string | null): { code: string; number: string } {
  if (!stored) return { code: "+91", number: "" };
  const matched = COUNTRY_CODES.find((c) => stored.startsWith(c.code));
  if (matched) {
    return { code: matched.code, number: stored.slice(matched.code.length) };
  }
  return { code: "+91", number: stored.replace(/^\+/, "") };
}

export function UserDashboardClient({
  initialUser,
  wishlistItems,
  recentlyViewedItems,
}: UserDashboardClientProps) {
  const { logout, setAuthUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const tabParam = searchParams.get("tab");
  const urlTab: "wishlist" | "recent" | "settings" =
    tabParam === "recent" ? "recent" : tabParam === "settings" ? "settings" : "wishlist";

  const [tabOverride, setTabOverride] = useState<{
    forParam: string | null;
    value: "wishlist" | "recent" | "settings";
  } | null>(null);
  const tab = tabOverride && tabOverride.forParam === tabParam ? tabOverride.value : urlTab;
  const setTab = (value: "wishlist" | "recent" | "settings") =>
    setTabOverride({ forParam: tabParam, value });

  const parsedPhone = useMemo(
    () => splitStoredPhone(initialUser.mobileNumber),
    [initialUser.mobileNumber]
  );

  const [firstName, setFirstName] = useState(initialUser.firstName || initialUser.name);
  const [countryCode, setCountryCode] = useState(parsedPhone.code);
  const [mobileNumber, setMobileNumber] = useState(parsedPhone.number);
  const [dateOfBirth, setDateOfBirth] = useState(initialUser.dateOfBirth ?? "");
  const [gender, setGender] = useState(initialUser.gender ?? "");
  const [address, setAddress] = useState(initialUser.address ?? "");
  const [city, setCity] = useState(initialUser.city ?? "");
  const [state, setState] = useState(initialUser.state ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  const todayMax = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        firstName: firstName.trim(),
        countryCode,
        mobileNumber: mobileNumber.trim() || null,
        dateOfBirth: dateOfBirth || null,
        gender: gender || null,
        address: address.trim() || null,
        city: city.trim() || null,
        state: state || null,
        preferredTheme: theme,
      };
      if (newPassword.trim()) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.error?.message ?? "Failed to update settings", { variant: "error" });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setAuthUser(json.data.user);
      showToast("Profile settings updated", { variant: "success" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletePassword) {
      showToast("Please enter your password to confirm account deletion", { variant: "error" });
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.error?.message ?? "Could not delete account", { variant: "error" });
        return;
      }
      setAuthUser(null);
      showToast("Your account has been permanently deleted", { variant: "info" });
      router.replace("/");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="glass-panel flex flex-col justify-between gap-6 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C3BCE] via-[#8B5CF6] to-[#FFD84D] text-xl font-extrabold text-white shadow-lg">
            {firstName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">{firstName}</h1>
              <span className="rounded-full border border-[#6C3BCE]/30 bg-[#6C3BCE]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#6C3BCE] dark:border-[#FFD84D]/35 dark:bg-[#FFD84D]/15 dark:text-[#FFD84D]">
                {initialUser.role}
              </span>
            </div>
            <p className="text-sm text-[var(--text-muted)]">{initialUser.email}</p>
            {city && state && (
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {city}, {state}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {initialUser.role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-[#6C3BCE]/30 bg-[#6C3BCE]/12 px-4 py-2.5 text-xs font-bold text-[#6C3BCE] hover:bg-[#6C3BCE]/20 dark:border-[#FFD84D]/35 dark:bg-[#FFD84D]/15 dark:text-[#FFD84D]"
            >
              <Shield className="h-4 w-4" />
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="glass-panel inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-rose-500 hover:border-rose-400/50"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("wishlist")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            tab === "wishlist"
              ? "btn-primary-purple"
              : "glass-panel text-[var(--text-secondary)]"
          }`}
        >
          <Heart className="h-4 w-4" />
          Wishlist ({wishlistItems.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("recent")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            tab === "recent"
              ? "btn-primary-purple"
              : "glass-panel text-[var(--text-secondary)]"
          }`}
        >
          <Clock className="h-4 w-4" />
          Recently Viewed ({recentlyViewedItems.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("settings")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            tab === "settings"
              ? "btn-primary-purple"
              : "glass-panel text-[var(--text-secondary)]"
          }`}
        >
          <Settings className="h-4 w-4" />
          Profile &amp; Settings
        </button>
      </div>

      {tab === "wishlist" && (
        <section>
          {wishlistItems.length === 0 ? (
            <div className="glass-panel rounded-3xl py-14 text-center">
              <Heart className="mx-auto h-9 w-9 text-[var(--text-muted)]" />
              <p className="mt-3 text-base font-bold text-[var(--text-primary)]">
                No saved products yet
              </p>
              <Link
                href="/products"
                className="btn-primary-yellow mt-4 inline-block rounded-xl px-4 py-2 text-xs font-bold"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {wishlistItems.map((item) => (
                <ProductCard key={item.id} product={item.product} />
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "recent" && (
        <section>
          {recentlyViewedItems.length === 0 ? (
            <div className="glass-panel rounded-3xl py-14 text-center">
              <Clock className="mx-auto h-9 w-9 text-[var(--text-muted)]" />
              <p className="mt-3 text-base font-bold text-[var(--text-primary)]">
                No recently viewed items yet
              </p>
              <Link
                href="/products"
                className="btn-primary-yellow mt-4 inline-block rounded-xl px-4 py-2 text-xs font-bold"
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recentlyViewedItems.map((item) => (
                <ProductCard key={item.id} product={item.product} />
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "settings" && (
        <section className="space-y-6">
          <div className="glass-panel max-w-3xl rounded-3xl p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-2">
              <UserIcon className="h-5 w-5 text-[#6C3BCE] dark:text-[#FFD84D]" />
              <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                My Profile &amp; Account Settings
              </h2>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-firstName"
                    className="text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    First Name
                  </label>
                  <input
                    id="profile-firstName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="glass-panel mt-1.5 h-11 w-full rounded-xl px-4 text-sm text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-mobile"
                    className="text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Mobile Number
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="glass-panel-strong h-11 w-32 shrink-0 rounded-xl px-2.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      id="profile-mobile"
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="9876543210"
                      className="glass-panel h-11 w-full rounded-xl px-3.5 text-sm text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-dob"
                    className="text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Date of Birth
                  </label>
                  <input
                    id="profile-dob"
                    type="date"
                    max={todayMax}
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="glass-panel mt-1.5 h-11 w-full rounded-xl px-4 text-sm text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-gender"
                    className="text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Gender
                  </label>
                  <select
                    id="profile-gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="glass-panel-strong mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                  >
                    {GENDER_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="profile-address"
                    className="text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Address
                  </label>
                  <textarea
                    id="profile-address"
                    rows={2}
                    maxLength={300}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, apartment, landmark"
                    className="glass-panel mt-1.5 w-full rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-city"
                    className="text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    City
                  </label>
                  <input
                    id="profile-city"
                    type="text"
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="glass-panel mt-1.5 h-11 w-full rounded-xl px-4 text-sm text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-state"
                    className="text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    State / Union Territory
                  </label>
                  <select
                    id="profile-state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="glass-panel-strong mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                  >
                    <option value="">Select state or UT</option>
                    {INDIAN_STATES_AND_UTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Theme Preference
                </label>
                <div className="mt-1.5 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={`rounded-xl px-4 py-2 text-xs font-bold ${
                      theme === "dark"
                        ? "btn-primary-purple"
                        : "glass-panel text-[var(--text-secondary)]"
                    }`}
                  >
                    Deep Purple Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={`rounded-xl px-4 py-2 text-xs font-bold ${
                      theme === "light"
                        ? "btn-primary-yellow"
                        : "glass-panel text-[var(--text-secondary)]"
                    }`}
                  >
                    Warm Cream Light
                  </button>
                </div>
              </div>

              <div className="border-t border-[var(--glass-border)] pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Change Password (Optional)
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="glass-panel h-11 rounded-xl px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (8+ chars)"
                    className="glass-panel h-11 rounded-xl px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-primary-yellow inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </button>
            </form>
          </div>

          {/* Account Deletion */}
          <div className="glass-panel max-w-3xl rounded-3xl border-rose-500/30 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                <div>
                  <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                    Delete Account
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Permanently remove your CARTORBIT account, saved wishlist, and recently viewed
                    history.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{deleteOpen ? "Cancel" : "Request Account Deletion"}</span>
              </button>
            </div>

            {deleteOpen && (
              <form
                onSubmit={handleDeleteAccount}
                className="mt-4 flex flex-col gap-3 border-t border-[var(--glass-border)] pt-4 sm:flex-row"
              >
                <input
                  type="password"
                  required
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Confirm your current password"
                  className="glass-panel h-10 flex-1 rounded-xl px-4 text-sm text-[var(--text-primary)] focus:border-rose-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={deleting}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-60"
                >
                  {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Permanently Delete</span>
                </button>
              </form>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
