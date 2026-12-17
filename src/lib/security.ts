import type { NextRequest } from "next/server";
import { ApiHttpError } from "@/lib/api-response";
import { checkDistributedRateLimit, getClientIp } from "@/lib/rate-limit";

export function verifySameOrigin(req: NextRequest): void {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return;
  }

  const origin = req.headers.get("origin");
  if (!origin) {
    // Non-browser API clients (curl, server-to-server) omit Origin; SameSite=Lax protects browser forms.
    return;
  }

  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!host) {
    throw new ApiHttpError("Missing host header.", 403, "CSRF_FORBIDDEN");
  }

  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new ApiHttpError("Invalid origin header.", 403, "CSRF_FORBIDDEN");
  }

  if (originHost !== host) {
    throw new ApiHttpError("Cross-origin request rejected.", 403, "CSRF_FORBIDDEN");
  }
}

export function isSecureRequest(req?: NextRequest): boolean {
  if (req) {
    const forwardedProto = req.headers.get("x-forwarded-proto");
    if (forwardedProto) {
      return forwardedProto.split(",")[0]?.trim() === "https";
    }
    if (req.nextUrl?.protocol === "https:") {
      return true;
    }
  }
  return Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"));
}

export async function enforceRateLimit(
  req: NextRequest,
  bucket: string,
  limit = 60,
  windowMs = 60_000
): Promise<void> {
  const ip = getClientIp(req);
  const rl = await checkDistributedRateLimit(`${bucket}:${ip}`, limit, windowMs);
  if (!rl.allowed) {
    throw new ApiHttpError(
      "Too many requests. Please slow down and try again shortly.",
      429,
      "RATE_LIMITED"
    );
  }
}
