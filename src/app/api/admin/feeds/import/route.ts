import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { feedImportBatchSchema } from "@/lib/validators";
import { importAuthorizedFeed } from "@/services/admin.service";
import {
  listIntegrationStatuses,
  triggerAffiliateSync,
} from "@/lib/integrations/affiliate";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";

export async function GET() {
  try {
    await requireAdmin();
    return apiSuccess({ integrations: listIntegrationStatuses() });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "admin:import", 20, 60_000);
    const admin = await requireAdmin();
    const body = await req.json();

    if (body && typeof body.providerId === "string" && !body.items) {
      const syncResult = await triggerAffiliateSync(body.providerId);
      return apiSuccess({ syncResult });
    }

    const parsed = feedImportBatchSchema.parse(body);
    const result = await importAuthorizedFeed(admin.id, parsed);
    return apiSuccess({ result }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
