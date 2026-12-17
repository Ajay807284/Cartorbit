import assert from "node:assert/strict";

const BASE = process.env.VERIFY_BASE_URL || "http://127.0.0.1:3000";

function extractCookie(setCookieHeader, name) {
  if (!setCookieHeader) return null;
  const parts = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
  for (const part of parts) {
    const match = part.match(new RegExp(`${name}=([^;]+)`));
    if (match) return `${name}=${match[1]}`;
  }
  return null;
}

async function run() {
  console.log(`Running CARTORBIT E2E verification against ${BASE}...`);

  // 1. Health check
  const healthRes = await fetch(`${BASE}/api/health`);
  assert.equal(healthRes.status, 200, "Health endpoint should return 200");
  const healthJson = await healthRes.json();
  assert.equal(healthJson.data.database, "connected", "PostgreSQL must be connected");
  console.log("✓ /api/health connected to PostgreSQL");

  // 2. Public SSR pages render cleanly
  for (const route of ["/", "/stores", "/categories", "/products", "/products/iphone-16-pro-256gb", "/login", "/register"]) {
    const res = await fetch(`${BASE}${route}`);
    assert.equal(res.status, 200, `Page ${route} should return 200`);
    const html = await res.text();
    assert.ok(html.includes("CARTORBIT") || html.includes("ONE UNIVERSE"), `Page ${route} rendered expected content`);
  }
  console.log("✓ All public SSR pages returned 200 and rendered DB content");

  // 3. Stores API
  const storesRes = await fetch(`${BASE}/api/stores`);
  const storesJson = await storesRes.json();
  assert.equal(storesRes.status, 200);
  assert.ok(storesJson.data.stores.length >= 14, "Should have 14+ seeded stores");
  console.log(`✓ /api/stores returned ${storesJson.data.stores.length} stores`);

  // 4. Categories API
  const catsRes = await fetch(`${BASE}/api/categories`);
  const catsJson = await catsRes.json();
  assert.equal(catsRes.status, 200);
  assert.ok(catsJson.data.categories.length >= 14, "Should have 14+ seeded categories");
  console.log(`✓ /api/categories returned ${catsJson.data.categories.length} categories`);

  // 5. Products API + Filters + Sorting
  const prodRes = await fetch(`${BASE}/api/products?category=mobiles&sort=price_asc&limit=5`);
  const prodJson = await prodRes.json();
  assert.equal(prodRes.status, 200);
  assert.ok(prodJson.data.products.length >= 2, "Mobiles filter should return seeded phones");
  const prices = prodJson.data.products.map((p) => p.lowestPrice);
  for (let i = 1; i < prices.length; i++) {
    assert.ok(prices[i] >= prices[i - 1], "price_asc sorting must be ascending");
  }
  console.log("✓ /api/products filtering and ascending price sort verified");

  // 6. Global Search API
  const searchRes = await fetch(`${BASE}/api/search?q=iPhone`);
  const searchJson = await searchRes.json();
  assert.equal(searchRes.status, 200);
  assert.ok(searchJson.data.products.some((p) => p.slug === "iphone-16-pro-256gb"));
  const storeSearchRes = await fetch(`${BASE}/api/search?q=Nykaa`);
  const storeSearchJson = await storeSearchRes.json();
  assert.ok(storeSearchJson.data.stores.length >= 1);
  console.log("✓ /api/search returned real PostgreSQL product & store matches");

  // 7. Product Detail + Price Comparison + External URL check
  const detailRes = await fetch(`${BASE}/api/products/iphone-16-pro-256gb`);
  const detailJson = await detailRes.json();
  assert.equal(detailRes.status, 200);
  assert.ok(detailJson.data.product.listings.length >= 3, "Product should have multi-store comparison listings");
  for (const listing of detailJson.data.product.listings) {
    assert.ok(listing.externalUrl.startsWith("https://"), "External store URL must be https://");
    assert.equal(listing.dataSource, "DEMO", "Seeded listings must be explicitly labeled DEMO");
  }
  console.log("✓ Product detail multi-store price comparison & DEMO provenance verified");

  // 8. Registration + Login + Wishlist persistence
  const uniqueEmail = `e2e_${Date.now()}@cartorbit.dev`;
  const regRes = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "E2E Tester",
      email: uniqueEmail,
      password: "Password123",
    }),
  });
  assert.equal(regRes.status, 201, "Registration should succeed with 201");
  const userCookie = extractCookie(regRes.headers.getSetCookie?.() ?? regRes.headers.get("set-cookie"), "cartorbit_session");
  assert.ok(userCookie, "Registration must set cartorbit_session cookie");

  // Toggle wishlist
  const targetProductId = detailJson.data.product.id;
  const wishPost = await fetch(`${BASE}/api/wishlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: userCookie },
    body: JSON.stringify({ productId: targetProductId }),
  });
  const wishPostJson = await wishPost.json();
  assert.equal(wishPost.status, 200);
  assert.equal(wishPostJson.data.wishlisted, true);

  const wishGet = await fetch(`${BASE}/api/wishlist`, {
    headers: { Cookie: userCookie },
  });
  const wishGetJson = await wishGet.json();
  assert.ok(wishGetJson.data.items.some((i) => i.product.id === targetProductId), "Wishlist item persisted in PostgreSQL");
  console.log("✓ User registration, session cookie, and PostgreSQL wishlist persistence verified");

  // 9. Unauthorized Admin RBAC checks
  const unauthAdmin = await fetch(`${BASE}/api/admin/stats`);
  assert.equal(unauthAdmin.status, 401, "Unauthenticated admin call must return 401");

  const forbiddenAdmin = await fetch(`${BASE}/api/admin/stats`, {
    headers: { Cookie: userCookie },
  });
  assert.equal(forbiddenAdmin.status, 403, "Standard user accessing admin API must return 403");
  console.log("✓ Server-side RBAC (401 unauthenticated, 403 non-admin) verified");

  // 10. Admin Login + Store CRUD + Cleanup
  const adminLogin = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@cartorbit.dev",
      password: "Admin@1234",
    }),
  });
  assert.equal(adminLogin.status, 200);
  const adminCookie = extractCookie(adminLogin.headers.getSetCookie?.() ?? adminLogin.headers.get("set-cookie"), "cartorbit_session");
  assert.ok(adminCookie, "Admin login must set session cookie");

  const adminStatsRes = await fetch(`${BASE}/api/admin/stats`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(adminStatsRes.status, 200);

  const testSlug = `e2e-store-${Date.now()}`;
  const createStoreRes = await fetch(`${BASE}/api/admin/stores`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      name: "E2E Test Store",
      slug: testSlug,
      category: "SPECIALTY",
      description: "Temporary store created during E2E verification.",
      logoUrl: "/images/stores/croma.svg",
      websiteUrl: "https://example.com",
    }),
  });
  assert.equal(createStoreRes.status, 201);
  const createdStore = (await createStoreRes.json()).data.store;

  const delStoreRes = await fetch(`${BASE}/api/admin/stores/${createdStore.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
  assert.equal(delStoreRes.status, 200);
  console.log("✓ Admin authentication, analytics, store creation & deletion verified");

  console.log("\nALL E2E VERIFICATION CHECKS PASSED!");
}

run().catch((err) => {
  console.error("E2E verification failed:", err);
  process.exit(1);
});
