import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";

describe("CARTORBIT Auth Security", () => {
  it("hashes passwords with bcryptjs and never stores plaintext", async () => {
    const hash = await hashPassword("SecretPass123");
    expect(hash).not.toBe("SecretPass123");
    expect(hash.startsWith("$2")).toBe(true);
    expect(await verifyPassword("SecretPass123", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("signs and verifies JWT session tokens securely", async () => {
    const token = await signSessionToken({
      sub: "user_123",
      email: "demo@cartorbit.dev",
      role: "USER",
    });
    const decoded = await verifySessionToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.sub).toBe("user_123");
    expect(decoded?.email).toBe("demo@cartorbit.dev");
    expect(decoded?.role).toBe("USER");

    expect(await verifySessionToken("invalid.token.value")).toBeNull();
  });
});
