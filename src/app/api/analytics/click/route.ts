import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";
import { outboundClickSchema } from "@/lib/validators";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "analytics:click", 90, 60_000);
    const body = await req.json();
    const parsed = outboundClickSchema.parse(body);
    const user = await getSessionUser();

    await prisma.$transaction(async (tx) => {
      await tx.outboundClick.create({
        data: {
          productId: parsed.productId,
          storeId: parsed.storeId,
          listingId: parsed.listingId,
          userId: user?.id,
        },
      });
      await tx.product.update({
        where: { id: parsed.productId },
        data: { popularityScore: { increment: 1 } },
      });
    });

    return apiSuccess({ recorded: true });
  } catch (error) {
    return handleApiError(error);
  }
}
