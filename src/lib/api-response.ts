import { NextResponse } from "next/server";
import { ZodError } from "zod";

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export function apiSuccess<T>(data: T, status = 200, meta?: ApiMeta, headers?: HeadersInit) {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(meta ? { meta } : {}),
    },
    { status, headers }
  );
}

export function apiError(
  message: string,
  status = 400,
  code = "BAD_REQUEST",
  details?: unknown,
  headers?: HeadersInit
) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status, headers }
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return apiError("Validation failed", 400, "VALIDATION_ERROR", error.flatten().fieldErrors);
  }
  if (error instanceof ApiHttpError) {
    return apiError(error.message, error.status, error.code, error.details);
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  ) {
    return apiError("A record with this unique value already exists.", 409, "CONFLICT");
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2025"
  ) {
    return apiError("Requested resource was not found.", 404, "NOT_FOUND");
  }
  console.error("[API_ERROR]", error);
  return apiError("An unexpected server error occurred.", 500, "INTERNAL_SERVER_ERROR");
}

export class ApiHttpError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status = 400, code = "BAD_REQUEST", details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
