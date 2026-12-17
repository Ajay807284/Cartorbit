import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { listingInputSchema } from "@/lib/validators";
import { upsertListing } from "@/services/admin.service";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "admin:write", 60, 60_000);
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = listingInputSchema.parse(body);
    const listing = await upsertListing(admin.id, parsed);
    return apiSuccess({
      listing: {
        ...listing,
        currentPrice: Number(listing.currentPrice),
        originalPrice: listing.originalPrice !== null ? Number(listing.originalPrice) : null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
