# CARTORBIT — Multi-Store E-Commerce Discovery & Price Comparison Platform

**ONE UNIVERSE. EVERY SHOPPING DESTINATION.**

CARTORBIT is a full-stack multi-store e-commerce discovery and price comparison platform built with Next.js (App Router), TypeScript, Tailwind CSS, Three.js / React Three Fiber, Framer Motion, Prisma ORM, and PostgreSQL.

## Features

- **3D + Glassmorphism UI**: Dynamic Three.js / React Three Fiber orbital universe hero (with WebGL & `prefers-reduced-motion` fallback), frosted-glass navigation & cards, dark/light theme toggle, and responsive layouts across desktop, tablet, and mobile.
- **14 Pre-Seeded Shopping Platforms**:
  - *General*: Amazon India, Flipkart, Meesho, Snapdeal, Tata CLiQ
  - *Fashion & Lifestyle*: Myntra, AJIO, Nykaa Fashion, Lifestyle
  - *Electronics*: Croma, Reliance Digital, Vijay Sales
  - *Beauty & Personal Care*: Nykaa, Purplle
- **Multi-Store Price Comparison**: Side-by-side store comparison matrix with displayed price, original price, discount percentage, availability status, data provenance badge (`Demo Data`, `Admin Curated`, `Authorized Feed`, `Verified Affiliate API`), last-updated timestamp, tracked price history, and safe outbound store redirects.
- **Global Database-Backed Search & Catalog Filters**: Debounced live search across products, brands, categories, and stores; multi-facet filtering (category, brand, store, min/max price, rating, availability, discounted deals), sorting, and pagination.
- **Authentication & User Dashboard**: Registration, login, logout, `bcryptjs` password hashing, signed HTTP-only JWT session cookies (`jose`), persistent PostgreSQL wishlist, recently viewed history, and profile/theme/password settings.
- **Admin Control Center (`/admin`)**: Server-enforced RBAC (`role === "ADMIN"`), dynamic CRUD for stores, products, categories, product-to-store price mappings, authorized JSON feed batch importer, integration credential status checker, and audit activity log.

## Project Structure

```
Cartorbit/
├── prisma/
│   ├── schema.prisma           # PostgreSQL models & relations
│   ├── seed.ts                 # Development seed (14 stores, 14 categories, 18 products)
│   └── migrations/             # Prisma SQL migrations
├── public/images/              # Local SVG studio assets for stores, categories, and products
├── scripts/
│   ├── generate-assets.mjs     # Local SVG artwork generator
│   └── verify-e2e.mjs          # Live full-stack API & SSR verification script
├── src/
│   ├── app/                    # Next.js App Router pages & API route handlers
│   ├── components/             # Modular UI, 3D scene, catalog, dashboard, and admin components
│   ├── lib/                    # Auth, Prisma client, Zod validators, rate limiter, affiliate adapters
│   ├── services/               # Reusable backend data access & transaction services
│   └── types/                  # Shared DTO TypeScript interfaces
├── tests/unit/                 # Vitest unit tests
├── docker-compose.yml          # Local PostgreSQL container setup
└── .env.example                # Environment variable template
```

## Local Setup (Windows)

### 1. Install Dependencies
```powershell
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and set your PostgreSQL connection string and `AUTH_SECRET`:
```powershell
Copy-Item .env.example .env
```

### 3. Start PostgreSQL
Either use Docker Compose:
```powershell
docker compose up -d
```
Or use local PostgreSQL 18 on Windows (`localhost:5432`, database `cartorbit`, user `postgres`, password `postgres`).

### 4. Run Database Migrations & Seed
```powershell
npm run prisma:generate
npm run prisma:migrate:deploy
npm run prisma:seed
```

### 5. Run the Application
Development mode:
```powershell
npm run dev
```

Production build & start:
```powershell
npm run build
npm run start
```

Open `http://localhost:3000` in your browser.

## Seeded Demo Accounts (Development Only)

- **Admin**: `admin@cartorbit.dev` / `Admin@1234`
- **User**: `demo@cartorbit.dev` / `Demo@1234`

## Authorized Affiliate / Live Feed Integrations

CARTORBIT does **not** scrape restricted websites or fabricate live prices. Seeded catalog entries are explicitly labeled **Demo Data**. To connect live authorized feeds, configure the corresponding credentials in `.env`:

- **Amazon PA-API 5.0**: `AMAZON_PAAPI_ACCESS_KEY`, `AMAZON_PAAPI_SECRET_KEY`, `AMAZON_PAAPI_PARTNER_TAG`
- **Flipkart Affiliate**: `FLIPKART_AFFILIATE_ID`, `FLIPKART_AFFILIATE_TOKEN`
- **Cuelinks**: `CUELINKS_API_KEY`
- **EarnKaro**: `EARNKARO_API_TOKEN`

## Verification Commands

```powershell
npm run typecheck
npm run lint
npm run test
```

## Troubleshooting

- **Prisma Client / Engine errors on Windows**: Run `npm run prisma:generate` and confirm `DATABASE_URL` in `.env` points to a running PostgreSQL instance.
- **Database connection refused (`P1001`)**: Ensure PostgreSQL is listening on port `5432` and the `cartorbit` database exists (`createdb -U postgres cartorbit`).
- **3D Hero fallback appears**: Three.js requires WebGL and respects the OS/browser `prefers-reduced-motion` setting; if disabled, CARTORBIT automatically renders the lightweight glassmorphic orbital fallback.
