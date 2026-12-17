import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { UserRole } from "@prisma/client";
import { getAuthSecret } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { ApiHttpError } from "@/lib/api-response";

import type { NextRequest } from "next/server";
import { isSecureRequest } from "@/lib/security";

export const AUTH_COOKIE_NAME = "cartorbit_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface AuthUser {
  id: string;
  name: string;
  firstName: string | null;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
  mobileNumber: string | null;
  dateOfBirth: Date | null;
  gender: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  preferredTheme: string;
  createdAt: Date;
}

export const AUTH_USER_SELECT = {
  id: true,
  name: true,
  firstName: true,
  email: true,
  role: true,
  avatarUrl: true,
  mobileNumber: true,
  dateOfBirth: true,
  gender: true,
  address: true,
  city: true,
  state: true,
  preferredTheme: true,
  createdAt: true,
} as const;

export function serializeAuthUser(user: AuthUser) {
  return {
    ...user,
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString().slice(0, 10) : null,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      algorithms: ["HS256"],
    });
    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    const role = payload.role === "ADMIN" ? "ADMIN" : "USER";
    return {
      sub: payload.sub,
      email: payload.email,
      role,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string, req?: NextRequest, rememberMe = true) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(req),
    path: "/",
    ...(rememberMe ? { maxAge: SESSION_TTL_SECONDS } : {}),
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

export async function getSessionUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: AUTH_USER_SELECT,
  });

  return user;
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new ApiHttpError("Authentication required. Please sign in.", 401, "UNAUTHORIZED");
  }
  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new ApiHttpError("Administrator privileges required.", 403, "FORBIDDEN");
  }
  return user;
}
