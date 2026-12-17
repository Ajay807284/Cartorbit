import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-response";
import { validateEnv } from "@/lib/env";
import { isDistributedRateLimitConfigured } from "@/lib/rate-limit";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const envCheck = validateEnv();
    return apiSuccess({
      status: "ok",
      database: "connected",
      env: envCheck.valid ? "valid" : "incomplete",
      rateLimiter: isDistributedRateLimitConfigured() ? "upstash-redis" : "memory",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[HEALTH_CHECK_ERROR]", error);
    return apiError("Database connection failed", 503, "SERVICE_UNAVAILABLE");
  }
}
