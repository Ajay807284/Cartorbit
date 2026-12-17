import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import {
  AUTH_USER_SELECT,
  hashPassword,
  serializeAuthUser,
  setSessionCookie,
  signSessionToken,
} from "@/lib/auth";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";
import { normalizeMobileNumber, registerSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "auth:register", 10, 60_000);

    const body = await req.json();
    const parsed = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: parsed.email },
      select: { id: true },
    });
    if (existing) {
      return apiError("An account with this email already exists.", 409, "EMAIL_EXISTS");
    }

    const normalizedPhone = parsed.mobileNumber
      ? normalizeMobileNumber(parsed.countryCode, parsed.mobileNumber)
      : null;

    const passwordHash = await hashPassword(parsed.password);
    const user = await prisma.user.create({
      data: {
        name: parsed.firstName,
        firstName: parsed.firstName,
        email: parsed.email,
        passwordHash,
        role: "USER",
        mobileNumber: normalizedPhone,
        dateOfBirth: parsed.dateOfBirth ? new Date(`${parsed.dateOfBirth}T00:00:00.000Z`) : null,
        gender: parsed.gender || null,
        address: parsed.address || null,
        city: parsed.city || null,
        state: parsed.state || null,
        termsAcceptedAt: new Date(),
      },
      select: AUTH_USER_SELECT,
    });

    const token = await signSessionToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    await setSessionCookie(token, req, true);

    return apiSuccess({ user: serializeAuthUser(user) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
