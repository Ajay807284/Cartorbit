"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  COUNTRY_CODES,
  GENDER_OPTIONS,
  INDIAN_STATES_AND_UTS,
} from "@/lib/constants/india";

function getSafeRedirect(raw: string | null): string {
  if (!raw) return "/";
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return "/";
}

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  barClass: string;
} {
  if (!password) {
    return { score: 0, label: "Enter a password", barClass: "bg-slate-300" };
  }
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score++;

  if (score <= 1) return { score: 1, label: "Weak", barClass: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", barClass: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Good", barClass: "bg-[#8B5CF6]" };
  return { score: 4, label: "Strong", barClass: "bg-emerald-500" };
}

function RegisterFormContent() {
  const [firstName, setFirstName] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { setAuthUser } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = getSafeRedirect(searchParams.get("redirect"));

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const validateClient = (): boolean => {
    const errs: Record<string, string> = {};
    const trimmedName = firstName.trim();
    if (trimmedName.length < 2 || !/^[A-Za-z][A-Za-z\s'.-]*$/.test(trimmedName)) {
      errs.firstName = "First name must be at least 2 letters.";
    }
    if (mobileNumber.trim()) {
      const digits = mobileNumber.replace(/[\s\-().]/g, "");
      if (!/^\d+$/.test(digits)) {
        errs.mobileNumber = "Mobile number must contain digits only.";
      } else if (countryCode === "+91" && !/^[6-9]\d{9}$/.test(digits)) {
        errs.mobileNumber = "Enter a valid 10-digit Indian mobile number.";
      } else if (digits.length < 7 || digits.length > 15) {
        errs.mobileNumber = "Enter a valid 7 to 15 digit mobile number.";
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Valid email address is required.";
    }
    const today = new Date().toISOString().slice(0, 10);
    if (dateOfBirth && dateOfBirth > today) {
      errs.dateOfBirth = "Date of birth cannot be in the future.";
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      errs.password = "Password must be 8+ characters and include both letters and numbers.";
    }
    if (confirmPassword !== password) {
      errs.confirmPassword = "Passwords do not match.";
    }
    if (!acceptTerms) {
      errs.acceptTerms = "You must accept the Terms and Conditions and Privacy Policy.";
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError(Object.values(errs)[0]);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          countryCode,
          mobileNumber: mobileNumber.trim(),
          email: email.trim(),
          dateOfBirth,
          gender,
          address: address.trim(),
          city: city.trim(),
          state,
          password,
          confirmPassword,
          acceptTerms,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        const message = json?.error?.message ?? "Unable to complete registration.";
        setError(message);
        if (json?.error?.details && typeof json.error.details === "object") {
          const parsedDetails: Record<string, string> = {};
          for (const [k, v] of Object.entries(json.error.details as Record<string, unknown>)) {
            if (Array.isArray(v) && typeof v[0] === "string") {
              parsedDetails[k] = v[0];
            }
          }
          setFieldErrors(parsedDetails);
        }
        showToast("Registration failed", { description: message, variant: "error" });
        return;
      }

      // Immediately hydrate AuthProvider session and redirect to homepage (no second login required)
      setAuthUser(json.data.user);
      showToast(`Welcome to CARTORBIT, ${json.data.user.firstName || firstName.trim()}!`, {
        description: "Your account is created and you are signed in.",
        variant: "success",
      });
      router.push(redirectTarget);
      router.refresh();
    } catch {
      setError("Network error during registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="glass-panel-strong relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#FFD84D]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[#8B5CF6]/20 blur-3xl"
        />

        <div className="relative mb-8 text-center">
          <div className="mx-auto mb-3 flex w-fit items-center gap-2">
            <BrandLogo className="h-11 w-11" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            CREATE YOUR CARTORBIT ACCOUNT
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--text-muted)]">
            Join CARTORBIT and discover your favourite shopping destinations in one place.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative space-y-8" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-200"
            >
              {error}
            </div>
          )}

          {/* SECTION A — PERSONAL INFORMATION */}
          <section className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-[var(--glass-border)] pb-3">
              <User className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                Personal Information
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="firstName"
                  className="text-xs font-semibold text-[var(--text-secondary)]"
                >
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="firstName"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Aarav"
                  className="glass-panel mt-1.5 h-11 w-full rounded-xl px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
                />
                {fieldErrors.firstName && (
                  <p className="mt-1 text-[11px] font-medium text-rose-500">
                    {fieldErrors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Email Address <span className="text-rose-500">*</span>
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
                {fieldErrors.email && (
                  <p className="mt-1 text-[11px] font-medium text-rose-500">{fieldErrors.email}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="mobileNumber"
                  className="text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Mobile Number <span className="text-[var(--text-muted)]">(Optional)</span>
                </label>
                <div className="mt-1.5 flex gap-2">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="glass-panel-strong h-11 w-36 shrink-0 rounded-xl px-3 text-xs font-semibold text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <div className="relative flex-1">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      id="mobileNumber"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="9876543210"
                      className="glass-panel h-11 w-full rounded-xl pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
                    />
                  </div>
                </div>
                {fieldErrors.mobileNumber && (
                  <p className="mt-1 text-[11px] font-medium text-rose-500">
                    {fieldErrors.mobileNumber}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="dateOfBirth"
                  className="text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Date of Birth <span className="text-[var(--text-muted)]">(Optional)</span>
                </label>
                <div className="relative mt-1.5">
                  <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    id="dateOfBirth"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="glass-panel h-11 w-full rounded-xl pl-10 pr-4 text-sm text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                  />
                </div>
                {fieldErrors.dateOfBirth && (
                  <p className="mt-1 text-[11px] font-medium text-rose-500">
                    {fieldErrors.dateOfBirth}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gender"
                  className="text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Gender <span className="text-[var(--text-muted)]">(Optional)</span>
                </label>
                <select
                  id="gender"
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
            </div>
          </section>

          {/* SECTION B — ADDRESS INFORMATION */}
          <section className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--glass-border)] pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                  Address Information
                </h2>
              </div>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">Optional</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="address"
                  className="text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Address
                </label>
                <textarea
                  id="address"
                  rows={2}
                  maxLength={300}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Apartment, street, landmark (optional)"
                  className="glass-panel mt-1.5 w-full rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="city" className="text-xs font-semibold text-[var(--text-secondary)]">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  maxLength={80}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="glass-panel mt-1.5 h-11 w-full rounded-xl px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="state"
                  className="text-xs font-semibold text-[var(--text-secondary)]"
                >
                  State / Union Territory
                </label>
                <select
                  id="state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="glass-panel-strong mt-1.5 h-11 w-full rounded-xl px-3.5 text-sm text-[var(--text-primary)] focus:border-[#6C3BCE] focus:outline-none"
                >
                  <option value="">Select state or UT (optional)</option>
                  {INDIAN_STATES_AND_UTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* SECTION C — ACCOUNT SECURITY */}
          <section className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-[var(--glass-border)] pb-3">
              <ShieldCheck className="h-4 w-4 text-[#6C3BCE] dark:text-[#FFD84D]" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                Account Security
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="password"
                  className="text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars, letter & number"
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

                {/* Password Strength Meter */}
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          strength.score >= step ? strength.barClass : "bg-[#6C3BCE]/15"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">
                    Strength: <span className="font-bold">{strength.label}</span>
                  </p>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-[11px] font-medium text-rose-500">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="glass-panel h-11 w-full rounded-xl pl-10 pr-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#6C3BCE] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-[11px] font-medium text-rose-500">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* TERMS & CONDITIONS */}
          <div className="space-y-1.5">
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#6C3BCE]/20 bg-[#F0E9FF]/50 p-4 text-xs leading-relaxed text-[var(--text-secondary)] dark:border-[#FFD84D]/25 dark:bg-[#32166D]/45">
              <input
                id="acceptTerms"
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#6C3BCE]/50 accent-[#6C3BCE]"
              />
              <span>
                I have read and agree to the{" "}
                <Link
                  href="/terms"
                  className="font-bold text-[#6C3BCE] underline hover:text-[#32166D] dark:text-[#FFD84D]"
                >
                  Terms and Conditions
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-bold text-[#6C3BCE] underline hover:text-[#32166D] dark:text-[#FFD84D]"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {fieldErrors.acceptTerms && (
              <p className="px-1 text-[11px] font-semibold text-rose-500">
                {fieldErrors.acceptTerms}
              </p>
            )}
          </div>

          {/* PRIMARY CTA */}
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary-purple flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#FFD84D]/60 text-sm font-extrabold tracking-wide shadow-[0_12px_32px_-8px_rgba(108,59,206,0.55)] transition hover:scale-[1.01] hover:shadow-[0_14px_34px_-6px_rgba(255,216,77,0.45)] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin text-[#FFD84D]" />}
            <span className="text-[#FFD84D]">
              {submitting ? "CREATING ACCOUNT..." : "CREATE MY ACCOUNT"}
            </span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
          Already have an account?{" "}
          <Link
            href={
              redirectTarget !== "/"
                ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                : "/login"
            }
            className="font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[78vh] max-w-3xl items-center justify-center px-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#6C3BCE]" />
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
