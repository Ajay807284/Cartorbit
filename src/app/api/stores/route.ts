import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { listStores } from "@/services/store.service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const q = searchParams.get("q") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const featuredParam = searchParams.get("featured");
    const sortParam = searchParams.get("sort");

    const sort =
      sortParam === "alpha_asc" ||
      sortParam === "alpha_desc" ||
      sortParam === "featured" ||
      sortParam === "order"
        ? sortParam
        : "featured";

    const stores = await listStores({
      q,
      category,
      featured: featuredParam === "true" ? true : undefined,
      sort,
    });

    return apiSuccess({ stores }, 200, { total: stores.length });
  } catch (error) {
    return handleApiError(error);
  }
}
