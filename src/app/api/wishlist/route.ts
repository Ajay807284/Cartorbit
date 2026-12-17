import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { wishlistToggleSchema } from "@/lib/validators";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";
import {
  getUserWishlist,
  removeFromWishlist,
  toggleWishlist,
} from "@/services/user.service";

export async function GET() {
  try {
    const user = await requireUser();
    const items = await getUserWishlist(user.id);
    return apiSuccess({ items }, 200, { total: items.length });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "wishlist:post", 60, 60_000);
    const user = await requireUser();
    const body = await req.json();
    const { productId } = wishlistToggleSchema.parse(body);
    const result = await toggleWishlist(user.id, productId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "wishlist:delete", 60, 60_000);
    const user = await requireUser();
    const productId = req.nextUrl.searchParams.get("productId");
    const parsed = wishlistToggleSchema.parse({ productId });
    await removeFromWishlist(user.id, parsed.productId);
    return apiSuccess({ removed: true });
  } catch (error) {
    return handleApiError(error);
  }
}
