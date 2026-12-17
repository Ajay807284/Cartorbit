import React from "react";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export default function TermsPage() {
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
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                Terms and Conditions
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                CARTORBIT Multi-Store Discovery Platform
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
              1. Platform Role &amp; External Shopping Destinations
            </h2>
            <p className="mt-1.5">
              CARTORBIT is a product discovery and multi-store price comparison interface. CARTORBIT
              does not sell products directly, process payments, or fulfill orders. Clicking a store
              or deal button redirects you to the respective third-party merchant website, where that
              merchant&apos;s own terms, pricing, and return policies apply.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              2. Price &amp; Catalog Information
            </h2>
            <p className="mt-1.5">
              Catalog entries marked as <strong>Demo Data</strong> are development placeholders and
              do not represent live merchant offers. Even when authorized affiliate feeds are
              connected, final price and availability must always be verified on the destination
              merchant&apos;s checkout page.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              3. User Accounts &amp; Acceptable Use
            </h2>
            <p className="mt-1.5">
              You are responsible for keeping your account credentials confidential and providing
              accurate registration details. Automated scraping, credential abuse, or attempts to
              bypass platform rate limits or authorization controls are prohibited.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              4. Account Suspension &amp; Deletion
            </h2>
            <p className="mt-1.5">
              You may update your profile details or delete your CARTORBIT account at any time from
              the <strong>My Account</strong> dashboard. Please review these draft terms with legal
              counsel prior to production launch.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
