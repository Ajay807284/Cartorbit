import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { categoryInputSchema } from "@/lib/validators";
import { listCategories } from "@/services/category.service";
import { createCategory } from "@/services/admin.service";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";

export async function GET() {
  try {
    await requireAdmin();
    const categories = await listCategories(true);
    return apiSuccess({ categories });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "admin:write", 60, 60_000);
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = categoryInputSchema.parse(body);
    const category = await createCategory(admin.id, parsed);
    return apiSuccess({ category }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
