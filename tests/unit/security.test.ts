import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { NextRequest } from "next/server";
import { enforceRateLimit, isSecureRequest, verifySameOrigin } from "@/lib/security";
import { ATOMIC_RATE_LIMIT_LUA, checkDistributedRateLimit } from "@/lib/rate-limit";
import { validateEnv } from "@/lib/env";

function mockRequest(options: {
  method?: string;
  headers?: Record<string, string>;
  protocol?: string;
}): NextRequest {
  const headerMap = new Map<string, string>();
  for (const [k, v] of Object.entries(options.headers ?? {})) {
    headerMap.set(k.toLowerCase(), v);
  }
  return {
    method: options.method ?? "POST",
    headers: {
      get: (key: string) => headerMap.get(key.toLowerCase()) ?? null,
    },
    nextUrl: {
      protocol: options.protocol ?? "http:",
    },
  } as unknown as NextRequest;
}

describe("CARTORBIT Production Hardening & Security Helpers", () => {
  it("allows same-origin mutating requests and rejects mismatched Origin (CSRF protection)", () => {
    const validReq = mockRequest({
      method: "POST",
      headers: { host: "cartorbit.local:3000", origin: "http://cartorbit.local:3000" },
    });
    expect(() => verifySameOrigin(validReq)).not.toThrow();

    const evilReq = mockRequest({
      method: "POST",
      headers: { host: "cartorbit.local:3000", origin: "https://evil.example.com" },
    });
    expect(() => verifySameOrigin(evilReq)).toThrow("Cross-origin request rejected.");

    const getReq = mockRequest({
      method: "GET",
      headers: { host: "cartorbit.local:3000", origin: "https://other.example.com" },
    });
    expect(() => verifySameOrigin(getReq)).not.toThrow();
  });

  it("sets secure cookie flag only on HTTPS requests or HTTPS app URL", () => {
    const httpReq = mockRequest({
      protocol: "http:",
      headers: { host: "127.0.0.1:3000" },
    });
    expect(isSecureRequest(httpReq)).toBe(false);

    const httpsProxyReq = mockRequest({
      protocol: "http:",
      headers: { "x-forwarded-proto": "https" },
    });
    expect(isSecureRequest(httpsProxyReq)).toBe(true);
  });

  it("enforces sliding-window rate limits", async () => {
    const req = mockRequest({ headers: { "x-real-ip": "10.0.0.99" } });
    await expect(enforceRateLimit(req, "test-bucket", 2, 60_000)).resolves.toBeUndefined();
    await expect(enforceRateLimit(req, "test-bucket", 2, 60_000)).resolves.toBeUndefined();
    await expect(enforceRateLimit(req, "test-bucket", 2, 60_000)).rejects.toThrow(
      "Too many requests"
    );
  });

  it("rejects placeholder AUTH_SECRET, non-HTTPS URLs, and missing Upstash credentials in production", () => {
    const bad = validateEnv({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://postgres:pass@db.example.com:5432/cartorbit",
      DIRECT_URL: "postgresql://postgres:pass@db.example.com:5432/cartorbit",
      AUTH_SECRET: "replace-with-a-secure-random-64-char-hex-secret-for-production",
      NEXT_PUBLIC_APP_URL: "http://cartorbit.example.com",
    } as unknown as NodeJS.ProcessEnv);

    expect(bad.valid).toBe(false);
    expect(bad.errors.some((e) => e.includes("AUTH_SECRET"))).toBe(true);
    expect(bad.errors.some((e) => e.includes("NEXT_PUBLIC_APP_URL"))).toBe(true);
    expect(bad.errors.some((e) => e.includes("UPSTASH_REDIS_REST_URL"))).toBe(true);
    expect(bad.errors.some((e) => e.includes("UPSTASH_REDIS_REST_TOKEN"))).toBe(true);

    const good = validateEnv({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://postgres:pass@pooler.example.com:6543/cartorbit?pgbouncer=true",
      DIRECT_URL: "postgresql://postgres:pass@db.example.com:5432/cartorbit",
      AUTH_SECRET: "a".repeat(64),
      NEXT_PUBLIC_APP_URL: "https://cartorbit.example.com",
      UPSTASH_REDIS_REST_URL: "https://test-redis.upstash.io",
      UPSTASH_REDIS_REST_TOKEN: "test-upstash-token",
    } as unknown as NodeJS.ProcessEnv);

    expect(good.valid).toBe(true);
    expect(good.errors).toEqual([]);
  });
});

describe("Distributed Rate Limiting & Release Gate", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("throws in production when Upstash credentials are missing and memory fallback is not explicitly allowed", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("ALLOW_MEMORY_RATE_LIMIT", "");

    await expect(checkDistributedRateLimit("prod-missing-upstash", 5, 60_000)).rejects.toThrow(
      /UPSTASH_REDIS_REST_URL/
    );
  });

  it("executes atomic Lua EVAL against Upstash REST when configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "secret-token");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ result: [2, 45_000] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await checkDistributedRateLimit("login:1.2.3.4", 5, 60_000);

    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(3);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://redis.example.upstash.io");
    expect(init.method).toBe("POST");
    const parsedBody = JSON.parse(String(init.body)) as unknown[];
    expect(parsedBody[0]).toBe("EVAL");
    expect(parsedBody[1]).toBe(ATOMIC_RATE_LIMIT_LUA);
    expect(parsedBody[2]).toBe(1);
    expect(String(parsedBody[3])).toMatch(/^cartorbit:rl:login:1\.2\.3\.4:\d+$/);
    expect(parsedBody[4]).toBe("60000");
  });

  it("configures vercel.json with sin1 region and disabled auto-deploy on main", () => {
    const vercelConfig = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "vercel.json"), "utf8")
    ) as {
      buildCommand?: string;
      regions?: string[];
      git?: { deploymentEnabled?: Record<string, boolean> };
    };

    expect(vercelConfig.buildCommand).toBe("npm run build");
    expect(vercelConfig.regions).toEqual(["sin1"]);
    expect(vercelConfig.git?.deploymentEnabled?.main).toBe(false);
  });

  it("restricts production migrations and deploys in GitHub Actions to refs/heads/main", () => {
    const workflow = fs.readFileSync(
      path.join(process.cwd(), ".github/workflows/production-deploy.yml"),
      "utf8"
    );

    expect(workflow).toContain("cancel-in-progress: false");
    expect(workflow).toContain("environment: production");
    expect(workflow).toContain("if: github.ref == 'refs/heads/main'");
    expect(workflow).toContain("needs: quality-and-build");
    expect(workflow).toContain("needs: migrate-production");
    expect(workflow).not.toContain("prisma seed");
  });
});
