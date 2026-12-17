import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { getUserRecentlyViewed } from "@/services/user.service";

export async function GET() {
  try {
    const user = await requireUser();
    const items = await getUserRecentlyViewed(user.id);
    return apiSuccess({ items }, 200, { total: items.length });
  } catch (error) {
    return handleApiError(error);
  }
}
