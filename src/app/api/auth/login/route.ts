import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import {
  AUTH_USER_SELECT,
  serializeAuthUser,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { enforceRateLimit, verifySameOrigin } from "@/lib/security";
import { loginSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await enforceRateLimit(req, "auth:login", 15, 60_000);

    const body = await req.json();
    const parsed = loginSchema.parse(body);

    const userRecord = await prisma.user.findUnique({
      where: { email: parsed.email },
      select: {
        ...AUTH_USER_SELECT,
        passwordHash: true,
      },
    });

    if (!userRecord || !(await verifyPassword(parsed.password, userRecord.passwordHash))) {
      return apiError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
    }

    const token = await signSessionToken({
      sub: userRecord.id,
      email: userRecord.email,
      role: userRecord.role,
    });
    await setSessionCookie(token, req, parsed.rememberMe);

    const { passwordHash: _passwordHash, ...safeUser } = userRecord;
    void _passwordHash;

    return apiSuccess({
      user: serializeAuthUser(safeUser),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
