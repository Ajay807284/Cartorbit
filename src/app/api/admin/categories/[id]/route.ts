import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { categoryInputSchema } from "@/lib/validators";
import { deleteCategory, updateCategory } from "@/services/admin.service";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "admin:write", 60, 60_000);
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = categoryInputSchema.partial().parse(body);
    const category = await updateCategory(admin.id, id, parsed);
    return apiSuccess({ category });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "admin:write", 60, 60_000);
    const admin = await requireAdmin();
    const { id } = await context.params;
    await deleteCategory(admin.id, id);
    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
