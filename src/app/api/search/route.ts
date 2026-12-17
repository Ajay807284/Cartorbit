import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { enforceRateLimit } from "@/lib/security";
import { globalSearch } from "@/services/product.service";

export async function GET(req: NextRequest) {
  try {
    await enforceRateLimit(req, "search", 90, 60_000);

    const q = req.nextUrl.searchParams.get("q") ?? "";
    const results = await globalSearch(q);
    return apiSuccess(results);
  } catch (error) {
    return handleApiError(error);
  }
}
