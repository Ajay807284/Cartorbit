import { describe, expect, it } from "vitest";
import {
  isSafeHttpUrl,
  loginSchema,
  registerSchema,
  storeInputSchema,
  feedImportBatchSchema,
} from "@/lib/validators";
import { formatPrice, slugify } from "@/lib/format";

describe("CARTORBIT Validators & Formatting", () => {
  it("accepts only http/https external URLs and blocks javascript/data URIs", () => {
    expect(isSafeHttpUrl("https://www.amazon.in/dp/B001")).toBe(true);
    expect(isSafeHttpUrl("http://localhost:3000")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("not-a-url")).toBe(false);
  });

  it("validates strong registration inputs and rejects weak passwords, mismatch, future DOB, or unchecked terms", () => {
    const valid = registerSchema.safeParse({
      firstName: "Aarav",
      countryCode: "+91",
      mobileNumber: "9876543210",
      email: "Aarav@Example.com",
      dateOfBirth: "1998-05-15",
      gender: "MALE",
      address: "42 MG Road",
      city: "Bengaluru",
      state: "Karnataka",
      password: "Password1",
      confirmPassword: "Password1",
      acceptTerms: true,
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.email).toBe("aarav@example.com");
      expect(valid.data.firstName).toBe("Aarav");
    }

    const mismatch = registerSchema.safeParse({
      firstName: "Aarav",
      email: "aarav@example.com",
      password: "Password1",
      confirmPassword: "Password2",
      acceptTerms: true,
    });
    expect(mismatch.success).toBe(false);

    const noTerms = registerSchema.safeParse({
      firstName: "Aarav",
      email: "aarav@example.com",
      password: "Password1",
      confirmPassword: "Password1",
      acceptTerms: false,
    });
    expect(noTerms.success).toBe(false);

    const futureDob = registerSchema.safeParse({
      firstName: "Aarav",
      email: "aarav@example.com",
      dateOfBirth: "2099-01-01",
      password: "Password1",
      confirmPassword: "Password1",
      acceptTerms: true,
    });
    expect(futureDob.success).toBe(false);

    const weak = registerSchema.safeParse({
      firstName: "Aarav",
      email: "bad-email",
      password: "short",
      confirmPassword: "short",
      acceptTerms: true,
    });
    expect(weak.success).toBe(false);
  });

  it("validates login schema", () => {
    expect(loginSchema.safeParse({ email: "user@test.com", password: "abc" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "invalid", password: "" }).success).toBe(false);
  });

  it("validates store creation payload and rejects unsafe URLs", () => {
    expect(
      storeInputSchema.safeParse({
        name: "My Store",
        slug: "my-store",
        category: "GENERAL",
        description: "A curated multi-category shopping destination.",
        logoUrl: "/images/stores/amazon-india.svg",
        websiteUrl: "https://example.com",
      }).success
    ).toBe(true);

    expect(
      storeInputSchema.safeParse({
        name: "Bad Store",
        slug: "bad-store",
        category: "GENERAL",
        description: "A curated multi-category shopping destination.",
        logoUrl: "/images/stores/amazon-india.svg",
        websiteUrl: "javascript:alert(1)",
      }).success
    ).toBe(false);
  });

  it("validates authorized feed batch schema", () => {
    const parsed = feedImportBatchSchema.safeParse({
      sourceName: "Partner Feed",
      items: [
        {
          title: "Test Gadget",
          slug: "test-gadget",
          brand: "Acme",
          description: "High performance gadget for testing.",
          categorySlug: "electronics",
          baseImageUrl: "/images/products/sony-wh-1000xm5-1.svg",
          storeSlug: "amazon-india",
          externalUrl: "https://www.amazon.in",
          currentPrice: 4999,
          originalPrice: 6999,
        },
      ],
    });
    expect(parsed.success).toBe(true);
  });

  it("formats INR prices and slugs accurately", () => {
    expect(formatPrice(119900)).toContain("1,19,900");
    expect(slugify("Apple iPhone 16 Pro (256GB)")).toBe("apple-iphone-16-pro-256gb");
  });
});
