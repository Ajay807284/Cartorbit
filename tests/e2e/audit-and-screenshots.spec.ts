import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const SCREENSHOT_DIR =
  process.env.SCREENSHOT_DIR ||
  "C:\\Users\\mkaja\\.gemini\\antigravity\\brain\\fa2a92c0-76bb-439b-8377-02891c374564\\scratch\\screenshots";

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
] as const;

const PUBLIC_PAGES = [
  { slug: "home", path: "/" },
  { slug: "stores", path: "/stores" },
  { slug: "categories", path: "/categories" },
  { slug: "products", path: "/products" },
  { slug: "deals", path: "/deals" },
  { slug: "product-detail", path: "/products/iphone-16-pro-256gb" },
  { slug: "login", path: "/login" },
  { slug: "register", path: "/register" },
  { slug: "wishlist-anon", path: "/wishlist" },
];

async function attachObservers(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedRequests: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(`[${page.url()}] ${err.message}`);
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("favicon")) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  return { consoleErrors, pageErrors, failedRequests };
}

async function assertPageHealth(page: Page, label: string) {
  await page.waitForLoadState("load");
  await page.evaluate(() => document.fonts.ready);

  // Scroll through page in steps and force eager decode for all images
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    for (const img of imgs) {
      img.loading = "eager";
    }
    const maxY = document.body.scrollHeight;
    for (let frac = 0.25; frac <= 1.0; frac += 0.25) {
      window.scrollTo(0, Math.floor(maxY * frac));
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
  });

  await page
    .waitForFunction(
      () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        return imgs.every((img) => img.complete && img.naturalWidth > 0);
      },
      null,
      { timeout: 6_000 }
    )
    .catch(() => {
      // Allow assertion below to report exact broken image src(s)
    });

  const layout = await page.evaluate(() => {
    const doc = document.documentElement;
    const imgs = Array.from(document.querySelectorAll("img"));
    const brokenImages = imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute("src") || img.alt);

    return {
      scrollWidth: doc.scrollWidth,
      innerWidth: window.innerWidth,
      brokenImages,
    };
  });

  expect(
    layout.scrollWidth,
    `${label}: horizontal overflow detected (${layout.scrollWidth} > ${layout.innerWidth})`
  ).toBeLessThanOrEqual(layout.innerWidth + 1);

  expect(
    layout.brokenImages,
    `${label}: broken images found: ${layout.brokenImages.join(", ")}`
  ).toEqual([]);
}

test.describe("Real Browser Visual, Responsive, 3D & Performance Audit", () => {
  for (const vp of VIEWPORTS) {
    test(`audits public pages on ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      test.setTimeout(480_000);
      const obs = await attachObservers(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of PUBLIC_PAGES) {
        await page.goto(route.path, { waitUntil: "load" });
        await assertPageHealth(page, `${route.slug}-${vp.name}`);

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${route.slug}-${vp.name}.png`),
          fullPage: vp.name === "desktop" && route.slug === "home",
          animations: "disabled",
        });
      }

      expect(obs.consoleErrors, `Console errors: ${obs.consoleErrors.join(" | ")}`).toEqual([]);
      expect(obs.pageErrors, `Page errors: ${obs.pageErrors.join(" | ")}`).toEqual([]);
      expect(obs.failedRequests, `Failed requests: ${obs.failedRequests.join(" | ")}`).toEqual([]);
    });
  }

  test("verifies Three.js 3D hero scene, reduced-motion fallback, and Core Web Vitals", async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const obs = await attachObservers(page);

    await page.addInitScript(() => {
      (window as unknown as { __cwv?: { lcp: number; cls: number } }).__cwv = { lcp: 0, cls: 0 };
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) {
          (window as unknown as { __cwv: { lcp: number; cls: number } }).__cwv.lcp =
            last.startTime;
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });

      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
          if (!shift.hadRecentInput && shift.value) {
            (window as unknown as { __cwv: { lcp: number; cls: number } }).__cwv.cls +=
              shift.value;
          }
        }
      }).observe({ type: "layout-shift", buffered: true });
    });

    await page.goto("/", { waitUntil: "load" });
    await expect(async () => {
      const canvasBox = await page.locator("canvas").first().boundingBox();
      expect(canvasBox, "Three.js HeroOrbitCanvas should render a visible canvas").not.toBeNull();
      expect(canvasBox!.width).toBeGreaterThan(200);
      expect(canvasBox!.height).toBeGreaterThan(200);
    }).toPass({ timeout: 15_000 });
    await page.waitForTimeout(600);

    const cwv = await page.evaluate(
      () => (window as unknown as { __cwv: { lcp: number; cls: number } }).__cwv
    );
    console.log(
      `Homepage Core Web Vitals -> LCP: ${Math.round(cwv.lcp)}ms, CLS: ${cwv.cls.toFixed(4)}`
    );
    expect(cwv.cls).toBeLessThan(0.15);

    expect(obs.consoleErrors).toEqual([]);
    expect(obs.pageErrors).toEqual([]);
    await context.close();

    // Reduced-motion fallback check
    const reducedCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const reducedPage = await reducedCtx.newPage();
    await reducedPage.goto("/", { waitUntil: "load" });
    await expect(reducedPage.getByText("Cartorbit Core")).toBeVisible();
    await expect(reducedPage.locator("canvas")).toHaveCount(0);
    await reducedCtx.close();
  });

  test("audits authenticated Wishlist, User Dashboard, and Admin Dashboard across viewports", async ({
    page,
  }) => {
    test.setTimeout(300_000);
    const obs = await attachObservers(page);

    await page.goto("/login?redirect=/admin");
    await page.getByLabel("Email Address").fill("admin@cartorbit.dev");
    await page.locator("#password").fill("Admin@1234");
    await page.getByRole("button", { name: "Login", exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/admin");

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of [
        { slug: "admin", path: "/admin" },
        { slug: "dashboard", path: "/dashboard" },
        { slug: "wishlist-auth", path: "/wishlist" },
      ]) {
        await page.goto(route.path, { waitUntil: "load" });
        await assertPageHealth(page, `${route.slug}-${vp.name}`);
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${route.slug}-${vp.name}.png`),
          fullPage: vp.name === "desktop" && route.slug === "home",
          animations: "disabled",
        });
      }
    }

    // Confirm production build does NOT expose seeded demo credentials in /login UI
    await page.getByRole("button", { name: /Account menu for/i }).click();
    await page.getByRole("menuitem", { name: "Logout" }).click();
    await page.waitForURL(/\/$/);
    await page.goto("/login");
    await expect(page.getByText("Local Development Demo Accounts")).toHaveCount(0);

    expect(obs.consoleErrors).toEqual([]);
    expect(obs.pageErrors).toEqual([]);
    expect(obs.failedRequests).toEqual([]);
  });
});
