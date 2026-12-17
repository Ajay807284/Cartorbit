import type { NextRequest } from "next/server";

interface BucketEntry {
  timestamps: number[];
}

const store = new Map<string, BucketEntry>();

export const ATOMIC_RATE_LIMIT_LUA = `
local current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("PEXPIRE", KEYS[1], ARGV[1])
else
  local ttl = redis.call("PTTL", KEYS[1])
  if ttl == -1 then
    redis.call("PEXPIRE", KEYS[1], ARGV[1])
  end
end
local ttl = redis.call("PTTL", KEYS[1])
return { current, ttl }
`.trim();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetAt: number;
  backend: "upstash-redis" | "memory";
}

export function isDistributedRateLimitConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") ?? "127.0.0.1";
}

export function checkRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const entry = store.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

  if (entry.timestamps.length >= limit) {
    const oldest = entry.timestamps[0] ?? now;
    store.set(key, entry);
    return {
      allowed: false,
      remaining: 0,
      limit,
      resetAt: oldest + windowMs,
      backend: "memory",
    };
  }

  entry.timestamps.push(now);
  store.set(key, entry);

  // Periodic cleanup to avoid unbounded map growth
  if (store.size > 5000) {
    for (const [k, v] of store.entries()) {
      if (v.timestamps.length === 0 || v.timestamps[v.timestamps.length - 1] <= windowStart) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - entry.timestamps.length),
    limit,
    resetAt: now + windowMs,
    backend: "memory",
  };
}

export async function checkDistributedRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000
): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!redisUrl || !redisToken) {
    const allowMemoryInProd = process.env.ALLOW_MEMORY_RATE_LIMIT === "true";
    if (process.env.NODE_ENV === "production" && !allowMemoryInProd) {
      throw new Error(
        "Distributed rate limiter misconfigured: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are required in production."
      );
    }
    return checkRateLimit(key, limit, windowMs);
  }

  const now = Date.now();
  const windowBucket = Math.floor(now / windowMs);
  const redisKey = `cartorbit:rl:${key}:${windowBucket}`;

  const res = await fetch(`${redisUrl.replace(/\/$/, "")}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${redisToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["EVAL", ATOMIC_RATE_LIMIT_LUA, 1, redisKey, String(windowMs)]),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Upstash Redis rate-limit request failed with HTTP ${res.status}`);
  }

  const data = (await res.json()) as { result?: [number | string, number | string]; error?: string };
  if (data.error) {
    throw new Error(`Upstash Redis EVAL error: ${data.error}`);
  }

  const count = Number(data?.result?.[0] ?? 1);
  const ttlMs = Number(data?.result?.[1] ?? windowMs);
  const resetAt = ttlMs > 0 ? now + ttlMs : (windowBucket + 1) * windowMs;

  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    limit,
    resetAt,
    backend: "upstash-redis",
  };
}
