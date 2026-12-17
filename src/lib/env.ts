import { z } from "zod";

export interface IntegrationStatus {
  id: string;
  name: string;
  provider: string;
  configured: boolean;
  missingVars: string[];
  description: string;
}

const EXAMPLE_PLACEHOLDER = "replace-with-a-secure-random-64-char-hex-secret-for-production";

export function validateEnv(env: NodeJS.ProcessEnv = process.env): {
  valid: boolean;
  errors: string[];
} {
  const isProd = (env.NODE_ENV ?? process.env.NODE_ENV) === "production";
  const allowMemoryRateLimit =
    (env.ALLOW_MEMORY_RATE_LIMIT ?? process.env.ALLOW_MEMORY_RATE_LIMIT) === "true";

  const schema = z
    .object({
      DATABASE_URL: z
        .string()
        .min(1, "DATABASE_URL is required")
        .refine(
          (v) => v.startsWith("postgresql://") || v.startsWith("postgres://"),
          "DATABASE_URL must be a PostgreSQL connection string"
        ),
      DIRECT_URL: z
        .string()
        .min(1, "DIRECT_URL is required for Prisma migrations")
        .refine(
          (v) => v.startsWith("postgresql://") || v.startsWith("postgres://"),
          "DIRECT_URL must be a PostgreSQL connection string"
        ),
      AUTH_SECRET: z
        .string()
        .min(32, "AUTH_SECRET must be at least 32 characters")
        .refine((v) => v !== EXAMPLE_PLACEHOLDER, "AUTH_SECRET must not use the example placeholder"),
      NEXT_PUBLIC_APP_URL: z
        .string()
        .url("NEXT_PUBLIC_APP_URL must be a valid URL")
        .refine(
          (v) => !isProd || v.startsWith("https://"),
          "NEXT_PUBLIC_APP_URL must use https:// in production"
        ),
      UPSTASH_REDIS_REST_URL: z.string().optional(),
      UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
    })
    .superRefine((vals, ctx) => {
      if (isProd && !allowMemoryRateLimit) {
        if (!vals.UPSTASH_REDIS_REST_URL?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["UPSTASH_REDIS_REST_URL"],
            message: "UPSTASH_REDIS_REST_URL is required in production",
          });
        }
        if (!vals.UPSTASH_REDIS_REST_TOKEN?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["UPSTASH_REDIS_REST_TOKEN"],
            message: "UPSTASH_REDIS_REST_TOKEN is required in production",
          });
        }
      }
    });

  const result = schema.safeParse(env);
  if (result.success) {
    return { valid: true, errors: [] };
  }
  return {
    valid: false,
    errors: result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
  };
}

export function assertValidEnv(env: NodeJS.ProcessEnv = process.env): void {
  const check = validateEnv(env);
  if (!check.valid) {
    throw new Error(`Invalid environment configuration:\n- ${check.errors.join("\n- ")}`);
  }
}

export function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret && secret.length >= 32 && secret !== EXAMPLE_PLACEHOLDER) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET environment variable must be set to a strong 32+ character secret in production."
    );
  }
  return new TextEncoder().encode("cartorbit-local-dev-secret-change-in-production");
}

export function getIntegrationStatuses(): IntegrationStatus[] {
  const checks = [
    {
      id: "amazon-paapi",
      name: "Amazon PA-API 5.0 (India)",
      provider: "Amazon Associates",
      vars: ["AMAZON_PAAPI_ACCESS_KEY", "AMAZON_PAAPI_SECRET_KEY", "AMAZON_PAAPI_PARTNER_TAG"],
      description: "Authorized live product metadata & pricing feed for Amazon India.",
    },
    {
      id: "flipkart-affiliate",
      name: "Flipkart Affiliate Product Feed",
      provider: "Flipkart Affiliate",
      vars: ["FLIPKART_AFFILIATE_ID", "FLIPKART_AFFILIATE_TOKEN"],
      description: "Authorized Flipkart catalog & offer feed API integration.",
    },
    {
      id: "cuelinks",
      name: "Cuelinks Multi-Merchant Feed",
      provider: "Cuelinks",
      vars: ["CUELINKS_API_KEY"],
      description: "Aggregated authorized merchant links across Myntra, AJIO, Nykaa, and Croma.",
    },
    {
      id: "earnkaro",
      name: "EarnKaro Affiliate API",
      provider: "EarnKaro",
      vars: ["EARNKARO_API_TOKEN"],
      description: "Authorized affiliate deep-linking & campaign feed.",
    },
  ];

  return checks.map((item) => {
    const missingVars = item.vars.filter((key) => !process.env[key]?.trim());
    return {
      id: item.id,
      name: item.name,
      provider: item.provider,
      configured: missingVars.length === 0,
      missingVars,
      description: item.description,
    };
  });
}
