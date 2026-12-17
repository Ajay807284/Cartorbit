import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { getAvailableBrands, queryProducts } from "@/services/product.service";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const page = Number(sp.get("page") ?? "1") || 1;
    const limit = Number(sp.get("limit") ?? "12") || 12;
    const minPrice = sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined;
    const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined;
    const minRating = sp.get("minRating") ? Number(sp.get("minRating")) : undefined;
    const sortParam = sp.get("sort");

    const sort =
      sortParam === "price_asc" ||
      sortParam === "price_desc" ||
      sortParam === "popular" ||
      sortParam === "newest" ||
      sortParam === "rating"
        ? sortParam
        : "popular";

    const [result, brands] = await Promise.all([
      queryProducts({
        q: sp.get("q") ?? undefined,
        category: sp.get("category") ?? undefined,
        brand: sp.get("brand") ?? undefined,
        store: sp.get("store") ?? undefined,
        minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
        maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
        minRating: Number.isFinite(minRating) ? minRating : undefined,
        availability: sp.get("availability") ?? undefined,
        featured: sp.get("featured") === "true" ? true : undefined,
        trending: sp.get("trending") === "true" ? true : undefined,
        hasDiscount: sp.get("hasDiscount") === "true" ? true : undefined,
        sort,
        page,
        limit,
      }),
      sp.get("includeBrands") === "true" ? getAvailableBrands() : Promise.resolve(undefined),
    ]);

    return apiSuccess(
      {
        products: result.items,
        ...(brands ? { brands } : {}),
      },
      200,
      {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
