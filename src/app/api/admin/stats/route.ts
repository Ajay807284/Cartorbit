import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { getAdminAnalytics } from "@/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const analytics = await getAdminAnalytics();
    return apiSuccess(analytics);
  } catch (error) {
    return handleApiError(error);
  }
}
