import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import {
  AUTH_USER_SELECT,
  clearSessionCookie,
  getSessionUser,
  hashPassword,
  requireUser,
  serializeAuthUser,
  verifyPassword,
} from "@/lib/auth";
import {
  deleteAccountSchema,
  normalizeMobileNumber,
  updateProfileSchema,
} from "@/lib/validators";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return apiSuccess({ user: null });
  }
  return apiSuccess({ user: serializeAuthUser(user) });
}

export async function PATCH(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "auth:me:patch", 20, 60_000);
    const user = await requireUser();
    const body = await req.json();
    const parsed = updateProfileSchema.parse(body);

    const updateData: {
      name?: string;
      firstName?: string;
      mobileNumber?: string | null;
      dateOfBirth?: Date | null;
      gender?: string | null;
      address?: string | null;
      city?: string | null;
      state?: string | null;
      preferredTheme?: string;
      passwordHash?: string;
    } = {};

    if (parsed.firstName) {
      updateData.firstName = parsed.firstName;
      updateData.name = parsed.firstName;
    } else if (parsed.name) {
      updateData.name = parsed.name;
      updateData.firstName = parsed.name;
    }

    if (parsed.mobileNumber !== undefined) {
      updateData.mobileNumber = parsed.mobileNumber
        ? normalizeMobileNumber(parsed.countryCode, parsed.mobileNumber)
        : null;
    }
    if (parsed.dateOfBirth !== undefined) {
      updateData.dateOfBirth = parsed.dateOfBirth
        ? new Date(`${parsed.dateOfBirth}T00:00:00.000Z`)
        : null;
    }
    if (parsed.gender !== undefined) {
      updateData.gender = parsed.gender || null;
    }
    if (parsed.address !== undefined) {
      updateData.address = parsed.address || null;
    }
    if (parsed.city !== undefined) {
      updateData.city = parsed.city || null;
    }
    if (parsed.state !== undefined) {
      updateData.state = parsed.state || null;
    }
    if (parsed.preferredTheme) {
      updateData.preferredTheme = parsed.preferredTheme;
    }

    if (parsed.newPassword) {
      if (!parsed.currentPassword) {
        return apiError(
          "Current password is required to set a new password.",
          400,
          "CURRENT_PASSWORD_REQUIRED"
        );
      }
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: { passwordHash: true },
      });
      if (!dbUser || !(await verifyPassword(parsed.currentPassword, dbUser.passwordHash))) {
        return apiError("Current password is incorrect.", 401, "INVALID_PASSWORD");
      }
      updateData.passwordHash = await hashPassword(parsed.newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: AUTH_USER_SELECT,
    });

    return apiSuccess({ user: serializeAuthUser(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "auth:me:delete", 5, 60_000);
    const user = await requireUser();
    const body = await req.json();
    const parsed = deleteAccountSchema.parse(body);

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });
    if (!dbUser || !(await verifyPassword(parsed.password, dbUser.passwordHash))) {
      return apiError("Password is incorrect. Account deletion cancelled.", 401, "INVALID_PASSWORD");
    }

    await prisma.$transaction([
      prisma.wishlist.deleteMany({ where: { userId: user.id } }),
      prisma.recentlyViewed.deleteMany({ where: { userId: user.id } }),
      prisma.outboundClick.updateMany({ where: { userId: user.id }, data: { userId: null } }),
      prisma.user.delete({ where: { id: user.id } }),
    ]);

    await clearSessionCookie();
    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
