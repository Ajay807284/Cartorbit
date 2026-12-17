import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/register"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#6C3BCE] hover:underline dark:text-[#FFD84D]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Create Account
      </Link>

      <article className="glass-panel rounded-3xl p-6 sm:p-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--glass-border)] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C3BCE] to-[#8B5CF6] text-[#FFD84D] shadow">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                Privacy Policy
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                CARTORBIT Data Handling &amp; Account Privacy Notice
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#6C3BCE]/25 bg-[#FFF2B8] px-3 py-1 text-[11px] font-bold text-[#32166D] dark:border-[#FFD84D]/30 dark:bg-[#32166D] dark:text-[#FFD84D]">
            Draft — For Legal Review Before Public Launch
          </span>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
          <section>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              1. Information You Provide
            </h2>
            <p className="mt-1.5">
              When creating an account, CARTORBIT collects your required first name, email address,
              and password (stored exclusively as a salted bcrypt hash). Optional profile fields
              such as mobile number, date of birth, gender, and city/state/address are stored only
              if you choose to provide them.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              2. How Information Is Used
            </h2>
            <p className="mt-1.5">
              Account data is used solely to authenticate your session via HTTP-only cookies,
              persist your wishlist and recently viewed products, and personalize your account
              dashboard. Optional personal attributes such as gender or date of birth are never
              displayed publicly and never used to restrict product discovery.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              3. Outbound Merchant Links
            </h2>
            <p className="mt-1.5">
              When you click an outbound store link, CARTORBIT logs an internal click-count metric
              for catalog analytics and opens the official third-party store in your browser.
              Third-party stores operate under their own privacy policies.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              4. Managing or Deleting Your Data
            </h2>
            <p className="mt-1.5">
              You can view, update, or permanently delete your account and associated wishlist and
              recently viewed records at any time from <strong>My Account</strong>. Please have this
              draft policy reviewed by legal counsel prior to public launch.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
