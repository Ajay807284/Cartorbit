import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { storeInputSchema } from "@/lib/validators";
import { listStores } from "@/services/store.service";
import { createStore } from "@/services/admin.service";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";

export async function GET() {
  try {
    await requireAdmin();
    const stores = await listStores({ includeInactive: true, sort: "order" });
    return apiSuccess({ stores });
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
    const parsed = storeInputSchema.parse(body);
    const store = await createStore(admin.id, parsed);
    return apiSuccess({ store }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
