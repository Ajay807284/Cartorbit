import { apiSuccess, handleApiError } from "@/lib/api-response";
import { listCategories } from "@/services/category.service";

export async function GET() {
  try {
    const categories = await listCategories(false);
    return apiSuccess({ categories }, 200, { total: categories.length });
  } catch (error) {
    return handleApiError(error);
  }
}
