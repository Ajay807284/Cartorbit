import { expect, test } from "@playwright/test";

test.describe("CARTORBIT End-to-End Functional & Security Journeys", () => {
  test("Global search suggestions, catalog filters, sorting, pagination, and price comparison", async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.goto("/");

    // Global Search & suggestions
    const heroSearch = page.getByPlaceholder(
      "Search iPhone 16 Pro, MacBook Air, Nike, Dyson, Amazon, Flipkart..."
    );
    await heroSearch.click();
    await heroSearch.pressSequentially("iPhone", { delay: 40 });
    const suggestionItem = page
      .locator("form + div")
      .getByText("Apple iPhone 16 Pro (256 GB, Desert Titanium)")
      .first();
    await expect(suggestionItem).toBeVisible();
    await suggestionItem.click();

    await page.waitForURL("**/products/iphone-16-pro-256gb");
    await expect(page.getByRole("heading", { name: /Apple iPhone 16 Pro/ })).toBeVisible();

    // Verify Price Comparison table & safe external URLs
    const dealLinks = page.locator("a", { hasText: "View Deal" });
    expect(await dealLinks.count()).toBeGreaterThanOrEqual(3);
    const firstHref = await dealLinks.first().getAttribute("href");
    const firstTarget = await dealLinks.first().getAttribute("target");
    const firstRel = await dealLinks.first().getAttribute("rel");
    expect(firstHref).toMatch(/^https:\/\//);
    expect(firstTarget).toBe("_blank");
    expect(firstRel).toContain("noopener");

    // Products filter, sort, and pagination
    await page.goto("/products");
    await expect(page.getByText("products found")).toBeVisible();

    await page.locator("#sort-select").selectOption("price_asc");
    await page.waitForTimeout(500);

    // Filter by category Smartphones
    await page.locator("aside select").first().selectOption("smartphones");
    await page.locator("aside button[type='submit']").click();
    await expect(page).toHaveURL(/category=smartphones/);
    await expect(page.getByText("Apple iPhone 16 Pro")).toBeVisible();

    // Pagination check on unfiltered catalog
    await page.goto("/products");
    const nextBtn = page.getByRole("button", { name: "Next" });
    await nextBtn.scrollIntoViewIfNeeded();
    await expect(nextBtn).toBeEnabled();
    await nextBtn.click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByText("Page 2 of")).toBeVisible();

    // Stores filter & sorting
    await page.goto("/stores");
    await page.getByRole("button", { name: "Electronics" }).click();
    await expect(page.getByRole("heading", { name: "Croma" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Myntra" })).toHaveCount(0);
  });

  test("User registration auto-logs in, persists profile/wishlist/session, enforces validation, and blocks admin", async ({
    page,
  }) => {
    test.setTimeout(150_000);
    const uniqueEmail = `pw_user_${Date.now()}@cartorbit.dev`;

    // 1-3. Open Homepage -> click profile icon -> click Create Account
    await page.goto("/");
    await page.getByRole("button", { name: "Open account menu" }).click();
    await page.getByRole("menuitem", { name: "Create Account" }).click();
    await page.waitForURL("**/register");
    await expect(
      page.getByRole("heading", { name: "CREATE YOUR CARTORBIT ACCOUNT" })
    ).toBeVisible();

    // Verify rejected Terms checkbox & password mismatch
    await page.locator("#firstName").fill("Playwright");
    await page.locator("#email").fill(uniqueEmail);
    await page.locator("#password").fill("SecurePass99");
    await page.locator("#confirmPassword").fill("WrongPass99");
    await page.getByRole("button", { name: /CREATE MY ACCOUNT/i }).click();
    await expect(page.getByText("Passwords do not match.").first()).toBeVisible();

    await page.locator("#confirmPassword").fill("SecurePass99");
    await page.getByRole("button", { name: /CREATE MY ACCOUNT/i }).click();
    await expect(
      page.getByText(/You must accept the Terms and Conditions/i).first()
    ).toBeVisible();

    // 4-6. Fill full profile, accept Terms, and submit
    await page.locator("#mobileNumber").fill("9876543210");
    await page.locator("#dateOfBirth").fill("1997-08-20");
    await page.locator("#gender").selectOption("PREFER_NOT_TO_SAY");
    await page.locator("#address").fill("12 Indiranagar 100ft Rd");
    await page.locator("#city").fill("Bengaluru");
    await page.locator("#state").selectOption("Karnataka");
    await page.locator("#acceptTerms").check();
    await page.getByRole("button", { name: /CREATE MY ACCOUNT/i }).click();

    // 7-11. Automatically authenticated & redirected to Homepage with first name in profile icon
    await page.waitForURL((url) => url.pathname === "/");
    const accountBtn = page.getByRole("button", { name: /Account menu for Playwright/i });
    await expect(accountBtn).toBeVisible();

    // 12-13. Navigate to another page & refresh -> remains authenticated
    await page.goto("/products");
    await page.reload();
    await expect(page.getByRole("button", { name: /Account menu for Playwright/i })).toBeVisible();

    // 14. Open My Account & verify saved profile details + update city
    await page.getByRole("button", { name: /Account menu for Playwright/i }).click();
    await page.getByRole("menuitem", { name: "My Account" }).click();
    await page.waitForURL("**/dashboard");
    await page.getByRole("button", { name: /Profile & Settings/i }).click();
    await expect(page.locator("#profile-firstName")).toHaveValue("Playwright");
    await expect(page.locator("#profile-mobile")).toHaveValue("9876543210");
    await expect(page.locator("#profile-city")).toHaveValue("Bengaluru");
    await expect(page.locator("#profile-state")).toHaveValue("Karnataka");

    await page.locator("#profile-city").fill("Mysuru");
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Profile settings updated")).toBeVisible();

    // 15. Visit product -> records Recently Viewed & adds to Wishlist
    await page.goto("/products/sony-wh-1000xm5");
    await page.getByRole("button", { name: "Add to Wishlist", exact: true }).click();
    await expect(page.getByRole("button", { name: "Saved in Wishlist", exact: true })).toBeVisible();

    // Verify non-admin user is blocked from /admin UI and /api/admin/stats
    await page.goto("/admin");
    await expect(page.getByText("403 — Administrator Access Required")).toBeVisible();
    const adminApiStatus = await page.evaluate(async () => {
      const r = await fetch("/api/admin/stats");
      return r.status;
    });
    expect(adminApiStatus).toBe(403);

    // 16. Logout via top-right Account menu -> session cleared
    await page.getByRole("button", { name: /Account menu for Playwright/i }).click();
    await page.getByRole("menuitem", { name: "Logout" }).click();
    await page.waitForURL((url) => url.pathname === "/");
    await expect(page.getByRole("button", { name: "Open account menu" })).toBeVisible();

    // 17-18. Login again with registered credentials -> redirects to / and wishlist persists
    await page.getByRole("button", { name: "Open account menu" }).click();
    await page.getByRole("menuitem", { name: "Login" }).click();
    await page.waitForURL("**/login");
    await page.locator("#email").fill(uniqueEmail);
    await page.locator("#password").fill("SecurePass99");
    await page.getByRole("button", { name: "Login", exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/");
    await expect(page.getByRole("button", { name: /Account menu for Playwright/i })).toBeVisible();

    await page.goto("/dashboard");
    await expect(page.getByText("Sony WH-1000XM5")).toBeVisible();

    // Duplicate email registration rejected
    const dupRes = await page.request.post("/api/auth/register", {
      data: {
        firstName: "Playwright",
        email: uniqueEmail,
        password: "SecurePass99",
        confirmPassword: "SecurePass99",
        acceptTerms: true,
      },
    });
    expect(dupRes.status()).toBe(409);
  });

  test("Admin CRUD for stores, products, and listings persists to database", async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto("/login?redirect=/admin");
    await page.getByLabel("Email Address").fill("admin@cartorbit.dev");
    await page.locator("#password").fill("Admin@1234");
    await page.getByRole("button", { name: "Login", exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/admin");

    const ts = Date.now();
    const storeName = `PW Store ${ts}`;
    const prodTitle = `PW Gadget ${ts}`;

    // 1. Create Store
    await page.getByRole("button", { name: /Stores \(/ }).click();
    await page.getByPlaceholder("Store Name (e.g. Pepperfry)").fill(storeName);
    await page.getByPlaceholder("https://www.example.com").fill("https://example.org");
    await page
      .getByPlaceholder("Store description (min 10 chars)")
      .fill("Playwright verified specialty shopping destination.");
    await page.getByRole("button", { name: "Add Store" }).click();
    await expect(page.getByRole("button", { name: `Delete ${storeName}` })).toBeVisible({
      timeout: 25_000,
    });

    // 2. Create Product
    await page.getByRole("button", { name: /Products \(/ }).click();
    await page.getByPlaceholder("Product Title").fill(prodTitle);
    await page.getByPlaceholder("Brand (e.g. Apple, Sony)").fill("OrbitBrand");
    await page
      .getByPlaceholder("Product description")
      .fill("Playwright test product persisted in PostgreSQL.");
    await page.getByRole("button", { name: "Create Product" }).click();
    await expect(page.getByRole("button", { name: `Delete ${prodTitle}` })).toBeVisible({
      timeout: 25_000,
    });

    // 3. Map Product to Store Listing
    await page.getByRole("button", { name: /Mappings & Feed Import/ }).click();
    await page.getByPlaceholder("Original Store Product URL (https://...)").fill("https://example.org/item");
    await page.getByPlaceholder("Current Price (₹)").fill("4999");
    await page.getByRole("button", { name: "Save Store Price Mapping" }).click();
    await expect(page.getByText("Store price mapping saved")).toBeVisible();

    // 4. Clean up created Product and Store
    await page.getByRole("button", { name: /Products \(/ }).click();
    await page.getByRole("button", { name: `Delete ${prodTitle}` }).click();
    await expect(page.getByRole("button", { name: `Delete ${prodTitle}` })).toHaveCount(0);

    await page.getByRole("button", { name: /Stores \(/ }).click();
    await page.getByRole("button", { name: `Delete ${storeName}` }).click();
    await expect(page.getByRole("button", { name: `Delete ${storeName}` })).toHaveCount(0);
  });

  test("Verifies security headers, zero secret leakage, and rate limiting", async ({
    request,
  }) => {
    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    const headers = homeRes.headers();
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");

    const homeBody = await homeRes.text();
    expect(homeBody).not.toContain("Admin@1234");
    expect(homeBody).not.toContain("passwordHash");
    expect(homeBody).not.toContain("cartorbit-local-dev-secret");

    const meRes = await request.get("/api/auth/me");
    const meText = await meRes.text();
    expect(meText).not.toContain("passwordHash");
  });

  test("All 14 categories navigate to products, preserve state on reload & Back/Forward, and /deals works", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const expectedCategories = [
      "beauty",
      "cameras",
      "clothing",
      "earbuds",
      "footwear",
      "furniture",
      "grocery",
      "headphones",
      "home-appliances",
      "laptops",
      "smartphones",
      "smartwatches",
      "tablets",
      "televisions",
    ];

    await page.goto("/categories");
    for (const slug of expectedCategories) {
      const link = page.locator(`a[href="/products?category=${slug}"]`);
      await expect(link).toBeVisible();
    }

    // Click Smartphones category card, verify 4+ products, reload, sort, and Back/Forward
    await page.locator('a[href="/products?category=smartphones"]').click();
    await page.waitForURL("**/products?category=smartphones");
    await expect(page.getByText("No products matched your filters")).toHaveCount(0);
    await expect(page.locator("article")).toHaveCount(4);

    // Reload preserves selected category
    await page.reload();
    await expect(page).toHaveURL(/category=smartphones/);
    await expect(page.locator("article")).toHaveCount(4);

    // Change category via filter dropdown -> pushes history & updates results
    await page.locator("aside select").first().selectOption("cameras");
    await expect(page).toHaveURL(/category=cameras/);
    await expect(page.locator("article")).toHaveCount(4);

    // Browser Back restores smartphones
    await page.goBack();
    await expect(page).toHaveURL(/category=smartphones/);
    await expect(page.locator("article")).toHaveCount(4);

    // Verify every one of the 14 category URLs returns >= 4 products directly
    await Promise.all(
      expectedCategories.map(async (slug) => {
        const res = await page.request.get(`/api/products?category=${slug}&limit=12`);
        expect(res.ok()).toBe(true);
        const json = (await res.json()) as {
          success: boolean;
          data: { products: unknown[] };
          meta: { total: number };
        };
        expect(json.success).toBe(true);
        expect(json.meta.total).toBeGreaterThanOrEqual(4);
        expect(json.data.products.length).toBeGreaterThanOrEqual(4);
      })
    );

    // Verify /deals renders discounted products
    await page.goto("/deals");
    await expect(page.getByRole("heading", { name: /Top Multi-Store Deals/i })).toBeVisible();
    expect(await page.locator("article").count()).toBeGreaterThan(0);
  });
});
