"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Info, Loader2, Lock, Mail, Sparkles } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { BrandLogo } from "@/components/ui/BrandLogo";

function getSafeRedirect(raw: string | null): string {
  if (!raw) return "/";
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return "/";
}

function LoginFormContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotNote, setShowForgotNote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setAuthUser } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = getSafeRedirect(searchParams.get("redirect"));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, rememberMe }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const message = json?.error?.message ?? "Invalid email or password.";
        setError(message);
        showToast("Sign in failed", { description: message, variant: "error" });
        return;
      }

      setAuthUser(json.data.user);
      showToast("Welcome back to CARTORBIT!", { variant: "success" });
      router.push(redirectTarget);
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center px-4 py-12">
      <div className="glass-panel-strong relative w-full overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#FFD84D]/30 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-[#8B5CF6]/20 blur-2xl"
        />

        <div className="relative mb-6 text-center">
          <div className="mx-auto mb-3 flex w-fit items-center gap-2">
            <BrandLogo className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
            Sign In to CARTORBIT
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Access your saved wishlist, profile, and recently viewed products.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-200"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="text-xs font-semibold text-[var(--text-secondary)]">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="glass-panel h-11 w-full rounded-xl pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-semibold text-[var(--text-secondary)]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowForgotNote((prev) => !prev)}
                className="text-xs font-semibold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="glass-panel h-11 w-full rounded-xl pl-10 pr-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {showForgotNote && (
            <div className="flex items-start gap-2 rounded-xl border border-[#6C3BCE]/25 bg-[#F0E9FF]/80 p-3 text-xs text-[var(--text-secondary)] dark:border-[#FFD84D]/25 dark:bg-[#32166D]/60">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#6C3BCE] dark:text-[#FFD84D]" />
              <span>
                Email password-reset delivery is not enabled in this environment yet. You can change
                your password anytime from <strong>My Account</strong> once signed in.
              </span>
            </div>
          )}

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-[#6C3BCE]/40 accent-[#6C3BCE]"
            />
            <span>Remember me for 7 days</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary-yellow flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{submitting ? "Signing in..." : "Login"}</span>
          </button>
        </form>

        {process.env.NODE_ENV === "development" && (
          <div className="mt-6 rounded-2xl border border-[#6C3BCE]/25 bg-[#F0E9FF]/80 p-3.5 text-xs text-[var(--text-secondary)] dark:border-[#FFD84D]/25 dark:bg-[#32166D]/50">
            <p className="flex items-center gap-1.5 font-bold text-[#6C3BCE] dark:text-[#FFD84D]">
              <Sparkles className="h-3.5 w-3.5" />
              Local Development Demo Accounts
            </p>
            <div className="mt-2 space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setEmail("demo@cartorbit.dev");
                  setPassword("Demo@1234");
                }}
                className="block w-full rounded-lg bg-white/70 px-2.5 py-1.5 text-left hover:bg-[#FFF2B8]/70 dark:bg-[#221147]/70 dark:hover:bg-[#32166D]"
              >
                User: <strong>demo@cartorbit.dev</strong> / <code>Demo@1234</code>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@cartorbit.dev");
                  setPassword("Admin@1234");
                }}
                className="block w-full rounded-lg bg-white/70 px-2.5 py-1.5 text-left hover:bg-[#FFF2B8]/70 dark:bg-[#221147]/70 dark:hover:bg-[#32166D]"
              >
                Admin: <strong>admin@cartorbit.dev</strong> / <code>Admin@1234</code>
              </button>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
          New to CARTORBIT?{" "}
          <Link
            href={
              redirectTarget !== "/"
                ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
                : "/register"
            }
            className="font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[78vh] max-w-md items-center justify-center px-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#6C3BCE]" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
