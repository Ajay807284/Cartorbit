import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";
import { getProductBySlug } from "@/services/product.service";
import { recordRecentlyViewed } from "@/services/user.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const user = await getSessionUser();
    const product = await getProductBySlug(slug, user?.id);

    if (!product) {
      return apiError("Product not found", 404, "NOT_FOUND");
    }

    if (user) {
      await recordRecentlyViewed(user.id, product.id);
    }

    return apiSuccess({ product });
  } catch (error) {
    return handleApiError(error);
  }
}
