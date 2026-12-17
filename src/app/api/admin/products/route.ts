import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { productInputSchema } from "@/lib/validators";
import { createProduct } from "@/services/admin.service";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = req.nextUrl.searchParams.get("q")?.trim();
    const products = await prisma.product.findMany({
      where: q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { brand: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        listings: {
          orderBy: { currentPrice: "asc" },
          include: {
            store: { select: { id: true, name: true, slug: true, accentColor: true } },
          },
        },
      },
    });

    const serialized = products.map((p) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      listings: p.listings.map((l) => ({
        ...l,
        currentPrice: Number(l.currentPrice),
        originalPrice: l.originalPrice !== null ? Number(l.originalPrice) : null,
        lastUpdated: l.lastUpdated.toISOString(),
        createdAt: l.createdAt.toISOString(),
        updatedAt: l.updatedAt.toISOString(),
      })),
    }));

    return apiSuccess({ products: serialized });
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
    const parsed = productInputSchema.parse(body);
    const product = await createProduct(admin.id, parsed);
    return apiSuccess({ product }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
