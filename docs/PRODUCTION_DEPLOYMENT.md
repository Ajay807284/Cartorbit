# CARTORBIT — Production Deployment & Operations Guide

## 1. Deployment Pipeline Architecture

CARTORBIT separates **application builds** from **production database migrations**:

- **Vercel Build (`vercel.json`)**: Pins serverless functions to Singapore (`sin1`), disables automatic Vercel Git deployments on `main` (`git.deploymentEnabled.main = false`) while preserving Preview deployments, and runs `npm run build` (`prisma generate && next build`) only. Preview and Production builds never execute `prisma migrate deploy`.
- **Controlled CI/CD Release (`.github/workflows/production-deploy.yml`)**:
  - Triggered only on `push` to `main` (or manual `workflow_dispatch`), with `migrate-production` and `deploy-production` strictly gated to `refs/heads/main`.
  - Concurrency lock (`cartorbit-production-release`, `cancel-in-progress: false`) prevents concurrent migration executions.
  - **Stage 1 (`quality-and-build`)**: `prisma validate`, `prisma generate`, `tsc --noEmit`, `eslint`, `vitest`, and `next build`.
  - **Stage 2 (`migrate-production`)**: Scoped to GitHub `production` environment; runs `npm run env:check`, `prisma migrate status`, and `prisma migrate deploy` against Production `DATABASE_URL` / `DIRECT_URL`. **Never runs `prisma seed`.**
  - **Stage 3 (`deploy-production`)**: Runs `vercel pull`, `vercel build --prod`, and `vercel deploy --prebuilt --prod` **only after** `migrate-production` succeeds.

---

## 2. Database Environment Isolation

Keep three strictly isolated PostgreSQL databases:

| Environment | Purpose | Vercel / CI Scope |
| :--- | :--- | :--- |
| **Local Development** | Local `.env` (`127.0.0.1:5432/cartorbit`) | Developer workstation only |
| **Preview / Staging** | Isolated Neon branch or staging Postgres | Vercel `Preview` environment variables only |
| **Production** | Dedicated Production Postgres (pooled `DATABASE_URL` + direct `DIRECT_URL`) | Vercel `Production` & GitHub `production` environment secrets only |

Preview deployments must **never** share `DATABASE_URL` or `DIRECT_URL` with Production.

---

## 3. Required Environment Variables

Generate `AUTH_SECRET` (32+ chars):
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

| Variable | Required | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | Yes | Pooled PostgreSQL URL (`?pgbouncer=true&connection_limit=1` on serverless) |
| `DIRECT_URL` | Yes | Direct non-pooled PostgreSQL URL for `prisma migrate deploy` |
| `AUTH_SECRET` | Yes | Strong 32+ character random secret (placeholder rejected in production) |
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical `https://` origin (enables `Secure` cookies & HSTS) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Yes (Production) | Shared Upstash Redis REST rate-limiting backend across serverless instances (required when `NODE_ENV=production`) |
| `AMAZON_PAAPI_*`, `FLIPKART_AFFILIATE_*`, `CUELINKS_API_KEY`, `EARNKARO_API_TOKEN` | Optional | Authorized affiliate API feeds |

---

## 4. Distributed Rate Limiting

[rate-limit.ts](file:///c:/Users/mkaja/OneDrive/Desktop/Cartorbit/src/lib/rate-limit.ts) uses `checkDistributedRateLimit()`:
- When `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set, rate limits execute atomically via an Upstash Redis Lua `EVAL` script (`INCR` + `PEXPIRE` + `PTTL` self-healing) across all serverless instances (`/api/health` reports `"rateLimiter": "upstash-redis"`).
- In `NODE_ENV=production`, missing Upstash credentials fail closed (throwing an error rather than silently falling back to in-memory limiting) unless `ALLOW_MEMORY_RATE_LIMIT=true` is explicitly set for local verification.
- In non-production local development, when Upstash credentials are unset, it falls back cleanly to the in-memory sliding-window store (`/api/health` reports `"rateLimiter": "memory"`).

---

## 5. One-Time Production Admin Bootstrap

Never run `npm run prisma:seed` in production. Provision the initial Admin once via:
```bash
ADMIN_EMAIL="admin@yourdomain.com" ADMIN_PASSWORD="<strong-password>" npx tsx scripts/create-admin.ts
```
- Safe on repeat execution: existing `ADMIN` accounts are skipped without overwriting passwords unless `ADMIN_ROTATE_PASSWORD=true` is explicitly set.
- Refuses implicit promotion of existing `USER` accounts unless `ADMIN_ALLOW_PROMOTE=true` is explicitly set.
- Unset `ADMIN_EMAIL` and `ADMIN_PASSWORD` immediately after running.

---

## 6. Database Backup & Restore

- Enable Point-in-Time Recovery (PITR) on Managed PostgreSQL (Neon/Supabase/RDS).
- Daily encrypted `pg_dump`:
  ```bash
  pg_dump "$DIRECT_URL" --format=custom --no-owner --no-acl --file="cartorbit_$(date +%Y%m%d_%H%M%S).dump"
  ```
- Restore drill:
  ```bash
  pg_restore --dbname="$RESTORE_DIRECT_URL" --no-owner --no-acl --clean --if-exists cartorbit_YYYYMMDD_HHMMSS.dump
  ```

---

## 7. Production Smoke-Test Checklist

1. `GET /api/health` returns `200` with `"database": "connected"` and `"env": "valid"`.
2. Security headers (`Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy`, `Cross-Origin-Opener-Policy: same-origin`) are present.
3. `/login` renders no development demo account hints.
4. Auth cookies include `HttpOnly; SameSite=Lax; Secure`.
5. `/api/admin/stats` returns `401` unauthenticated and `403` for `USER` accounts.
6. Search, filters, price comparison, and outbound store redirects work against the production database.
